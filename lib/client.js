"use client";

import { useCallback, useEffect, useState } from "react";

// 우리 API를 부른다. 실패하면 서버가 보낸 안내를 담은 오류를 던진다.
export async function request(url, method = "GET", body) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message ?? "잠시 뒤 다시 시도해 주세요.");
  return data;
}

// 화면에 보여줄 데이터를 읽는다. data가 null이면 아직 안 받은 것이다.
// reload를 부르면 저장한 내용이 보이도록 다시 읽는다.
export function useData(url) {
  const [state, setState] = useState({ url: null, data: null, error: null });
  const [count, setCount] = useState(0);
  useEffect(() => {
    let active = true; // 화면을 떠난 뒤 늦게 온 응답은 버린다.
    request(url).then(
      (data) => active && setState({ url, data, error: null }),
      (error) => active && setState({ url, data: null, error: error.message })
    );
    return () => {
      active = false;
    };
  }, [url, count]);
  const reload = useCallback(() => setCount((n) => n + 1), []);
  const current = state.url === url ? state : { data: null, error: null };
  return { data: current.data, error: current.error, reload };
}
