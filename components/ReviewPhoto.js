import ItemPicture from "@/components/ItemPicture";
import { WholePhoto } from "@/components/PhotoViewer";

// 후기 사진 칸. 사진이 없으면 산 구성품을 보여준다. className은 칸의 높이, pictureClassName은 구성품 사진의 높이이다.
export function ReviewPhoto({ review, className, pictureClassName }) {
  const { series, items } = review;
  return (
    <div className={`relative flex shrink-0 items-center justify-center gap-2 overflow-hidden bg-photo ${className}`}>
      {review.photo_url ? (
        <WholePhoto url={review.photo_url} alt={`${series.name} 후기 사진`} />
      ) : (
        items
          .slice(0, 3)
          .map((item) => (
            <ItemPicture
              key={item.id}
              name={item.name}
              index={item.sort_order}
              goodsType={series.goods_type}
              photoPath={item.photo_path}
              className={item.photo_path ? `w-auto max-w-[30%] ${pictureClassName}` : "size-14 shrink-0"}
            />
          ))
      )}
      {/* 도감에서 가져온 사진을 직접 찍은 사진으로 오해하지 않게 적어 둔다. */}
      {!review.photo_url && items.some((item) => item.photo_path) && (
        <p className="absolute top-2 left-2 rounded-md bg-white/90 px-1.5 text-xs leading-5 font-medium">도감 사진</p>
      )}
    </div>
  );
}
