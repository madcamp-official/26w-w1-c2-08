"use client";

import Link from "next/link";
import { useState } from "react";
import { ReviewerAvatar } from "@/components/Avatar";
import ReviewForm from "@/components/ReviewForm";
import { ReviewPhoto } from "@/components/ReviewPhoto";
import { useSession } from "@/components/Session";
import { buttonClass, cardLinkClass, Choices, EmptyBox, Field, FilterRow, inputClass, linkCardClass, mainButtonClass, SearchInput, Tag } from "@/components/ui";
import { AddTagButton } from "@/components/WorkPicker";
import { useData } from "@/lib/client";
import { normalize, shortDate } from "@/lib/format";
import { matchesPick } from "@/lib/search.mjs";

const NO_FILTER = { text: "", work: "", goodsType: "" };
const TAG_LIMIT = 8; // 작품이나 종류가 이보다 많으면 나머지는 접어 두고, 태그 추가 버튼으로 편다.

// 구매 후기 화면: 모든 시리즈의 후기를 최근에 쓴 순서로 모아 본다. 다른 사람의 "나만 보기" 후기는 오지 않는다.
export default function ReviewsPage() {
  const { user, ready, reloadUser, notify } = useSession();
  const { data, error, reload } = useData("/api/reviews");
  const { data: seriesData } = useData("/api/series"); // 후기를 쓸 때 시리즈와 구성품을 고르는 데 쓴다.
  const [filter, setFilter] = useState(NO_FILTER);
  const [writing, setWriting] = useState(false);
  const change = (values) => setFilter({ ...filter, ...values });
  // 이미 고른 태그를 다시 누르면 풀린다.
  const toggle = (key, value) => change({ [key]: filter[key] === value ? "" : value });

  const all = data?.reviews ?? [];
  const text = normalize(filter.text);
  const shown = all.filter((review) => {
    const words = [review.series.works.name + review.series.name, review.body, review.nickname, review.shop_name, ...review.items.map((item) => item.name)];
    return matchesPick(review.series, filter) && words.some((word) => normalize(word ?? "").includes(text));
  });
  // 후기가 있는 작품만 고르게 하고, 내 작품을 앞에 둔다.
  const isMine = (name) => Boolean(user?.works.some((work) => work.name === name));
  const works = [...new Set(all.map((review) => review.series.works.name))].sort((a, b) => isMine(b) - isMine(a));
  const goodsTypes = [...new Set(all.map((review) => review.series.goods_type))];

  function saved(message) {
    notify(message);
    setWriting(false);
    reload();
    reloadUser(); // 산 구성품이 보유로 바뀐다.
  }

  return (
    <main className="page">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>구매 후기</h1>
          <p className="mt-1.5 text-sub">다른 팬이 산 굿즈를 구경해 보세요.</p>
        </div>
        {user && !writing && (
          <button type="button" onClick={() => setWriting(true)} className={mainButtonClass}>
            후기 쓰기
          </button>
        )}
        {ready && !user && (
          <Link href="/login?next=/reviews" className={mainButtonClass}>
            로그인하고 후기 쓰기
          </Link>
        )}
      </div>

      {user && writing && <NewReview seriesList={seriesData?.series ?? []} onSaved={saved} onClose={() => setWriting(false)} />}

      {all.length > 0 && (
        <section aria-label="후기 거르기" className="mt-7">
          <SearchInput
            label="후기 검색"
            placeholder="작품, 굿즈, 캐릭터, 후기 내용으로 검색"
            value={filter.text}
            onChange={(text) => change({ text })}
          />
          <div className="mt-3 space-y-2.5 rounded-2xl bg-white p-3 sm:space-y-2 sm:px-4">
            <TagRow label="작품" names={works} picked={filter.work} onPick={(work) => change({ work })} />
            <TagRow round label="종류" names={goodsTypes} picked={filter.goodsType} onPick={(goodsType) => change({ goodsType })} />
          </div>
          <p aria-live="polite" className="mt-7 text-[15px] text-sub">
            {shown.length > 0 ? `후기 ${shown.length}개` : "조건에 맞는 후기가 없어요."}
          </p>
          {shown.length === 0 && (
            <button type="button" onClick={() => setFilter(NO_FILTER)} className={`${buttonClass} mt-4`}>
              조건 모두 지우기
            </button>
          )}
        </section>
      )}

      {!data && <p className="mt-7 text-sub">{error ?? "불러오는 중이에요."}</p>}
      {data && all.length === 0 && !writing && <EmptyBox className="mt-7">아직 후기가 없어요. 첫 후기를 남겨 보세요.</EmptyBox>}

      <ul className="cards mt-5">
        {shown.map((review) => (
          <ReviewCard
            key={review.id}
            review={review}
            onWork={() => toggle("work", review.series.works.name)}
            onGoodsType={() => toggle("goodsType", review.series.goods_type)}
          />
        ))}
      </ul>
    </main>
  );
}

// 작품이나 종류 태그 한 줄
function TagRow({ label, names, picked, onPick, round = false }) {
  const [all, setAll] = useState(false); // 접어 둔 것까지 모두 폈는지
  const shown = names.filter((name, i) => all || i < TAG_LIMIT || name === picked);
  return (
    <FilterRow label={label}>
      <Choices small round={round} options={[["", "전체"], ...shown.map((name) => [name, name])]} selected={(v) => v === picked} onPick={onPick}>
        {names.length > TAG_LIMIT && <AddTagButton round={round} label={`${label} 더 보기`} open={all} onClick={() => setAll(!all)} />}
      </Choices>
    </FilterRow>
  );
}

// 새 후기 쓰기. 어떤 굿즈인지 먼저 고르면 나머지 입력칸이 나온다.
function NewReview({ seriesList, onSaved, onClose }) {
  const [id, setId] = useState("");
  const series = seriesList.find((s) => String(s.id) === id);
  const works = [...new Set(seriesList.map((s) => s.works.name))];
  return (
    <section aria-label="새 후기" className="mt-5">
      <div className="rounded-2xl bg-white p-5 sm:px-6">
        <Field label="어떤 굿즈를 샀나요?" hint="찾는 시리즈가 없으면 도감에 먼저 등록해 주세요.">
          <select value={id} onChange={(e) => setId(e.target.value)} className={inputClass}>
            <option value="">시리즈 고르기</option>
            {works.map((work) => (
              <optgroup key={work} label={work}>
                {seriesList
                  .filter((s) => s.works.name === work)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </Field>
        {!series && (
          <button type="button" onClick={onClose} className={`${buttonClass} mt-4`}>
            취소
          </button>
        )}
      </div>
      {series && <ReviewForm key={series.id} series={series} onSaved={onSaved} onClose={onClose} />}
    </section>
  );
}

// 후기 카드. 카드를 누르면 후기 상세로 가고, 태그를 누르면 목록을 거른다. 맨 아래에 쓴 사람이 나온다.
function ReviewCard({ review, onWork, onGoodsType }) {
  const { series, body } = review;
  const writtenOn = new Date(review.created_at).toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  return (
    <li className={`flex flex-col overflow-hidden rounded-2xl bg-white ${linkCardClass}`}>
      <ReviewPhoto review={review} className="h-44" pictureClassName="h-24" />
      <div className="flex flex-1 flex-col px-3 pt-2.5 text-sm">
        <div className="flex flex-wrap gap-1">
          <Tag onClick={onWork}>{series.works.name}</Tag>
          <Tag round onClick={onGoodsType}>
            {series.goods_type}
          </Tag>
        </div>
        <h2 className="mt-1.5 text-base leading-[22px] wrap-anywhere">
          <Link href={`/reviews/${review.id}`} className={cardLinkClass}>
            {series.name}
          </Link>
        </h2>
        <p className="text-[13px] text-sub">{review.items.map((item) => item.name).join(", ")}</p>
        {body && <p className="mt-1.5 line-clamp-3 text-[15px] whitespace-pre-line wrap-anywhere">{body}</p>}
        <div className="mt-auto pt-2.5">
          <div className="flex items-center gap-2 border-t border-track py-2">
            <ReviewerAvatar review={review} />
            <b className="min-w-0 flex-1 truncate font-semibold">{review.nickname}</b>
            <span className="shrink-0 text-[13px] text-sub">{review.is_public ? shortDate(writtenOn) : "나만 보기"}</span>
          </div>
        </div>
      </div>
    </li>
  );
}
