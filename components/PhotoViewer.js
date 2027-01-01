"use client";

import { useEffect, useRef, useState } from "react";
import { photoBoxClass, pressableBoxClass } from "@/components/ui";

// 누르면 화면 가운데에 크게 뜨는 사진
export default function PhotoViewer({ url, alt }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={`${alt} 크게 보기`}
        onClick={() => setOpen(true)}
        className={`block w-full cursor-zoom-in overflow-hidden rounded-2xl ${photoBoxClass} ${pressableBoxClass}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- 올릴 때 이미 줄인 사진이다. */}
        <img src={url} alt={alt} className="w-full" />
      </button>
      {open && <FullPhoto url={url} alt={alt} onClose={() => setOpen(false)} />}
    </>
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
