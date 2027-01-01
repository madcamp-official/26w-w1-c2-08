"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useData } from "@/lib/client";
import { getBrowserSupabase } from "@/lib/supabase-browser";

const SessionContext = createContext(null);

// 로그인한 사람의 정보를 모든 화면에서 쓴다.
// user: 로그인하지 않았으면 null / ready: 로그인했는지 확인이 끝났는지
// reloadUser: 보유 표시나 내 작품이 바뀐 뒤 다시 읽기 / notify: 화면 아래에 잠깐 안내 띄우기
export const useSession = () => useContext(SessionContext);

export function SessionProvider({ children }) {
  const { data, error, reload } = useData("/api/me");
  const [message, setMessage] = useState("");
  const timer = useRef(null);

  const notify = useCallback((text) => {
    clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(""), 4000);
  }, []);

  // 로그인, 로그아웃, 가입 확인 메일을 누르고 돌아왔을 때 내 정보를 다시 읽는다.
  useEffect(() => {
    try {
      const { data } = getBrowserSupabase().auth.onAuthStateChange((event) => {
        if (event === "SIGNED_IN" || event === "SIGNED_OUT") reload();
      });
      return () => data.subscription.unsubscribe();
    } catch (error) {
      console.error(error);
    }
  }, [reload]);

  return (
    <SessionContext value={{ user: data?.user ?? null, ready: data !== null || error !== null, reloadUser: reload, notify }}>
      {children}
      <div
        role="status"
        className={
          message
            ? "fixed bottom-6 left-1/2 z-20 w-max max-w-[calc(100vw-40px)] -translate-x-1/2 rounded-xl bg-[#1b2036] px-5 py-3 text-white"
            : "sr-only"
        }
      >
        {message}
      </div>
    </SessionContext>
  );
}
