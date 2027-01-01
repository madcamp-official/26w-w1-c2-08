import { seriesPhotoUrl } from "@/lib/photo";

// 사진이 없는 구성품에 보여줄 기본 캐릭터
const ROUND = "M14 36a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z";
const CHARACTERS = [
  { name: "곰", color: "#c98a4b", shape: `${ROUND}M11 20a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM39 20a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z` },
  { name: "여우", color: "#f0803c", shape: "M12 10L26 20Q32 18 38 20L52 10L51 36Q48 50 32 55Q16 50 13 36Z" },
  { name: "개구리", color: "#5db075", shape: `${ROUND}M14 20a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM34 20a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z` },
  { name: "버섯", color: "#e4637c", shape: "M8 32Q8 8 32 8Q56 8 56 32L47 32L45 54L19 54L17 32Z" },
  { name: "유령", color: "#9aa8e8", shape: "M14 54V30Q14 10 32 10Q50 10 50 30V54L44 49L38 54L32 49L26 54L20 49Z" },
  {
    name: "고슴도치",
    color: "#a08670",
    shape: "M32 8L38 15L46 12L48 21L56 24L52 33L56 42L48 46L44 54L32 53L20 54L16 46L8 42L12 33L8 24L16 21L18 12L26 15Z",
  },
  { name: "부엉이", color: "#7c8fb0", shape: "M12 9Q22 17 32 16Q42 17 52 9L51 38Q49 55 32 55Q15 55 13 38Z" },
  { name: "별", color: "#f2b93b", shape: "M32 8L40 24L57 26L45 38L48 55L32 47L16 55L19 38L7 26L24 24Z" },
];

// 구성품 그림. 사진이 있으면 사진을, 없으면 기본 캐릭터를 보여준다.
// 이름이 캐릭터와 같으면 그 캐릭터를, 아니면 순서(index)대로 하나씩 고른다.
// goodsType: 캔뱃지는 동그란 바탕, 키링은 고리, 피규어와 아크릴 스탠드는 받침대가 붙는다.
// previewUrl: 아직 올리기 전인 사진의 주소 / faded: 아직 못 모은 것처럼 흐리게
export default function ItemPicture({ name, index, goodsType, photoPath, previewUrl, faded = false, className = "size-20" }) {
  const url = previewUrl ?? (photoPath && seriesPhotoUrl(photoPath));
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element -- 올릴 때 이미 줄인 사진이다.
    return <img src={url} alt="" loading="lazy" className={`${className} rounded-lg object-cover ${faded ? "opacity-40 grayscale" : ""}`} />;
  }

  const character = CHARACTERS.find((c) => c.name === name) ?? CHARACTERS[index % CHARACTERS.length];
  const standColor = faded ? "#d5dbe6" : "#a9c8ee";
  return (
    <svg viewBox="0 0 64 72" aria-hidden="true" className={className}>
      {goodsType === "캔뱃지" && <circle cx="32" cy="35" r="31" fill={faded ? "#d5dbe6" : "#fff3c9"} />}
      {goodsType === "키링" && <circle cx="32" cy="5" r="4" fill="none" stroke="#7a839b" strokeWidth="2" />}
      {["아크릴 스탠드", "피규어"].includes(goodsType) && (
        <>
          <rect x="28" y="50" width="8" height="12" fill={standColor} />
          <rect x="12" y="61" width="40" height="6" rx="3" fill={standColor} />
        </>
      )}
      <path d={character.shape} fill={faded ? "#b4bdcf" : character.color} stroke="#fff" strokeWidth="3" strokeLinejoin="round" paintOrder="stroke" />
      {!faded && (
        <>
          <circle cx="26" cy="37" r="2.4" fill="#1b2036" />
          <circle cx="38" cy="37" r="2.4" fill="#1b2036" />
          <path d="M29 42q3 3 6 0" fill="none" stroke="#1b2036" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

// 시리즈의 구성품 그림을 앞에서부터 몇 개 늘어놓는다. 사진이 없는 카드의 그림 자리에 쓴다.
export function ItemPictures({ series, count = 3, faded = false, className = "h-44" }) {
  const items = [...series.items].sort((a, b) => a.sort_order - b.sort_order).slice(0, count);
  return (
    <div className={`flex items-center justify-center gap-3 ${faded ? "bg-[#dfe4ee]" : "bg-[#cbd5ea]"} ${className}`}>
      {items.map((item, index) => (
        <ItemPicture key={item.id} name={item.name} index={index} goodsType={series.goods_type} photoPath={item.photo_path} faded={faded} className="size-16" />
      ))}
    </div>
  );
}
