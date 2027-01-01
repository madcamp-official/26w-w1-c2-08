import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// 로그인한 사람의 권한으로 DB에 접속한다. 그래서 schema.sql의 policy가 그대로 적용된다.
// 로그인이 필요 없는 조회는 lib/supabase.js의 getSupabase를 써도 된다.
export async function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase 주소나 키가 없습니다. .env.local을 확인하세요.");
  const store = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => list.forEach(({ name, value, options }) => store.set(name, value, options)),
    },
  });
}
