import ItemPicture from "@/components/ItemPicture";
import { profilePhotoUrl } from "@/lib/photo";

// 동그란 프로필 그림. 올린 사진, 고른 캐릭터, 기본 그림 순서로 있는 것을 보여준다. 이름이 항상 옆에 있어서 화면 읽기에는 넣지 않는다.
// previewUrl: 아직 올리기 전인 사진의 주소
export default function Avatar({ path, character, previewUrl, className = "size-7" }) {
  const url = previewUrl ?? (path && profilePhotoUrl(path));
  return (
    <span aria-hidden="true" className={`inline-block shrink-0 overflow-hidden rounded-full bg-photo ${className}`}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- 올릴 때 이미 줄인 사진이다.
        <img src={url} alt="" className="size-full object-cover" />
      ) : character ? (
        <ItemPicture name={character.name} index={0} goodsType={character.goods_type} className="size-full p-[14%]" />
      ) : (
        <svg viewBox="0 0 24 24" className="size-full text-white" fill="currentColor">
          <circle cx="12" cy="9.5" r="4.2" />
          <path d="M3.5 24a8.5 8.5 0 0 1 17 0z" />
        </svg>
      )}
    </span>
  );
}
