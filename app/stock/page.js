"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useMemo, useState } from "react";
import NaverMap, { mapEnabled } from "@/components/NaverMap";
import { useSession } from "@/components/Session";
import StockCard from "@/components/StockCard";
import { buttonClass, Choices, EmptyBox, SearchInput, smallInputClass } from "@/components/ui";
import WorkPicker, { AddTagButton } from "@/components/WorkPicker";
import { useData } from "@/lib/client";
import { distanceText, nearestFirst, withDistance } from "@/lib/distance.mjs";
import { isOld, isSoldOut, normalize, REGIONS, WORK_TYPES } from "@/lib/format";
import { REGION_SPOTS, useLocation } from "@/lib/location";

const NO_FILTER = { text: "", work: "", goodsType: "", region: "", workType: "", onlyLeft: false, onlyMissing: false };
const GOODS_TYPE_LIMIT = 8; // 종류가 이보다 많으면 나머지는 접어 두고, 태그 추가 버튼으로 편다.

// 가까워도 추천하지 않을 재고
const isUseless = (stock) => isSoldOut(stock) || isOld(stock);

// 다른 화면에서 /stock?map=매장번호 로 오면 지도에서 그 매장을 보여준다.
export default function Page() {
  return (
    <Suspense>
      <FromLink />
    </Suspense>
  );
}
function FromLink() {
  const shop = useSearchParams().get("map") ?? "";
  return <StockPage key={shop} linkedShop={mapEnabled && shop ? Number(shop) : null} />;
}

// 매장 재고 화면
function StockPage({ linkedShop }) {
  const { user } = useSession();
  const { data, error, reload } = useData("/api/stock");
  const [filter, setFilter] = useState(NO_FILTER);
  const [addingWork, setAddingWork] = useState(false); // 작품 추가 칸이 열렸는지
  const [allTypes, setAllTypes] = useState(false); // 접어 둔 종류까지 모두 폈는지
  const change = (values) => setFilter({ ...filter, ...values });

  const { here, locate } = useLocation();
  const [near, setNear] = useState(false); // 가까운 순으로 보는지
  const [view, setView] = useState(linkedShop ? "map" : "list");
  const [mapOpened, setMapOpened] = useState(Boolean(linkedShop)); // 지도를 한 번이라도 열었는지. 연 지도는 숨기기만 하고 계속 쓴다.
  const [shopId, setShopId] = useState(linkedShop); // 지도에서 고른 매장

  const all = useMemo(() => withDistance(data?.stock ?? [], here), [data, here]);
  const text = normalize(filter.text);
  const matched = all.filter((stock) => {
    const { series } = stock;
    const words = [series.works.name + series.name, stock.region + stock.shop_name, ...series.items.map((item) => item.name)];
    return (
      (!text || words.some((word) => normalize(word).includes(text))) &&
      (!filter.work || series.works.name === filter.work) &&
      (!filter.goodsType || series.goods_type === filter.goodsType) &&
      (!filter.region || stock.region === filter.region) &&
      (!filter.workType || series.works.types.includes(filter.workType)) &&
      (!filter.onlyLeft || !isSoldOut(stock)) &&
      (!filter.onlyMissing || !user || series.items.some((item) => !user.owned_item_ids.includes(item.id)))
    );
  });

  const shown = near ? nearestFirst(matched, isUseless) : matched;

  // 작품 버튼에는 내 작품이 나온다. 카드의 태그를 눌러 고른 작품도 함께 보여준다.
  const works = [...new Set([...(user?.works ?? []).map((work) => work.name), filter.work].filter(Boolean))];
  const goodsTypes = [...new Set(all.map((stock) => stock.series.goods_type))];
  const shownTypes = goodsTypes.filter((name, i) => allTypes || i < GOODS_TYPE_LIMIT || name === filter.goodsType);
  const toOptions = (names) => [["", "전체"], ...names.map((name) => [name, name])];

  // 지도를 연다. 내 위치를 허용하면 내 주변부터 보여준다.
  function openMap(shop = null) {
    setShopId(shop);
    setView("map");
    setMapOpened(true);
    if (!here && !shop) locate({ quiet: true });
  }
  const card = (stock) => (
    <StockCard
      key={stock.id}
      stock={stock}
      onWork={() => toggle("work", stock.series.works.name)}
      onGoodsType={() => toggle("goodsType", stock.series.goods_type)}
      onMap={mapEnabled && view === "list" ? () => openMap(stock.spot.id) : undefined}
      onDeleted={reload}
    />
  );
  // 이미 고른 태그를 다시 누르면 풀린다.
  const toggle = (key, value) => change({ [key]: filter[key] === value ? "" : value });

  return (
    <main className="page">
      <h1>지금 매장에 남은 굿즈</h1>
      <p className="mt-1.5 text-sub">다른 팬이 매장에서 본 수량이에요. 언제 본 것인지 꼭 함께 보세요.</p>

      <section aria-label="재고 거르기" className="mt-7">
        <SearchInput
          label="재고 검색"
          placeholder="작품, 굿즈, 캐릭터, 매장 이름으로 검색"
          value={filter.text}
          onChange={(text) => change({ text })}
        />
        <div className="mt-3 space-y-2.5 rounded-2xl bg-white p-3 sm:space-y-2 sm:px-4">
          {(user || works.length > 0) && (
            <FilterRow label={user ? "내 작품" : "작품"}>
              <Choices small options={toOptions(works)} selected={(v) => v === filter.work} onPick={(work) => change({ work })}>
                {user && <AddTagButton label="작품 추가" open={addingWork} onClick={() => setAddingWork(!addingWork)} />}
              </Choices>
            </FilterRow>
          )}
          {user && addingWork && <WorkPicker onRemoved={(name) => setFilter((now) => (now.work === name ? { ...now, work: "" } : now))} />}
          {goodsTypes.length > 0 && (
            <FilterRow label="종류">
              <Choices
                small
                round
                options={toOptions(shownTypes)}
                selected={(v) => v === filter.goodsType}
                onPick={(goodsType) => change({ goodsType })}
              >
                {goodsTypes.length > GOODS_TYPE_LIMIT && (
                  <AddTagButton round label="종류 더 보기" open={allTypes} onClick={() => setAllTypes(!allTypes)} />
                )}
              </Choices>
            </FilterRow>
          )}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <FilterSelect label="지역" options={toOptions(REGIONS)} value={filter.region} onPick={(region) => change({ region })} />
            <FilterSelect
              label="작품 분류"
              options={toOptions(WORK_TYPES)}
              value={filter.workType}
              onPick={(workType) => change({ workType })}
            />
            <Check label="남아 있는 것만" checked={filter.onlyLeft} onChange={(onlyLeft) => change({ onlyLeft })} />
            {user && <Check label="나에게 없는 것만" checked={filter.onlyMissing} onChange={(onlyMissing) => change({ onlyMissing })} />}
          </div>
        </div>
      </section>

      {error && <p className="mt-7">{error}</p>}
      {!error && !data && <p className="mt-7 text-sub">불러오는 중이에요.</p>}
      {data && all.length === 0 && (
        <EmptyBox className="mt-7">아직 올라온 재고가 없어요. 매장에서 본 재고를 처음으로 올려 보세요.</EmptyBox>
      )}
      {all.length > 0 && (
        <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2">
          <p aria-live="polite" className="text-[15px] text-sub">
            {shown.length > 0 ? `${shown.length}건 찾았어요` : "조건에 맞는 재고가 없어요."}
          </p>
          <Choices
            small
            label="정렬"
            options={[
              ["recent", "최근 순"],
              ["near", "가까운 순"],
            ]}
            selected={(v) => v === (near ? "near" : "recent")}
            onPick={async (v) => setNear(v === "near" && Boolean(here ?? (await locate())))}
          />
          {mapEnabled && (
            <span className="ml-auto">
              <Choices
                small
                label="보는 방법"
                options={[
                  ["list", "목록"],
                  ["map", "지도"],
                ]}
                selected={(v) => v === view}
                onPick={(v) => (v === "map" ? openMap() : setView("list"))}
              />
            </span>
          )}
        </div>
      )}
      {all.length > 0 && shown.length === 0 && (
        <button onClick={() => setFilter(NO_FILTER)} className={`${buttonClass} mt-4`}>
          조건 모두 지우기
        </button>
      )}

      {mapOpened && data && (
        <div className={view === "map" ? "" : "hidden"}>
          <StockMap stock={shown} shopId={shopId} startAtShop={Boolean(shopId)} onSelect={setShopId} renderCard={card} />
        </div>
      )}
      {view === "list" && <ul className="cards mt-5">{shown.map(card)}</ul>}
    </main>
  );
}

// 지도와, 고른 매장의 재고. 매장을 고르지 않았으면 재고가 있는 가장 가까운 매장(내 위치를 모르면 가장 최근 재고의 매장)을 보여준다.
function StockMap({ stock, shopId, startAtShop, onSelect, renderCard }) {
  const { here } = useLocation();
  // 표지를 다시 세우는 일을 줄이려고, 매장 목록의 내용이 그대로면 같은 목록을 쓴다.
  const list = [];
  for (const { spot, shop_name, region, distance } of here ? nearestFirst(stock, isUseless) : stock) {
    if (!spot) continue;
    const shop = list.find((s) => s.id === spot.id);
    if (shop) shop.count += 1;
    else list.push({ ...spot, name: shop_name, region, distance, count: 1 });
  }
  const text = JSON.stringify(list);
  const shops = useMemo(() => JSON.parse(text), [text]);
  const shop = shops.find((s) => s.id === shopId) ?? shops[0];
  const [first] = useState(shop ?? REGION_SPOTS.홍대);
  const [fromShop] = useState(startAtShop); // 매장을 골라서 연 지도는 내 위치로 옮기지 않는다.
  const select = useCallback((id) => onSelect(id), [onSelect]);
  const unknown = new Set(stock.filter((s) => !s.spot).map((s) => s.region + s.shop_name)).size;

  return (
    <div className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
      <section aria-label="매장 지도">
        <NaverMap center={fromShop ? first : (here ?? first)} shops={shops} selectedId={shop?.id} onSelect={select} className="h-100 sm:h-140" />
        {unknown > 0 && <p className="mt-2 text-sm text-sub">위치를 모르는 매장 {unknown}곳은 목록에서 볼 수 있어요.</p>}
      </section>
      {shop && (
        <section aria-label="고른 매장">
          <h2 className="wrap-anywhere">{shop.name}</h2>
          <p className="text-[15px] text-sub">
            {shop.region}
            {shop.distance !== null && (
              <>
                , 내 위치에서 <b className="font-semibold text-ink">{distanceText(shop.distance)}</b>
              </>
            )}
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-1">{stock.filter((s) => s.spot?.id === shop.id).map(renderCard)}</ul>
        </section>
      )}
    </div>
  );
}

// 거르기 한 줄. 왼쪽에 이름, 오른쪽에 고를 것이 나온다.
function FilterRow({ label, children }) {
  return (
    <div role="group" aria-label={label} className="gap-2 sm:flex">
      <span className="mb-1 block text-sm text-sub sm:mb-0 sm:w-14 sm:shrink-0 sm:leading-8">{label}</span>
      {children}
    </div>
  );
}

function FilterSelect({ label, options, value, onPick }) {
  return (
    <label className="flex items-center gap-2">
      <span className="min-w-14 text-sm text-sub">{label}</span>
      <span className="w-24 sm:w-28">
        <select value={value} onChange={(e) => onPick(e.target.value)} className={smallInputClass}>
          {options.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      </span>
    </label>
  );
}

function Check({ label, checked, onChange }) {
  return (
    <label className="flex min-h-9 cursor-pointer items-center gap-1.5 text-sm sm:min-h-8">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4.5 accent-pink" />
      {label}
    </label>
  );
}
