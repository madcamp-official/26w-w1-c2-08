"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useSession } from "@/components/Session";
import { mainButtonClass } from "@/components/ui";

// 로그인한 사람에게만 children을 보여준다. 아니면 로그인 버튼을 보여주고, 로그인하면 이 화면으로 돌아온다.
export default function NeedLogin({ children }) {
  const { user, ready } = useSession();
  const pathname = usePathname();
  const query = useSearchParams().toString();
  if (!ready) return <p className="mt-7 text-sub">불러오는 중이에요.</p>;
  if (user) return children;
  const next = encodeURIComponent(query ? `${pathname}?${query}` : pathname);
  return (
    <div className="mt-7 rounded-2xl bg-white p-5 sm:p-7">
      <p>로그인하면 쓸 수 있어요.</p>
      <Link href={`/login?next=${next}`} className={`${mainButtonClass} mt-4`}>
        로그인하기
      </Link>
    </div>
  );
}
