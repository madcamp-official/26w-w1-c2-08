"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/components/Session";
import { getBrowserSupabase } from "@/lib/supabase-browser";

// 새 화면을 메뉴에 넣으려면 여기에 [주소, 이름]을 추가한다.
const MENU = [
  ["/stock", "매장 재고"],
  ["/", "도감"],
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, ready, notify } = useSession();

  async function logout() {
    await getBrowserSupabase().auth.signOut({ scope: "local" });
    notify("로그아웃했어요.");
    router.push("/stock");
  }

  return (
    <header className="bg-white">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-5 px-5 py-2">
        <Link href="/stock" className="py-2 text-lg font-bold">
          최애도감
        </Link>
        <nav className="flex gap-4">
          {MENU.map(([href, name]) => {
            const here = href === "/" ? pathname === "/" || pathname.startsWith("/series") : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={here ? "page" : undefined}
                className={`border-b-2 py-2 ${here ? "border-[#1b2036] font-bold" : "border-transparent text-[#535B73]"}`}
              >
                {name}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex min-h-10 items-center gap-4 text-sm">
          {ready && !user && (
            <Link href="/login" className="py-2 font-bold">
              로그인
            </Link>
          )}
          {user && (
            <>
              <span>{user.nickname} 님</span>
              <button onClick={logout} className="cursor-pointer py-2 text-[#535B73] underline underline-offset-4">
                로그아웃
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
