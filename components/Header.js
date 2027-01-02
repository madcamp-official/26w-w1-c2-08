"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import ProfileButton from "@/components/ProfileButton";
import { useSession } from "@/components/Session";
import { mainButtonClass } from "@/components/ui";
import { getBrowserSupabase } from "@/lib/supabase-browser";

// 새 화면을 메뉴에 넣으려면 여기에 [주소, 이름]을 추가한다.
const MENU = [
  ["/stock", "매장 재고"],
  ["/", "도감"],
  ["/reviews", "구매 후기"],
  ["/collection", "내 수집함"],
  ["/game", "땅따먹기"],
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

  // 로그인 화면은 시안처럼 메뉴 없이 보여준다.
  if (pathname === "/login") return null;
  return (
    <header className="bg-white">
      <div className="mx-auto flex w-full max-w-[1184px] flex-wrap items-center gap-x-4 px-4 pt-2 sm:gap-x-7 sm:px-8 sm:py-3">
        <Link href="/stock" className="mr-auto font-title text-[26px] leading-[44px] sm:mr-0">
          최애도감
        </Link>
        <nav className="order-last flex w-full gap-5 sm:order-none sm:w-auto sm:flex-1">
          {MENU.map(([href, name]) => {
            // 도감은 시리즈 화면까지, 재고와 구매 후기는 그 아래 화면까지 포함한다. 다른 사람의 수집함은 "내 수집함"이 아니다.
            const here = pathname === href || pathname.startsWith({ "/": "/series", "/stock": "/stock/", "/reviews": "/reviews/" }[href]);
            return (
              <Link
                key={href}
                href={href}
                aria-current={here ? "page" : undefined}
                className={`leading-[44px] ${here ? "font-semibold shadow-[inset_0_-3px_0_var(--color-pink)]" : "font-medium"}`}
              >
                {name}
              </Link>
            );
          })}
        </nav>
        <div className="flex min-h-11 items-center gap-3 text-[15px] sm:gap-4">
          {ready && !user && (
            <Link href="/login" className="py-2 font-medium">
              로그인
            </Link>
          )}
          {user && (
            <>
              <ProfileButton />
              <button onClick={logout} className="cursor-pointer py-2 font-medium whitespace-nowrap">
                로그아웃
              </button>
            </>
          )}
          <Link href="/stock/new" className={mainButtonClass}>
            재고 올리기
          </Link>
        </div>
      </div>
    </header>
  );
}
