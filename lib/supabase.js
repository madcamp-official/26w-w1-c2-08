import { createClient } from "@supabase/supabase-js";

// 주소와 키를 코드에 직접 쓰지 않는 이유: 저장소가 공개라서 누구나 코드를 볼 수 있다.
// 함수로 감싼 이유: 값이 비어 있을 때 빌드가 아니라 요청에서 오류가 나야 원인을 찾기 쉽다.
export function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase 주소나 키가 없습니다. .env.local을 확인하세요.");
  return createClient(url, key);
}
