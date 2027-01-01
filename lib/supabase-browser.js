import { createBrowserClient } from "@supabase/ssr";

// 브라우저에서 쓰는 Supabase. 로그인과 사진 올리기에만 쓰고, 나머지는 /api 주소를 거친다.
// 로그인 정보를 쿠키에 저장해서 서버(lib/supabase-server.js)도 누가 요청했는지 알 수 있다.
export function getBrowserSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase 주소나 키가 없습니다. .env.local을 확인하세요.");
  return createBrowserClient(url, key);
}
