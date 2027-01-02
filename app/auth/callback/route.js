import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";

// GET /auth/callback : 카카오나 구글에서 로그인을 마치면 돌아오는 주소.
// 함께 온 code를 로그인 쿠키로 바꾸고, 하던 화면(next)으로 보낸다.
export async function GET(request) {
  const { origin, searchParams } = new URL(request.url);
  // 다른 사이트 주소는 무시한다.
  let next = new URL("/stock", origin);
  try {
    const wanted = new URL(searchParams.get("next") ?? "/stock", origin);
    if (wanted.origin === origin) next = wanted;
  } catch {}

  const code = searchParams.get("code");
  if (code) {
    const db = await getServerSupabase();
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(next);
    console.error(error);
  }
  const login = new URL("/login", origin);
  login.searchParams.set("next", next.pathname + next.search);
  // 스스로 취소하고 돌아온 사람에게는 오류 안내를 띄우지 않는다.
  if (searchParams.get("error") !== "access_denied") login.searchParams.set("failed", "1");
  return NextResponse.redirect(login);
}
