// 이름과 함께 보이는 칭호. 고른 칭호가 없으면 아무것도 나오지 않는다.
export default function TitleTag({ title, small = false }) {
  if (!title) return null;
  return (
    <span className={`inline-block w-fit max-w-full truncate rounded-[7px] bg-[#fff3c9] font-semibold text-[#6b4a00] ${small ? "px-1.5 text-[11px] leading-[17px]" : "px-2.5 text-sm leading-6"}`}>
      {title}
    </span>
  );
}
