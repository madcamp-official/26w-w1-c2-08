"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useSession } from "@/components/Session";
import ShopSpot, { ShopChoices } from "@/components/ShopSpot";
import StockPhoto, { seenColor } from "@/components/StockPhoto";
import {
  buttonClass,
  Choices,
  ClearableInput,
  CountInput,
  Field,
  inputClass,
  mainButtonClass,
  panelClass,
  PhotoInput,
} from "@/components/ui";
import { request, useData } from "@/lib/client";
import { REGIONS, seenText, shopKey, today, yesterday } from "@/lib/format";
import { discardPhoto, uploadPhoto } from "@/lib/photo";

export function NewStock() {
  const router = useRouter();
  const seriesId = useSearchParams().get("series") ?? "";
  // Next.js는 떠난 화면의 입력 내용을 남겨 둔다. key를 바꿔서 새로 들어올 때마다 빈 칸으로 시작한다.
  return <StockForm key={router.bfcacheId} seriesId={seriesId} />;
}

export function EditStock({ id }) {
  const { data, error } = useData(`/api/stock/${id}`);
  if (!data) return <p className="mt-7 text-sub">{error ?? "불러오는 중이에요."}</p>;
  if (!data.stock.mine) return <p className="mt-7">내가 올린 재고만 고칠 수 있어요.</p>;
  return <StockForm old={data.stock} />;
}

// 전에 올린 재고를 입력칸의 값으로 바꾼다.
function fromOld(old) {
  return {
    seriesId: String(old.series_id),
    region: old.region,
    shopName: old.shop_name,
    amount: old.quantity !== null ? "count" : (old.level ?? ""),
    count: String(old.quantity ?? ""),
    day: "other",
    otherDate: old.seen_on,
  };
}

// old가 있으면 수정, 없으면 새로 올리기
function StockForm({ old, seriesId = "" }) {
  const router = useRouter();
  const { notify } = useSession();
  const { data, error } = useData("/api/series");
  const [values, setValues] = useState(
    old ? fromOld(old) : { seriesId, region: REGIONS[0], shopName: "", amount: "", count: "", day: "today", otherDate: "" },
  );
  const { data: shopData } = useData("/api/shops");
  const [spot, setSpot] = useState(null); // 지도에서 새로 찍은 매장 위치
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const change = (changed) => setValues({ ...values, ...changed });

  if (!data) return <p className="mt-7 text-sub">{error ?? "불러오는 중이에요."}</p>;

  const series = data.series.find((s) => String(s.id) === values.seriesId);
  // 적은 지역과 이름의 매장. 전에 누가 위치를 찍었으면 lat과 lng가 있다.
  const shops = shopData?.shops ?? [];
  const findShop = ({ region, shopName }) => shops.find((s) => shopKey(s.region, s.name) === shopKey(region, shopName));
  const shop = findShop(values);
  // 다른 매장으로 바꾸면 찍어 둔 위치를 지운다. 이름을 마저 적는 동안에는 남는다.
  function changeShop(changed) {
    if (changed.region || findShop({ ...values, ...changed }) !== shop) setSpot(null);
    change(changed);
  }
  const seenOn = { today: today(), yesterday: yesterday(), other: values.otherDate }[values.day];
  const quantity = values.amount === "count" && values.count ? Number(values.count) : null;
  const level = values.amount && values.amount !== "count" ? values.amount : null;
  const hasPhoto = Boolean(photo || old?.photo_path);

  const preview = { quantity, level, seen_on: seenOn || today(), created_at: old?.created_at ?? new Date() };

  // 아직 올릴 수 없는 이유. 없으면 빈 글자다.
  let missing = "";
  if (!series) missing = "시리즈를 골라 주세요.";
  else if (!values.shopName.trim()) missing = "매장 이름을 적어 주세요.";
  else if (values.amount === "count" && quantity === null) missing = "남은 개수를 적어 주세요.";
  else if (quantity === null && !level && !hasPhoto) missing = "수량과 사진 중 하나는 필요해요.";
  else if (!seenOn) missing = "본 날짜를 골라 주세요.";
  else if (seenOn > today()) missing = "미래 날짜는 고를 수 없어요.";

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    let uploaded = null;
    try {
      if (photo) uploaded = await uploadPhoto("stock-photos", photo.file);
      await request(old ? `/api/stock/${old.id}` : "/api/stock", old ? "PUT" : "POST", {
        series_id: series.id,
        region: values.region,
        shop_name: values.shopName,
        quantity,
        level,
        seen_on: seenOn,
        photo_path: uploaded ?? old?.photo_path ?? null,
        spot,
      });
      notify(old ? "재고를 고쳤어요." : "재고를 올렸어요.");
      leave();
    } catch (error) {
      if (uploaded) await discardPhoto("stock-photos", uploaded);
      notify(error.message);
    } finally {
      setBusy(false);
    }
  }

  function leave() {
    router.push(seriesId ? `/series/${seriesId}` : "/stock");
  }

  return (
    <div className="mt-7 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
      <form onSubmit={save} className={`${panelClass} space-y-5`}>
        <Field label="시리즈" hint="찾는 시리즈가 없으면 도감에 먼저 등록해 주세요.">
          <select value={values.seriesId} onChange={(e) => change({ seriesId: e.target.value })} className={inputClass}>
            <option value="">시리즈 고르기</option>
            {data.series.map((s) => (
              <option key={s.id} value={s.id}>
                {s.works.name} {s.name}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
          <Field label="지역">
            <select value={values.region} onChange={(e) => changeShop({ region: e.target.value })} className={inputClass}>
              {[...new Set([...REGIONS, values.region])].map((region) => (
                <option key={region}>{region}</option>
              ))}
            </select>
          </Field>
          <Field label="매장 이름">
            <ClearableInput
              label="매장 이름"
              value={values.shopName}
              onChange={(shopName) => changeShop({ shopName })}
              maxLength={40}
              placeholder="예: 별별 굿즈샵"
            />
          </Field>
        </div>
        <ShopChoices shops={shops} region={values.region} text={values.shopName} onPick={(shopName) => changeShop({ shopName })} />
        <ShopSpot key={shopKey(values.region, shop?.name ?? "")} region={values.region} shop={shop} spot={spot} onPick={setSpot} />
        <Field group label="남은 수량">
          <Choices
            options={[
              ["count", "개수 적기"],
              ["많음", "많음"],
              ["적음", "적음"],
              ["품절", "품절"],
            ]}
            selected={(value) => value === values.amount}
            onPick={(value) => change({ amount: value === values.amount ? "" : value })}
          >
            {values.amount === "count" && <CountInput value={values.count} onChange={(count) => change({ count })} />}
          </Choices>
        </Field>
        <Field group label="며칠에 봤나요?" hint="올린 시각은 자동으로 저장돼요.">
          <Choices
            options={[
              ["today", "오늘"],
              ["yesterday", "어제"],
              ["other", "다른 날"],
            ]}
            selected={(value) => value === values.day}
            onPick={(day) => change({ day })}
          >
            {values.day === "other" && (
              <input
                type="date"
                aria-label="본 날짜"
                max={today()}
                value={values.otherDate}
                onChange={(e) => change({ otherDate: e.target.value })}
                className={`${inputClass} max-w-44`}
              />
            )}
          </Choices>
        </Field>
        <PhotoInput
          label="진열대 사진"
          photo={photo}
          savedUrl={old?.photo_url}
          onPick={setPhoto}
          hint="찍어도 되는 매장인지 확인하고, 다른 손님의 얼굴은 나오지 않게 해 주세요. 사진에 담긴 위치 정보는 지우고 올려요."
        />

        <div className="flex flex-wrap items-center gap-2">
          <button disabled={Boolean(missing) || busy} className={mainButtonClass}>
            {busy ? "저장하는 중" : old ? "저장" : "올리기"}
          </button>
          <button type="button" onClick={leave} className={buttonClass}>
            취소
          </button>
          <span aria-live="polite" className="text-sm text-sub">
            {missing}
          </span>
        </div>
      </form>

      {/* 저장하면 매장 재고에 이렇게 나온다. */}
      <aside aria-label="미리 보기">
        <p className="text-[15px] text-sub">이렇게 보여요</p>
        <div className="mt-2 overflow-hidden rounded-2xl bg-white">
          <StockPhoto
            stock={preview}
            url={photo?.url ?? old?.photo_url}
            alt="고른 진열대 사진"
            amount={quantity === null && !level && !hasPhoto ? "남은 수량" : undefined}
          />
          <div className="px-5 pt-3 pb-4">
            <p className={`text-sm font-semibold ${seenColor(preview)}`}>{seenText(preview)}</p>
            <p className="mt-0.5 text-lg font-semibold wrap-anywhere">
              {series ? `${series.works.name} ${series.name}` : "시리즈를 골라 주세요"}
            </p>
            <p className="text-[15px] wrap-anywhere">
              {values.shopName.trim() || "매장 이름"}, {values.region}
            </p>
          </div>
        </div>
        <p className="mt-3 text-sm text-sub">재고 정보는 모두에게 보여요. 같은 매장의 같은 굿즈는 가장 새 정보만 보여요.</p>
      </aside>
    </div>
  );
}
