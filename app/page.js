"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cardLinkClass, linkCardClass, buttonClass } from "@/components/ui";
import { seriesPhotoUrl } from "@/lib/photo";

export default function Home() {
  // null은 "아직 안 받음", 빈 배열은 "받았는데 없음"이다. 둘을 구분해야 안내 글이 맞게 나온다.
  const [series, setSeries] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/series")
      .then((res) => {
        // fetch는 500 응답이 와도 실패로 보지 않아서 직접 확인해야 한다.
        if (!res.ok) throw new Error(`응답 코드 ${res.status}`);
        return res.json();
      })
      .then((data) => setSeries(data.series))
      .catch(() => setFailed(true));
  }, []);

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">최애도감</h1>
          <p className="mt-2 text-[#535B73]">도감에 등록된 시리즈</p>
        </div>
        <Link href="/series/new" className={buttonClass}>
          시리즈 등록
        </Link>
      </div>

      {failed && <p className="mt-8">시리즈를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.</p>}
      {!failed && series === null && <p className="mt-8">불러오는 중이에요.</p>}
      {series?.length === 0 && <p className="mt-8">아직 등록된 시리즈가 없어요.</p>}

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {series?.map((s) => (
          <li key={s.id} className={`${linkCardClass} rounded-2xl bg-white p-5`}>
            {s.photo_path && (
              // eslint-disable-next-line @next/next/no-img-element -- 올릴 때 이미 줄인 사진이다.
              <img src={seriesPhotoUrl(s.photo_path)} alt="" loading="lazy" className="mb-4 h-44 w-full rounded-xl object-cover" />
            )}
            <p className="text-sm text-[#535B73]">
              {s.works.name} · {s.works.types.join(", ")}
            </p>
            <h2 className="mt-1 text-lg font-bold">
              <Link href={`/series/${s.id}`} className={cardLinkClass}>
                {s.name}
              </Link>
            </h2>
            <p className="mt-1 text-sm">
              {s.goods_type} · 전 {s.items.length}종
              {s.price !== null && ` · ${s.price.toLocaleString("ko-KR")}${s.currency}`}
            </p>
            <p className="mt-3 text-sm text-[#535B73]">{s.items.map((i) => i.name).join(", ")}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
