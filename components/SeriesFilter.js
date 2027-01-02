"use client";

import { Choices, inputClass, SearchInput } from "@/components/ui";
import { WORK_TYPES } from "@/lib/format";

export const NO_FILTER = { text: "", work: "", goodsType: "", workType: "", status: "" };
const STATUSES = [
  ["", "전체"],
  ["none", "아직 시작 전"],
  ["doing", "모으는 중"],
  ["done", "다 모음"],
];

// 도감의 검색칸과 거르기. 고른 값은 filter에 있고, 바뀌면 onChange로 바뀐 것만 알려 준다.
export default function SeriesFilter({ filter, onChange, seriesList, user }) {
  // 작품 버튼에는 내 작품이 나온다. 카드의 태그를 눌러 고른 작품도 함께 보여준다.
  const works = [...new Set([...(user?.works ?? []).map((work) => work.name), filter.work].filter(Boolean))];
  const goodsTypes = [...new Set(seriesList.map((series) => series.goods_type))];
  const toOptions = (names) => [["", "전체"], ...names.map((name) => [name, name])];

  return (
    <section aria-label="도감 거르기" className="mt-7">
      <SearchInput label="도감 검색" placeholder="작품, 굿즈, 캐릭터 이름으로 검색" value={filter.text} onChange={(text) => onChange({ text })} />
      <div className="mt-5 space-y-3 rounded-2xl bg-white p-4 sm:px-5">
        {works.length > 0 && (
          <Row label={user ? "내 작품" : "작품"}>
            <Choices round options={toOptions(works)} selected={(v) => v === filter.work} onPick={(work) => onChange({ work })} />
          </Row>
        )}
        <Row label="종류">
          <Choices options={toOptions(goodsTypes)} selected={(v) => v === filter.goodsType} onPick={(goodsType) => onChange({ goodsType })} />
        </Row>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Select label="작품 분류" options={toOptions(WORK_TYPES)} value={filter.workType} onPick={(workType) => onChange({ workType })} />
          {user && <Select label="모은 상태" options={STATUSES} value={filter.status} onPick={(status) => onChange({ status })} />}
        </div>
      </div>
    </section>
  );
}

function Row({ label, children }) {
  return (
    <div role="group" aria-label={label} className="gap-2 sm:flex">
      <span className="mb-1.5 block text-sm font-medium text-sub sm:mb-0 sm:w-14 sm:shrink-0 sm:leading-[44px]">{label}</span>
      {children}
    </div>
  );
}

function Select({ label, options, value, onPick }) {
  return (
    <label className="flex items-center gap-2">
      <span className="min-w-14 text-sm font-medium text-sub">{label}</span>
      <span className="w-36 sm:w-40">
        <select value={value} onChange={(e) => onPick(e.target.value)} className={inputClass}>
          {options.map(([v, name]) => (
            <option key={v} value={v}>
              {name}
            </option>
          ))}
        </select>
      </span>
    </label>
  );
}
