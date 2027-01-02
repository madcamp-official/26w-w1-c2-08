import { isOld, isSoldOut, stockText } from "@/lib/format";

// 남은 수량의 바탕색. 품절이거나 이틀 이상 지난 정보는 회색이다.
export const amountColor = (stock) => (isOld(stock) || isSoldOut(stock) ? "bg-sub" : "bg-pink");
// 확인한 날의 글자색. 최근이면 초록, 오래됐으면 회색이다.
export const seenColor = (stock) => (isOld(stock) ? "text-sub" : "text-ok");

// 진열대 사진 위에 남은 수량(amount)을 보여준다. small은 카드에 넣는 작은 크기이다.
export default function StockPhoto({ stock, url, alt, amount = stockText(stock), small = false }) {
  return (
    <div className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-mute ${small ? "h-32" : "h-43"}`}>
      {url ? (
        // 올릴 때 이미 줄인 사진이라 next/image로 다시 줄이지 않는다.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={alt}
          loading="lazy"
          className={`absolute inset-0 size-full object-cover ${isOld(stock) ? "opacity-50 grayscale" : ""}`}
        />
      ) : (
        <span className="text-sm text-sub">사진 없음</span>
      )}
      <p
        className={`absolute font-title text-white ${amountColor(stock)} ${
          small ? "bottom-2 left-2 rounded-md px-2 py-0.5 text-xl leading-6" : "bottom-3 left-3 rounded-lg px-3 py-1 text-[28px] leading-9"
        }`}
      >
        {amount}
      </p>
    </div>
  );
}
