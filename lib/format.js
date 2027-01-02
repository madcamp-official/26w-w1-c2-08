export const REGIONS = ["홍대", "합정", "강남", "부산", "대전"]; // 지역을 늘리려면 여기에만 추가한다.
export const WORK_TYPES = ["애니", "만화", "게임", "기타"];

// 검색할 때는 띄어쓰기와 대소문자를 무시한다.
export const normalize = (text) => text.replace(/\s/g, "").toLowerCase();

// 지역과 이름이 같으면 같은 매장이다. 재고와 매장 위치(supabase/add-shops.sql)를 이 값으로 잇는다.
export const shopKey = (region, name) => `${region}|${normalize(name)}`;

// ── 날짜. 모두 한국 시간이고 "2027-01-01" 모양이다.
const KOREA = { timeZone: "Asia/Seoul" };
const DAY = 24 * 60 * 60 * 1000;
export const today = () => new Date().toLocaleDateString("sv-SE", KOREA);
export const yesterday = () => new Date(Date.parse(today()) - DAY).toISOString().slice(0, 10);
export const daysAgo = (date) => Math.round((Date.parse(today()) - Date.parse(date)) / DAY);

export function shortDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  return date.startsWith(today().slice(0, 4)) ? `${month}월 ${day}일` : `${year}년 ${month}월 ${day}일`;
}

// 매장에서 본 날: "오늘 확인, 오후 3:12에 올림", "어제 확인", "12월 28일 확인, 4일 지남"
export function seenText({ seen_on, created_at }) {
  const days = daysAgo(seen_on);
  if (days <= 0) {
    const time = new Date(created_at).toLocaleTimeString("ko-KR", { ...KOREA, hour: "numeric", minute: "2-digit" });
    return `오늘 확인, ${time}에 올림`;
  }
  return days === 1 ? "어제 확인" : `${shortDate(seen_on)} 확인, ${days}일 지남`;
}

// 산 날: 아는 만큼만 보여준다.
export function boughtText({ bought_precision, bought_on }) {
  if (bought_precision === "day") return `${shortDate(bought_on)}에 삼`;
  if (bought_precision === "month") return `${Number(bought_on.slice(0, 4))}년 ${Number(bought_on.slice(5, 7))}월쯤 삼`;
  return "";
}

// 굿즈 1개의 정가. 안 적었으면 빈 글자다.
export const priceText = ({ price, currency }) => (price === null ? "" : `1개 ${price.toLocaleString("ko-KR")}${currency}`);

// ── 재고
export const isOld = (stock) => daysAgo(stock.seen_on) >= 2;
export const isSoldOut = (stock) => stock.level === "품절" || stock.quantity === 0;
export function stockText(stock) {
  if (isSoldOut(stock)) return "품절";
  if (stock.quantity !== null) return `${stock.quantity}개 남음`;
  return { 많음: "많이 남음", 적음: "조금 남음" }[stock.level] ?? "사진 확인";
}
