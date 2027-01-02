"use client";

import Link from "next/link";
import { useState } from "react";
import ItemPicture from "@/components/ItemPicture";
import { WholePhoto } from "@/components/PhotoViewer";
import ReviewForm from "@/components/ReviewForm";
import { ReviewAuthor } from "@/components/SeriesReviews";
import { useSession } from "@/components/Session";
import { buttonClass, cardLinkClass, Choices, EditDelete, EmptyBox, Field, FilterRow, inputClass, linkCardClass, mainButtonClass, SearchInput, Tag } from "@/components/ui";
import { AddTagButton } from "@/components/WorkPicker";
import { request, useData } from "@/lib/client";
import { boughtText, normalize } from "@/lib/format";
import { matchesPick } from "@/lib/search.mjs";

const NO_FILTER = { text: "", work: "", goodsType: "" };
const TAG_LIMIT = 8; // 작품이나 종류가 이보다 많으면 나머지는 접어 두고, 태그 추가 버튼으로 편다.
const LONG_BODY = 90; // 이보다 긴 후기는 접어 두고 "더 보기"로 편다.

// 구매 후기 화면: 모든 시리즈의 후기를 최근에 쓴 순서로 모아 본다. 다른 사람의 "나만 보기" 후기는 오지 않는다.
export default function ReviewsPage() {
  const { user, ready, reloadUser, notify } = useSession();
  const { data, error, reload } = useData("/api/reviews");
  const { data: seriesData } = useData("/api/series"); // 후기를 쓰고 고칠 때 구성품을 고르는 데 쓴다.
  const [filter, setFilter] = useState(NO_FILTER);
  const [open, setOpen] = useState(null); // null: 닫힘, "new": 새로 쓰기, 번호: 그 후기 수정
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
    setOpen(null);
    reload();
    reloadUser(); // 산 구성품이 보유로 바뀐다.
  }

  async function remove(review) {
    try {
      await request(`/api/reviews/${review.id}`, "DELETE");
      notify("후기를 지웠어요. 보유 표시는 그대로 남아요.");
      reload();
    } catch (error) {
      notify(error.message);
    }
  }

  return (
    <main className="page">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>구매 후기</h1>
          <p className="mt-1.5 text-sub">다른 팬이 산 굿즈를 구경해 보세요.</p>
        </div>
        {user && open !== "new" && (
          <button type="button" onClick={() => setOpen("new")} className={mainButtonClass}>
            후기 쓰기
          </button>
        )}
        {ready && !user && (
          <Link href="/login?next=/reviews" className={mainButtonClass}>
            로그인하고 후기 쓰기
          </Link>
        )}
      </div>

      {user && open === "new" && <NewReview seriesList={seriesData?.series ?? []} onSaved={saved} onClose={() => setOpen(null)} />}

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
      {data && all.length === 0 && open !== "new" && <EmptyBox className="mt-7">아직 후기가 없어요. 첫 후기를 남겨 보세요.</EmptyBox>}

      <ul className="cards mt-5">
        {shown.map((review) => {
          const series = open === review.id && seriesData?.series.find((s) => s.id === review.series_id);
          return series ? (
            <li key={review.id} className="col-span-full">
              <ReviewForm series={series} old={review} onSaved={saved} onClose={() => setOpen(null)} />
            </li>
          ) : (
            <ReviewCard
              key={review.id}
              review={review}
              onWork={() => toggle("work", review.series.works.name)}
              onGoodsType={() => toggle("goodsType", review.series.goods_type)}
              onEdit={() => setOpen(review.id)}
              onDelete={() => remove(review)}
            />
          );
        })}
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

// 후기 카드. 카드를 누르면 시리즈 상세로 가고, 태그를 누르면 목록을 거른다.
function ReviewCard({ review, onWork, onGoodsType, onEdit, onDelete }) {
  const { series, items, body } = review;
  const [full, setFull] = useState(false);
  const long = body && (body.length > LONG_BODY || body.split("\n").length > 4);
  const place = review.shop_name && [review.region, review.shop_name].filter(Boolean).join(" ");
  const details = [boughtText(review), place].filter(Boolean).join(" · ");
  return (
    <li className={`flex flex-col overflow-hidden rounded-2xl bg-white ${linkCardClass}`}>
      <div className="relative flex h-44 shrink-0 items-center justify-center gap-2 overflow-hidden bg-photo">
        {review.photo_url ? (
          <WholePhoto url={review.photo_url} alt={`${series.name} 후기 사진`} />
        ) : (
          // 후기 사진이 없으면 산 구성품을 보여준다.
          items
            .slice(0, 3)
            .map((item) => (
              <ItemPicture
                key={item.id}
                name={item.name}
                index={item.sort_order}
                goodsType={series.goods_type}
                photoPath={item.photo_path}
                className={item.photo_path ? "h-24 w-auto max-w-[30%]" : "size-14 shrink-0"}
              />
            ))
        )}
        {!review.photo_url && items.some((item) => item.photo_path) && (
          <p className="absolute top-2 left-2 rounded-md bg-white/90 px-1.5 text-xs leading-5 font-medium">도감 사진</p>
        )}
      </div>
      <div className="flex flex-1 flex-col px-3 pt-2.5 pb-3 text-sm">
        <div className="flex flex-wrap gap-1">
          <Tag onClick={onWork}>{series.works.name}</Tag>
          <Tag round onClick={onGoodsType}>
            {series.goods_type}
          </Tag>
        </div>
        <h2 className="mt-1.5 text-base leading-[22px] wrap-anywhere">
          <Link href={`/series/${review.series_id}`} className={cardLinkClass}>
            {series.name}
          </Link>
        </h2>
        <p className="text-[13px] text-sub">{items.map((item) => item.name).join(", ")}</p>
        {body && <p className={`mt-1.5 text-[15px] whitespace-pre-line wrap-anywhere ${long && !full ? "line-clamp-4" : ""}`}>{body}</p>}
        {long && (
          <button
            type="button"
            aria-expanded={full}
            onClick={() => setFull(!full)}
            className="relative z-10 -ml-1.5 min-h-8 w-fit cursor-pointer rounded-md px-1.5 font-medium text-sub hover:bg-bg active:scale-95"
          >
            {full ? "접기" : "더 보기"}
          </button>
        )}
        <div className="mt-auto pt-2 text-[13px]">
          {details && <p className="text-sub">{details}</p>}
          <ReviewAuthor review={review} />
          {review.mine && (
            <div className="-mr-2.5 ml-auto w-fit">
              <EditDelete onEdit={onEdit} onDelete={onDelete} />
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
