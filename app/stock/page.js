"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession } from "@/components/Session";
import StockCard from "@/components/StockCard";
import { Choices, Field, buttonClass, inputClass, mainButtonClass } from "@/components/ui";
import { useData } from "@/lib/client";
import { isSoldOut, normalize, REGIONS, WORK_TYPES } from "@/lib/format";

const NO_FILTER = { text: "", work: "", goodsType: "", region: "", workType: "", onlyLeft: false, onlyMissing: false };

// 매장 재고 화면
export default function StockPage() {
  const { user } = useSession();
  const { data, error, reload } = useData("/api/stock");
  const [filter, setFilter] = useState(NO_FILTER);
  const change = (values) => setFilter({ ...filter, ...values });

  const all = data?.stock ?? [];
  const text = normalize(filter.text);
  const shown = all.filter((stock) => {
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

  // 작품 버튼에는 내 작품이 나온다. 카드의 태그를 눌러 고른 작품도 함께 보여준다.
  const works = [...new Set([...(user?.works ?? []).map((work) => work.name), filter.work].filter(Boolean))];
  const goodsTypes = [...new Set(all.map((stock) => stock.series.goods_type))];
  const toOptions = (names) => [["", "전체"], ...names.map((name) => [name, name])];
  // 이미 고른 태그를 다시 누르면 풀린다.
  const toggle = (key, value) => change({ [key]: filter[key] === value ? "" : value });

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">매장 재고</h1>
          <p className="mt-2 text-[#535B73]">다른 팬이 매장에서 본 수량이에요. 언제 본 것인지 함께 확인하세요.</p>
        </div>
        <Link href="/stock/new" className={mainButtonClass}>
          재고 올리기
        </Link>
      </div>

      <section aria-label="재고 거르기" className="mt-8 space-y-5 rounded-2xl bg-white p-5">
        <input
          type="search"
          aria-label="재고 검색"
          placeholder="작품, 굿즈, 캐릭터, 매장 이름으로 검색"
          value={filter.text}
          onChange={(e) => change({ text: e.target.value })}
          className={inputClass}
        />
        {works.length > 0 && (
          <Field group label={user ? "내 작품" : "작품"}>
            <Choices options={toOptions(works)} selected={(v) => v === filter.work} onPick={(work) => change({ work })} />
          </Field>
        )}
        {goodsTypes.length > 0 && (
          <Field group label="굿즈 종류">
            <Choices options={toOptions(goodsTypes)} selected={(v) => v === filter.goodsType} onPick={(goodsType) => change({ goodsType })} />
          </Field>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="지역">
            <select value={filter.region} onChange={(e) => change({ region: e.target.value })} className={inputClass}>
              {toOptions(REGIONS).map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="작품 분류">
            <select value={filter.workType} onChange={(e) => change({ workType: e.target.value })} className={inputClass}>
              {toOptions(WORK_TYPES).map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="flex flex-wrap gap-x-6">
          <Check label="남아 있는 것만" checked={filter.onlyLeft} onChange={(onlyLeft) => change({ onlyLeft })} />
          {user && <Check label="나에게 없는 것만" checked={filter.onlyMissing} onChange={(onlyMissing) => change({ onlyMissing })} />}
        </div>
      </section>

      {error && <p className="mt-8">{error}</p>}
      {!error && !data && <p className="mt-8">불러오는 중이에요.</p>}
      {data && all.length === 0 && <p className="mt-8">아직 올라온 재고가 없어요. 매장에서 본 재고를 처음으로 올려 보세요.</p>}
      {all.length > 0 && (
        <p aria-live="polite" className="mt-8 text-[#535B73]">
          {shown.length > 0 ? `${shown.length}건 찾았어요` : "조건에 맞는 재고가 없어요."}
        </p>
      )}
      {all.length > 0 && shown.length === 0 && (
        <button onClick={() => setFilter(NO_FILTER)} className={`${buttonClass} mt-4`}>
          조건 모두 지우기
        </button>
      )}

      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((stock) => (
          <StockCard
            key={stock.id}
            stock={stock}
            onWork={() => toggle("work", stock.series.works.name)}
            onGoodsType={() => toggle("goodsType", stock.series.goods_type)}
            onDeleted={reload}
          />
        ))}
      </ul>
    </main>
  );
}

function Check({ label, checked, onChange }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-[#1b2036]" />
      {label}
    </label>
  );
}
