"use client";

import { useState } from "react";
import { buttonClass, Choices, ClearableInput, CountInput, Field, inputClass, mainButtonClass, PhotoInput } from "@/components/ui";
import { request } from "@/lib/client";
import { daysAgo, REGIONS, today } from "@/lib/format";
import { discardPhoto, uploadPhoto } from "@/lib/photo";

// 처음 입력값. old가 있으면 전에 쓴 내용으로 채운다.
function firstValues(old) {
  const precision = old?.bought_precision;
  return {
    itemIds: old?.items.map((item) => item.id) ?? [],
    body: old?.body ?? "",
    region: old?.region ?? REGIONS[0],
    shopName: old?.shop_name ?? "",
    precision: precision ?? "day",
    day: precision === "day" ? old.bought_on : "",
    month: precision === "month" ? old.bought_on.slice(0, 7) : "",
    isPublic: old?.is_public ?? true,
    stockAmount: "",
    stockCount: "",
  };
}

// 구매 후기 쓰기와 수정. 시리즈 상세와 구매 후기 화면 안에서 열린다.
export default function ReviewForm({ series, old, onSaved, onClose }) {
  const [values, setValues] = useState(() => firstValues(old));
  const [photo, setPhoto] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const change = (changed) => setValues({ ...values, ...changed });

  const shopName = values.shopName.trim();
  const boughtOn = {
    day: values.day,
    month: values.month && `${values.month}-01`, // 달만 알면 그달 1일로 저장하고 화면에는 달까지만 보여준다.
    unknown: "",
  }[values.precision];

  // 재고는 공개 후기이고, 산 곳을 적었고, 산 지 일주일 이내일 때만 함께 올릴 수 있다.
  const days = values.precision === "day" && values.day ? daysAgo(values.day) : -1;
  const canAddStock = !old && values.isPublic && shopName !== "" && days >= 0 && days <= 7;
  const stockQuantity = canAddStock && values.stockAmount === "count" && values.stockCount ? Number(values.stockCount) : null;
  const stockLevel = canAddStock && values.stockAmount && values.stockAmount !== "count" ? values.stockAmount : null;

  // 아직 올릴 수 없는 이유. 없으면 빈 글자다.
  let missing = "";
  if (values.itemIds.length === 0) missing = "산 구성품을 하나 이상 골라 주세요.";
  else if (!values.body.trim() && !photo && !old?.photo_path) missing = "사진과 후기 중 하나는 남겨 주세요.";
  else if (values.precision !== "unknown" && !boughtOn) missing = "산 날짜를 고르거나 '기억 안 남'을 눌러 주세요.";
  else if (boughtOn > today()) missing = "미래 날짜는 고를 수 없어요.";
  else if (canAddStock && values.stockAmount === "count" && stockQuantity === null) missing = "남은 개수를 적어 주세요.";

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    let uploaded = null;
    try {
      if (photo) uploaded = await uploadPhoto("review-photos", photo.file);
      await request(old ? `/api/reviews/${old.id}` : "/api/reviews", old ? "PUT" : "POST", {
        series_id: series.id,
        item_ids: values.itemIds,
        body: values.body,
        photo_path: uploaded ?? old?.photo_path ?? null,
        region: shopName ? values.region : null,
        shop_name: shopName,
        bought_precision: values.precision,
        bought_on: boughtOn || null,
        is_public: values.isPublic,
        stock_quantity: stockQuantity,
        stock_level: stockLevel,
      });
      if (old) onSaved("후기를 고쳤어요.");
      else onSaved(stockQuantity !== null || stockLevel ? "후기와 매장 재고를 올렸어요." : "후기를 올렸어요.");
    } catch (error) {
      if (uploaded) await discardPhoto("review-photos", uploaded);
      setMessage(error.message);
      setBusy(false);
    }
  }

  function toggleItem(id) {
    const picked = values.itemIds.includes(id);
    change({ itemIds: picked ? values.itemIds.filter((itemId) => itemId !== id) : [...values.itemIds, id] });
  }

  return (
    <form
      onSubmit={save}
      aria-label={old ? "구매 후기 수정" : "구매 후기 쓰기"}
      className="mt-3 space-y-5 rounded-2xl border-2 border-ink bg-white p-5 sm:p-6"
    >
      <h2>{old ? "구매 후기 수정" : "구매 후기 쓰기"}</h2>
      <Field group label="무엇을 샀나요?" hint="고른 구성품은 보유로 표시돼요.">
        <Choices
          round
          options={series.items.map((item) => [item.id, item.name])}
          selected={(id) => values.itemIds.includes(id)}
          onPick={toggleItem}
        />
      </Field>
      <PhotoInput
        label="굿즈 사진"
        photo={photo}
        savedUrl={old?.photo_url}
        onPick={setPhoto}
        hint="사진에 담긴 위치 정보는 지우고 올려요."
      />
      <Field label="후기">
        <ClearableInput
          as="textarea"
          label="후기"
          rows={4}
          maxLength={500}
          value={values.body}
          onChange={(body) => change({ body })}
          placeholder="실물은 어땠나요?"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
        <Field label="지역">
          <select value={values.region} onChange={(e) => change({ region: e.target.value })} className={inputClass}>
            {[...new Set([...REGIONS, values.region])].map((region) => (
              <option key={region}>{region}</option>
            ))}
          </select>
        </Field>
        <Field label="산 곳 (비워도 돼요)">
          <ClearableInput
            label="산 곳"
            value={values.shopName}
            onChange={(shopName) => change({ shopName })}
            maxLength={40}
            placeholder="예: 별별 굿즈샵"
          />
        </Field>
      </div>
      <Field group label="언제 샀나요?">
        <Choices
          options={[
            ["day", "정확히"],
            ["month", "대략"],
            ["unknown", "기억 안 남"],
          ]}
          selected={(value) => value === values.precision}
          onPick={(precision) => change({ precision })}
        >
          {values.precision === "day" && (
            <input
              type="date"
              aria-label="산 날"
              max={today()}
              value={values.day}
              onChange={(e) => change({ day: e.target.value })}
              className={`${inputClass} max-w-44`}
            />
          )}
          {values.precision === "month" && <MonthInput value={values.month} onChange={(month) => change({ month })} />}
        </Choices>
      </Field>
      <Field group label="누가 볼 수 있나요?">
        <Choices
          options={[
            [true, "공개"],
            [false, "나만 보기"],
          ]}
          selected={(value) => value === values.isPublic}
          onPick={(isPublic) => change({ isPublic })}
        />
      </Field>
      {canAddStock && (
        <div className="rounded-xl bg-bg p-4">
          <Field group label="매장에 얼마나 남아 있었나요? (선택)" hint="고르면 매장 재고에도 함께 올라가요.">
            <Choices
              options={[
                ["count", "개수 적기"],
                ["많음", "많음"],
                ["적음", "적음"],
                ["품절", "품절"],
              ]}
              selected={(value) => value === values.stockAmount}
              onPick={(value) => change({ stockAmount: value === values.stockAmount ? "" : value })}
            >
              {values.stockAmount === "count" && <CountInput value={values.stockCount} onChange={(stockCount) => change({ stockCount })} />}
            </Choices>
          </Field>
        </div>
      )}

      <p aria-live="polite" className="text-sm text-sub">
        {missing}
      </p>
      {message && (
        <p role="alert" className="text-sm font-medium text-danger">
          {message}
        </p>
      )}
      <div className="flex gap-2">
        <button disabled={Boolean(missing) || busy} className={mainButtonClass}>
          {busy ? "저장하는 중" : old ? "저장" : "후기 올리기"}
        </button>
        <button type="button" onClick={onClose} className={buttonClass}>
          취소
        </button>
      </div>
    </form>
  );
}

// 연도와 달 고르기. value는 "2026-12" 모양이다.
function MonthInput({ value, onChange }) {
  const thisYear = Number(today().slice(0, 4));
  const [year, setYear] = useState(value.slice(0, 4) || String(thisYear));
  const [month, setMonth] = useState(value.slice(5, 7));
  function pick(newYear, newMonth) {
    setYear(newYear);
    setMonth(newMonth);
    onChange(newMonth ? `${newYear}-${newMonth}` : "");
  }
  return (
    <div className="flex gap-2">
      <select aria-label="산 연도" value={year} onChange={(e) => pick(e.target.value, month)} className={`${inputClass} max-w-32`}>
        {Array.from({ length: 15 }, (_, i) => String(thisYear - i)).map((y) => (
          <option key={y} value={y}>
            {y}년
          </option>
        ))}
      </select>
      <select aria-label="산 달" value={month} onChange={(e) => pick(year, e.target.value)} className={`${inputClass} max-w-32`}>
        <option value="">달 고르기</option>
        {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")).map((m) => (
          <option key={m} value={m}>
            {Number(m)}월
          </option>
        ))}
      </select>
    </div>
  );
}
