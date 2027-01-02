"use client";

import { useCallback, useSyncExternalStore } from "react";
import { useSession } from "@/components/Session";

// 지역을 골랐을 때 지도를 처음 보여줄 자리. lib/format.js의 REGIONS에 지역을 늘리면 여기에도 더한다.
export const REGION_SPOTS = {
  홍대: { lat: 37.5563, lng: 126.9236 },
  합정: { lat: 37.5495, lng: 126.9139 },
  강남: { lat: 37.4979, lng: 127.0276 },
  부산: { lat: 35.1577, lng: 129.0591 },
  대전: { lat: 36.3283, lng: 127.4272 },
};

// 내 위치. 이 창 안에서만 기억하고, 서버로 보내거나 저장하지 않는다. 새로고침하면 지워진다.
let here = null;
const listeners = new Set();
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const REASONS = { 1: "브라우저에서 위치를 허용해 주세요.", 2: "지금 위치를 찾을 수 없어요.", 3: "위치를 찾는 데 너무 오래 걸려요. 다시 눌러 주세요." };

// here: 내 위치 { lat, lng } 또는 null
// locate: 브라우저에 위치를 물어보고 돌려준다. 못 찾으면 null이고, quiet가 아니면 이유를 안내한다.
export function useLocation() {
  const { notify } = useSession();
  const current = useSyncExternalStore(subscribe, () => here, () => null);
  const locate = useCallback(
    ({ quiet = false } = {}) =>
      new Promise((resolve) => {
        const fail = (reason) => {
          if (!quiet) notify(reason);
          resolve(null);
        };
        if (!navigator.geolocation) return fail("이 브라우저에서는 위치를 쓸 수 없어요.");
        navigator.geolocation.getCurrentPosition(
          ({ coords }) => {
            here = { lat: coords.latitude, lng: coords.longitude };
            listeners.forEach((listener) => listener());
            resolve(here);
          },
          (error) => fail(REASONS[error.code] ?? REASONS[2]),
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
      }),
    [notify]
  );
  return { here: current, locate };
}
