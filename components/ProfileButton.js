"use client";

import Link from "next/link";
import Avatar from "@/components/Avatar";
import { useSession } from "@/components/Session";

// 머리글의 내 프로필 그림과 닉네임. 누르면 내 프로필 화면으로 간다.
export default function ProfileButton() {
  const { user } = useSession();
  return (
    <Link href="/profile" aria-label={`${user.nickname} 님, 내 프로필`} className="-mx-1.5 flex min-h-11 items-center gap-2 rounded-lg px-1.5 text-sm hover:bg-bg active:scale-95">
      <Avatar path={user.photo_path} character={user.character} className="size-8" />
      {/* 휴대폰에서는 자리가 좁아서 그림만 보여준다. */}
      <span className="hidden max-w-40 truncate sm:inline">{user.nickname}</span>
    </Link>
  );
}
