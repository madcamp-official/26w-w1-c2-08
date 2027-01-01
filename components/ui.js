"use client";

import { useRef } from "react";

// 여러 화면에서 함께 쓰는 버튼과 입력칸. 색은 app/globals.css와 시리즈 목록 화면을 따른다.
const BUTTON = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-[#1b2036] px-5 font-bold disabled:cursor-default disabled:opacity-40";
export const buttonClass = `${BUTTON} bg-white`;
export const mainButtonClass = `${BUTTON} bg-[#1b2036] text-white`;
export const inputClass = "min-h-11 w-full min-w-0 rounded-xl border border-[#535B73]/70 bg-white px-3";
export const iconButtonClass = "flex w-11 cursor-pointer items-center justify-center text-[#535B73]";

// 어디를 눌러도 들어가는 카드. 카드에 linkCardClass를, 안의 링크에 cardLinkClass를 준다.
// 링크의 after가 카드를 덮어서 카드 전체가 눌린다. 카드 안에서 따로 눌러야 하는 버튼에는 relative z-10을 준다.
export const linkCardClass =
  "relative isolate transition-shadow hover:ring-2 hover:ring-[#1b2036] has-[h2_a:focus-visible]:ring-2 has-[h2_a:focus-visible]:ring-[#1b2036]";
export const cardLinkClass = "outline-none after:absolute after:inset-0";

// 이름이 붙은 입력칸. 안에 버튼이 여러 개면 group을 준다.
export function Field({ label, hint, group = false, children }) {
  const Tag = group ? "fieldset" : "label";
  const Name = group ? "legend" : "span";
  return (
    <Tag className="block min-w-0">
      <Name className="mb-1.5 block text-sm font-bold">{label}</Name>
      {children}
      {hint && <span className="mt-1.5 block text-sm text-[#535B73]">{hint}</span>}
    </Tag>
  );
}

// 글자를 쓰는 칸. 적은 내용을 한 번에 지우는 x 버튼이 오른쪽 위에 있다.
// as="textarea"면 여러 줄을 쓴다. children은 x 왼쪽에 놓을 버튼이고, className은 칸 전체의 너비와 여백이다.
export function ClearableInput({ as: Tag = "input", label, value, onChange, children, className = "", ...inputProps }) {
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
        className={`${inputClass} block ${Tag === "textarea" ? "py-2" : ""} ${children ? "pr-22" : "pr-11"} ${hideBuiltIn}`}
      />
      <span className="absolute top-0 right-0 flex h-11">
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

// 눌러서 고르는 버튼. options는 [값, 이름] 목록이고, selected는 그 값이 골라졌는지 알려 주는 함수다.
export function Choices({ options, selected, onPick }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(([value, name]) => (
        <button
          key={value}
          type="button"
          aria-pressed={selected(value)}
          onClick={() => onPick(value)}
          className={`min-h-11 cursor-pointer rounded-xl border px-4 ${
            selected(value) ? "border-[#1b2036] bg-[#1b2036] font-bold text-white" : "border-[#535B73]/70 bg-white"
          }`}
        >
          {name}
        </button>
      ))}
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
      className="mt-2 max-w-32"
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
      {url && <img src={url} alt="고른 사진" className="mb-2 max-h-60 rounded-xl" />}
      <span className={`${buttonClass} relative focus-within:outline-2 focus-within:outline-offset-2`}>
        {url ? "사진 바꾸기" : "사진 고르기"}
        <input type="file" accept="image/*" aria-label={label} onChange={pick} className="absolute inset-0 size-full cursor-pointer opacity-0" />
      </span>
    </Field>
  );
}

// 내가 쓴 글의 수정, 삭제 버튼
export function EditDelete({ onEdit, onDelete }) {
  const style = "min-h-10 cursor-pointer text-sm underline underline-offset-4";
  return (
    <div className="flex gap-4">
      <button type="button" onClick={onEdit} className={style}>
        수정
      </button>
      <button type="button" onClick={() => confirm("정말 지울까요?") && onDelete()} className={style}>
        삭제
      </button>
    </div>
  );
}
