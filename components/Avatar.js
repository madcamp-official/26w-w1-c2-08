"use client";

import { useSession } from "@/components/Session";
import { profilePhotoUrl } from "@/lib/photo";

// 동그란 프로필 사진. 사진이 없으면 기본 그림이 나온다. 이름이 항상 옆에 있어서 화면 읽기에는 넣지 않는다.
export default function Avatar({ path, className = "size-7" }) {
  return (
    <span aria-hidden="true" className={`inline-block shrink-0 overflow-hidden rounded-full bg-photo ${className}`}>
      {path ? (
        // eslint-disable-next-line @next/next/no-img-element -- 올릴 때 이미 줄인 사진이다.
        <img src={profilePhotoUrl(path)} alt="" className="size-full object-cover" />
      ) : (
        <svg viewBox="0 0 24 24" className="size-full text-white" fill="currentColor">
          <circle cx="12" cy="9.5" r="4.2" />
          <path d="M3.5 24a8.5 8.5 0 0 1 17 0z" />
        </svg>
      )}
    </span>
  );
}

// 후기를 쓴 사람의 프로필 사진. 내 후기면 방금 바꾼 사진이 바로 보이게 내 정보에서 읽는다.
export function ReviewerAvatar({ review, className }) {
  const { user } = useSession();
  return <Avatar path={review.mine && user ? user.photo_path : review.profile_photo} className={className} />;
}
