"use client";

import Link from "next/link";
import { useRef } from "react";

// 여러 화면에서 함께 쓰는 버튼과 입력칸. 색 이름은 app/globals.css에 있다.
const BUTTON =
  "inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border-[1.5px] px-[18px] text-[15px] whitespace-nowrap disabled:cursor-default disabled:border-track disabled:bg-track disabled:text-sub";
export const buttonClass = `${BUTTON} border-ink bg-white font-medium`;
export const mainButtonClass = `${BUTTON} border-pink bg-pink font-semibold text-white`;
export const inputClass = "min-h-11 w-full min-w-0 rounded-[10px] border-[1.5px] border-edge bg-white px-3 text-[15px]";
// 거르기 상자처럼 여러 개가 모인 곳에 쓰는 작은 입력칸. 휴대폰에서는 손가락으로 누르기 쉽게 조금 더 크다.
export const smallInputClass = "min-h-9 w-full min-w-0 rounded-lg border border-edge bg-white px-2.5 text-sm sm:min-h-8";
export const iconButtonClass = "flex w-11 cursor-pointer items-center justify-center text-sub";
export const panelClass = "rounded-2xl bg-white p-5 sm:p-7";

// 어디를 눌러도 들어가는 카드. 카드에 linkCardClass를, 안의 링크에 cardLinkClass를 준다.
// 사진 칸처럼 평소에는 얇은 흰색 선이고, 마우스를 대거나 누르는 동안 검정 선이 된다.
// 링크의 after가 카드를 덮어서 카드 전체가 눌린다. 카드 안에서 따로 눌러야 하는 버튼에는 relative z-10을 준다.
export const linkCardClass =
  "relative isolate ring-1 ring-white transition-shadow hover:ring-ink active:ring-ink has-[h2_a:focus-visible]:ring-2 has-[h2_a:focus-visible]:ring-ink";
export const cardLinkClass = "outline-none after:absolute after:inset-0";

// 사진 칸의 테두리. 평소에는 얇은 흰색 선이고, 누를 수 있는 칸에는 pressableBoxClass도 줘서
// 마우스를 대거나 손가락으로 누르는 동안 검정 선으로 바뀌게 한다. 꾹 눌렀을 때 사진 저장 메뉴가 뜨는 것도 막는다.
export const photoBoxClass = "ring-1 ring-white";
export const pressableBoxClass = "transition-shadow select-none [-webkit-touch-callout:none] hover:ring-ink active:ring-ink [&_img]:pointer-events-none";

// 작품과 굿즈 종류 태그. 작품은 네모나게, 종류는 둥글게(round) 그린다. onClick을 주면 눌리는 버튼이 된다.
export function Tag({ round = false, onClick, children }) {
  const style = `border border-track bg-bg px-2 py-0.5 text-xs leading-[18px] font-medium ${round ? "rounded-full" : "rounded-md"}`;
  if (!onClick) return <span className={style}>{children}</span>;
  return (
    <button type="button" onClick={onClick} className={`${style} relative z-10 cursor-pointer hover:border-ink`}>
      {children}
    </button>
  );
}

// 보여줄 것이 없을 때의 안내
export function EmptyBox({ children, className = "" }) {
  return <div className={`rounded-2xl bg-white px-6 py-10 text-center ${className}`}>{children}</div>;
}

// 이름이 붙은 입력칸. 안에 버튼이 여러 개면 group을 준다.
export function Field({ label, hint, group = false, children }) {
  const Tag = group ? "fieldset" : "label";
  const Name = group ? "legend" : "span";
  return (
    <Tag className="block min-w-0">
      <Name className="mb-1.5 block text-sm font-medium">{label}</Name>
      {children}
      {hint && <span className="mt-1.5 block text-sm text-sub">{hint}</span>}
    </Tag>
  );
}

// 글자를 쓰는 칸. 적은 내용을 한 번에 지우는 x 버튼이 오른쪽 위에 있다.
// as="textarea"면 여러 줄을 쓴다. children은 x 왼쪽에 놓을 버튼이고, className은 칸 전체의 너비와 여백이다.
// small이면 작은 칸이고, search면 왼쪽에 돋보기 자리를 비운다.
export function ClearableInput({ as: Tag = "input", label, value, onChange, children, small = false, search = false, className = "", ...inputProps }) {
  const input = useRef(null);
  function clear() {
    onChange("");
    input.current.focus();
  }
  // 브라우저가 따로 넣는 지우기, 보기 버튼은 숨긴다.
  const hideBuiltIn = "[&::-ms-clear]:hidden [&::-ms-reveal]:hidden [&::-webkit-search-cancel-button]:hidden";
  return (
    <span className={`relative block ${className}`}>
      <Tag
        {...inputProps}
        ref={input}
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${small ? smallInputClass : inputClass} block ${Tag === "textarea" ? "py-2" : ""} ${children ? "pr-22" : "pr-11"} ${search ? "pl-11" : ""} ${hideBuiltIn}`}
      />
      <span className={`absolute top-0 right-0 flex ${small ? "h-9 sm:h-8" : "h-11"}`}>
        {children}
        <button
          type="button"
          aria-label={`${label} 지우기`}
          onClick={clear}
          className={`${iconButtonClass} ${value ? "" : "invisible"}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </span>
    </span>
  );
}

// 돋보기가 있는 검색칸
export function SearchInput(props) {
  return (
    <div className="relative">
      <ClearableInput type="search" {...props} search />
      <svg viewBox="0 0 24 24" aria-hidden="true" className="pointer-events-none absolute top-3 left-3.5 size-5 text-sub" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <circle cx="11" cy="11" r="6.5" />
        <path d="M16 16l4.5 4.5" />
      </svg>
    </div>
  );
}

// 눌러서 고르는 버튼. options는 [값, 이름] 목록이고, selected는 그 값이 골라졌는지 알려 주는 함수다.
// round면 둥근 버튼이다(종류, 구성품). small이면 거르기 상자에 쓰는 작고 가벼운 버튼이다. fill이면 버튼들이 칸 너비를 똑같이 나눠 가진다. label은 묶음의 이름이고, children은 버튼 옆에 이어서 놓을 입력칸이다.
export function Choices({ options, selected, onPick, round = false, small = false, fill = false, label, children }) {
  return (
    <div role={label && "group"} aria-label={label} className={`flex flex-wrap ${small ? "gap-1.5" : "gap-2"}`}>
      {options.map(([value, name]) => (
        <button
          key={value}
          type="button"
          aria-pressed={selected(value)}
          onClick={() => onPick(value)}
          className={`cursor-pointer ${small ? "min-h-9 border px-3 text-sm sm:min-h-8" : "min-h-11 border-[1.5px] px-4 text-[15px] font-medium"} ${
            round ? "rounded-full" : small ? "rounded-lg" : "rounded-[10px]"
          } ${fill ? "flex-1" : ""} ${
            selected(value) ? "border-ink bg-ink text-white" : "border-edge bg-white"
          }`}
        >
          {name}
        </button>
      ))}
      {children}
    </div>
  );
}

// 거르기 한 줄. 왼쪽에 이름, 오른쪽에 고를 것이 나온다.
export function FilterRow({ label, children }) {
  return (
    <div role="group" aria-label={label} className="gap-2 sm:flex">
      <span className="mb-1 block text-sm text-sub sm:mb-0 sm:w-14 sm:shrink-0 sm:leading-8">{label}</span>
      {children}
    </div>
  );
}

// 남은 개수 칸. 숫자만 남긴다.
export function CountInput({ value, onChange }) {
  return (
    <ClearableInput
      label="남은 개수"
      inputMode="numeric"
      placeholder="개수"
      value={value}
      onChange={(text) => onChange(text.replace(/\D/g, "").slice(0, 3))}
      className="w-28"
    />
  );
}

// 사진 고르기. 재고, 후기, 도감에서 모두 쓴다.
// photo: 새로 고른 사진 { file, url } 또는 null / savedUrl: 전에 올린 사진의 주소
// 고른 사진은 저장할 때 lib/photo.js의 uploadPhoto로 올린다.
export function PhotoInput({ label, photo, savedUrl, onPick, hint }) {
  const url = photo?.url ?? savedUrl;
  function pick(e) {
    const file = e.target.files[0];
    e.target.value = ""; // 같은 사진을 다시 골라도 알아차리게 한다.
    if (!file) return;
    if (photo) URL.revokeObjectURL(photo.url);
    onPick({ file, url: URL.createObjectURL(file) });
  }
  return (
    <Field label={label} hint={hint}>
      {/* eslint-disable-next-line @next/next/no-img-element -- 아직 올리기 전이거나 이미 줄인 사진이다. */}
      {url && <img src={url} alt="고른 사진" className="mb-2 max-h-60 max-w-full rounded-xl" />}
      <span className="relative flex min-h-11 items-center rounded-[10px] border-[1.5px] border-dashed border-edge px-3.5 text-[15px] focus-within:outline-2 focus-within:outline-offset-2">
        {url ? "사진 바꾸기" : "사진 고르기"}
        <input type="file" accept="image/*" aria-label={label} onChange={pick} className="absolute inset-0 size-full cursor-pointer opacity-0" />
      </span>
    </Field>
  );
}

// 상세 화면 위쪽의 목록으로 돌아가는 링크
export function BackLink({ href, children }) {
  return (
    <Link href={href} className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-[15px] font-medium hover:bg-white active:scale-95">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 5l-7 7l7 7" />
      </svg>
      {children}
    </Link>
  );
}

// 매장 위치를 나타내는 핀
export function PinIcon({ className = "size-4" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round">
      <path d="M12 21.5s7-6.6 7-11.8a7 7 0 0 0-14 0c0 5.2 7 11.8 7 11.8z" />
      <circle cx="12" cy="9.7" r="2.4" />
    </svg>
  );
}

// 내가 쓴 글의 수정, 삭제 버튼
export function EditDelete({ onEdit, onDelete }) {
  // relative z-10이 있어야 카드 전체를 덮은 링크 위에서도 따로 눌린다.
  const style = "min-h-11 cursor-pointer px-2.5 text-sm font-medium";
  return (
    <div className="relative z-10 -mb-2 -ml-2.5 flex w-fit gap-1">
      <button type="button" onClick={onEdit} className={style}>
        수정
      </button>
      <button type="button" onClick={() => confirm("정말 지울까요?") && onDelete()} className={`${style} text-danger`}>
        삭제
      </button>
    </div>
  );
}
