"use client";

import { useEffect, useRef, useState } from "react";
import { photoBoxClass, pressableBoxClass } from "@/components/ui";

// 어디를 눌러도 화면 가운데에 크게 뜨는 사진. className은 사진 칸, imageClassName은 사진, iconClassName은 확장 아이콘의 크기와 자리이다.
export default function PhotoViewer({ url, alt, className, imageClassName, iconClassName }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={`${alt} 크게 보기`}
        onClick={() => setOpen(true)}
        className={`group/expand relative block shrink-0 cursor-zoom-in overflow-hidden ${className} ${photoBoxClass} ${pressableBoxClass}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- 올릴 때 이미 줄인 사진이다. */}
        <img src={url} alt={alt} className={imageClassName} />
        <ExpandIcon className={`absolute ${iconClassName}`} />
      </button>
      {open && <FullPhoto url={url} alt={alt} onClose={() => setOpen(false)} />}
    </>
  );
}

// 칸에 맞춰 잘리지 않게 통째로 보여주는 사진. 남는 자리는 같은 사진을 흐리게 깔아 채운다. 바깥 칸에 relative와 overflow-hidden을 준다.
// 오른쪽 아래의 확장 아이콘을 누르면 크게 보인다. old면 오래된 정보라는 뜻으로 흐린 회색이 된다.
export function WholePhoto({ url, alt, old = false }) {
  const [open, setOpen] = useState(false);
  const faded = old ? "opacity-50 grayscale" : "";
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- 올릴 때 이미 줄인 사진이다. */}
      <img src={url} alt="" loading="lazy" className={`absolute inset-0 size-full scale-110 object-cover blur-xl ${faded || "opacity-60"}`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={alt} loading="lazy" className={`absolute inset-0 size-full object-contain ${faded}`} />
      <button
        type="button"
        aria-label={`${alt} 크게 보기`}
        onClick={() => setOpen(true)}
        className="group/expand absolute right-0 bottom-0 z-10 flex size-12 cursor-zoom-in items-center justify-center"
      >
        <ExpandIcon className="size-8" />
      </button>
      {open && <FullPhoto url={url} alt={alt} onClose={() => setOpen(false)} />}
    </>
  );
}

// 크게 볼 수 있다는 표시. 왼쪽 위와 오른쪽 아래로 벌어지는 화살표이고, className으로 크기를 정한다.
// group/expand를 준 버튼 안에 넣으면, 마우스를 댈 때 검정 테두리가 생기고 누르는 동안 작아진다.
export function ExpandIcon({ className }) {
  return (
    <span
      className={`flex items-center justify-center rounded-full bg-white/90 text-ink ring-ink transition group-hover/expand:bg-white group-hover/expand:ring-[1.5px] group-active/expand:scale-85 group-active/expand:ring-[1.5px] ${className}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[58%]" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 10V3h7M3 3l7.5 7.5M21 14v7h-7M21 21l-7.5-7.5" />
      </svg>
    </span>
  );
}

// 사진 전체 보기. 사진이나 주변을 누르거나, x 버튼이나 Esc 키를 누르면 닫힌다.
export function FullPhoto({ url, alt, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    // 연 채로 다른 화면에 가면 닫아야 그 화면의 버튼이 눌린다.
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={alt}
      onCancel={onClose}
      onClick={onClose}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none cursor-zoom-out bg-transparent backdrop:bg-[#3b4256]/75"
    >
      <div className="flex size-full items-center justify-center p-4 sm:p-10">
        {/* eslint-disable-next-line @next/next/no-img-element -- 올릴 때 이미 줄인 사진이다. */}
        <img src={url} alt={alt} className="max-h-full max-w-full rounded-2xl" />
      </div>
      <button
        type="button"
        aria-label="닫기"
        className="absolute top-3 right-3 flex size-11 cursor-pointer items-center justify-center rounded-full bg-white text-ink"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </dialog>
  );
}
