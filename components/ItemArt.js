// 구성품 그림. 굿즈 사진이 없는 자리에 시안의 캐릭터를 그린다.
const HEAD = "M14 36a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z";
const SHAPES = {
  곰: ["#C98A4B", HEAD + "M11 20a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM39 20a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z"],
  여우: ["#F0803C", "M12 10L26 20Q32 18 38 20L52 10L51 36Q48 50 32 55Q16 50 13 36Z"],
  개구리: ["#5DB075", HEAD + "M14 20a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM34 20a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z"],
  버섯: ["#E4637C", "M8 32Q8 8 32 8Q56 8 56 32L47 32L45 54L19 54L17 32Z"],
  유령: ["#9AA8E8", "M14 54V30Q14 10 32 10Q50 10 50 30V54L44 49L38 54L32 49L26 54L20 49Z"],
  고슴도치: ["#A08670", "M32 8L38 15L46 12L48 21L56 24L52 33L56 42L48 46L44 54L32 53L20 54L16 46L8 42L12 33L8 24L16 21L18 12L26 15Z"],
  부엉이: ["#7C8FB0", "M12 9Q22 17 32 16Q42 17 52 9L51 38Q49 55 32 55Q15 55 13 38Z"],
  별: ["#F2B93B", "M32 8L40 24L57 26L45 38L48 55L32 47L16 55L19 38L7 26L24 24Z"],
};
// 위에 없는 이름은 둥근 얼굴로 그리고, 순서대로 색만 바꾼다.
const COLORS = Object.values(SHAPES).map(([color]) => color);

// index: 시리즈 안에서 몇 번째 구성품인지 / goodsType: 굿즈 종류 / on: false면 회색(아직 없는 것)
export default function ItemArt({ name, index = 0, goodsType = "", on = true, className = "w-20" }) {
  const [color, shape] = SHAPES[name] ?? [COLORS[index % COLORS.length], HEAD];
  const standColor = on ? "#A9C8EE" : "#D5DBE6";
  return (
    <svg viewBox="0 0 64 72" aria-hidden="true" className={`shrink-0 ${className}`}>
      {/* 캔뱃지는 둥근 바탕, 키링은 고리, 스탠드와 피규어는 받침대가 붙는다. */}
      {/[뱃배]지/.test(goodsType) && <circle cx="32" cy="35" r="31" fill={on ? "#FFF3C9" : "#D5DBE6"} />}
      {goodsType.includes("키링") && <circle cx="32" cy="5" r="4" fill="none" stroke="#7A839B" strokeWidth="2" />}
      {/스탠드|피규어/.test(goodsType) && (
        <>
          <rect x="28" y="50" width="8" height="12" fill={standColor} />
          <rect x="12" y="61" width="40" height="6" rx="3" fill={standColor} />
        </>
      )}
      <path d={shape} fill={on ? color : "#B4BDCF"} stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round" paintOrder="stroke" />
      {on && (
        <>
          <circle cx="26" cy="37" r="2.4" fill="#1B2036" />
          <circle cx="38" cy="37" r="2.4" fill="#1B2036" />
          <path d="M29 42q3 3 6 0" fill="none" stroke="#1B2036" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
