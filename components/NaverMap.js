"use client";

import { useEffect, useRef, useState } from "react";
import { useLocation } from "@/lib/location";

// 네이버 지도. 돈이 들지 않도록 지도를 여는 횟수를 아낀다.
// - 키가 없거나 NEXT_PUBLIC_MAP_OFF=1이면 지도와 지도 버튼이 모두 사라진다.
// - 한 브라우저에서 하루에 DAILY_LIMIT번까지만 연다. 잘못된 코드가 지도를 계속 다시 열어도 여기서 멈춘다.
// - 한 번 연 지도는 다시 만들지 않고 계속 쓴다. 주소 찾기 같은 다른 네이버 기능은 부르지 않는다.
const KEY = process.env.NEXT_PUBLIC_NAVER_MAP_KEY_ID;
export const mapEnabled = Boolean(KEY) && process.env.NEXT_PUBLIC_MAP_OFF !== "1";
const DAILY_LIMIT = 200;

// 오늘 연 횟수를 하나 늘린다. 한도를 넘었으면 false를 돌려준다.
function countOpen() {
  const day = new Date().toDateString();
  try {
    const saved = JSON.parse(localStorage.getItem("map-opens"));
    const count = saved?.day === day ? saved.count : 0;
    if (count >= DAILY_LIMIT) return false;
    localStorage.setItem("map-opens", JSON.stringify({ day, count: count + 1 }));
    return true;
  } catch {
    return false; // 셀 수 없으면 열지 않는다.
  }
}

// 지도 프로그램은 처음 필요할 때 한 번만 받는다.
let loading = null;
async function loadNaver() {
  if (!countOpen()) throw new Error("오늘은 지도를 더 열 수 없어요. 내일 다시 열 수 있어요.");
  loading ??= new Promise((resolve, reject) => {
    // 네이버는 window.naver를 채우기 전에 이 함수를 부를 때가 있어서, 한 박자 뒤에 읽는다.
    window.onNaverMapReady = () => setTimeout(() => resolve(window.naver.maps));
    const script = document.createElement("script");
    script.src = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${KEY}&callback=onNaverMapReady`;
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error("지도를 불러오지 못했어요."));
    };
    document.head.append(script);
  });
  return loading;
}

// 지도 위에 올릴 것은 글자를 textContent로 넣어서 만든다. 매장 이름에 든 기호가 HTML로 실행되지 않게 하려는 것이다.
function element(className, text) {
  const node = document.createElement("div");
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// 매장 이름과 재고 수가 적힌 표지
function shopSign({ name, count }, selected) {
  const sign = element(
    `flex -translate-x-1/2 -translate-y-full cursor-pointer flex-col items-center drop-shadow ${selected ? "text-pink" : "text-ink"}`
  );
  const label = element("flex items-center gap-1.5 rounded-lg border-2 border-white bg-current py-1 pr-1.5 pl-2.5 whitespace-nowrap");
  label.append(element("text-sm font-semibold text-white", name), element("min-w-5 rounded bg-white px-1 text-center text-sm leading-5 font-semibold text-inherit", String(count)));
  sign.append(label, element("-mt-px size-0 border-x-[7px] border-t-8 border-x-transparent border-t-current"));
  return sign;
}

const pinSign = () => element("size-6 -translate-x-1/2 -translate-y-[121%] rotate-45 rounded-full rounded-br-none border-[6px] border-pink bg-white drop-shadow");

const hereSign = () => element("size-4 -translate-1/2 rounded-full border-[3px] border-white bg-[#2f55d4] shadow-[0_0_0_14px_rgb(47_85_212/0.18)]");

// center: 가운데에 보여줄 자리. 바뀌면 지도가 그 자리로 옮겨 간다. / shops: 표지를 세울 매장 [{ id, name, count, lat, lng }] / selectedId, onSelect: 고른 매장
// pin, onPin: 매장 위치를 찍는 지도일 때, 찍은 자리와 지도를 눌렀을 때 부를 함수
export default function NaverMap({ center, shops = [], selectedId, onSelect, pin, onPin, className = "" }) {
  const box = useRef(null);
  const started = useRef(false);
  const [map, setMap] = useState(null);
  const [error, setError] = useState("");
  const { here, locate } = useLocation();

  // 지도 만들기. started가 있어서 화면을 떠났다가 돌아와도 다시 만들지 않는다.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    window.navermap_authFailure = () => setError("지도 키를 확인해 주세요.");
    loadNaver()
      .then((maps) => setMap(new maps.Map(box.current, { center: new maps.LatLng(center.lat, center.lng), zoom: 15, scaleControl: false })))
      .catch((error) => setError(error.message));
  }, [center]);

  useEffect(() => {
    if (map) map.setCenter(new window.naver.maps.LatLng(center.lat, center.lng));
  }, [map, center]);

  // 목록을 보는 동안 숨겨 두었다가 다시 보여줄 때, 바뀐 칸 크기에 지도를 맞춘다.
  useEffect(() => {
    if (!map) return;
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width > 0) map.setSize(new window.naver.maps.Size(contentRect.width, contentRect.height));
    });
    observer.observe(box.current.parentElement);
    return () => observer.disconnect();
  }, [map]);

  // 매장 표지. 매장이나 고른 매장이 바뀌면 다시 세운다. 지도를 새로 부르지는 않는다.
  useEffect(() => {
    if (!map) return;
    const { maps } = window.naver;
    const markers = shops.map((shop) => {
      const selected = shop.id === selectedId;
      const marker = new maps.Marker({
        map,
        position: new maps.LatLng(shop.lat, shop.lng),
        title: shop.name,
        zIndex: selected ? 100 : 10,
        icon: { content: shopSign(shop, selected), anchor: new maps.Point(0, 0) },
      });
      maps.Event.addListener(marker, "click", () => onSelect(shop.id));
      return marker;
    });
    return () => markers.forEach((marker) => marker.setMap(null));
  }, [map, shops, selectedId, onSelect]);

  useEffect(() => {
    if (!map || !here) return;
    const { maps } = window.naver;
    const marker = new maps.Marker({
      map,
      position: new maps.LatLng(here.lat, here.lng),
      title: "내 위치",
      clickable: false,
      zIndex: 1,
      icon: { content: hereSign(), anchor: new maps.Point(0, 0) },
    });
    return () => marker.setMap(null);
  }, [map, here]);

  useEffect(() => {
    if (!map || !pin) return;
    const { maps } = window.naver;
    const marker = new maps.Marker({
      map,
      position: new maps.LatLng(pin.lat, pin.lng),
      title: "매장 위치",
      clickable: false,
      zIndex: 50,
      icon: { content: pinSign(), anchor: new maps.Point(0, 0) },
    });
    return () => marker.setMap(null);
  }, [map, pin]);

  useEffect(() => {
    if (!map || !onPin) return;
    const { maps } = window.naver;
    const listener = maps.Event.addListener(map, "click", (e) => onPin({ lat: e.coord.lat(), lng: e.coord.lng() }));
    return () => maps.Event.removeListener(listener);
  }, [map, onPin]);

  // 고른 매장이 지도 밖에 있으면 그 자리로 옮긴다.
  const selected = shops.find((shop) => shop.id === selectedId);
  const { lat, lng } = selected ?? {};
  useEffect(() => {
    if (!map || lat === undefined) return;
    const spot = new window.naver.maps.LatLng(lat, lng);
    if (!map.getBounds().hasLatLng(spot)) map.setCenter(spot);
  }, [map, lat, lng]);

  async function goHere() {
    const spot = await locate();
    if (spot) map.setCenter(new window.naver.maps.LatLng(spot.lat, spot.lng));
  }

  const controls = [
    ["내 위치로 가기", "M12 2v4M12 18v4M2 12h4M18 12h4M18 12a6 6 0 1 1-12 0a6 6 0 1 1 12 0", goHere],
    ["크게 보기", "M12 5v14M5 12h14", () => map.setZoom(map.getZoom() + 1, true)],
    ["작게 보기", "M5 12h14", () => map.setZoom(map.getZoom() - 1, true)],
  ];
  return (
    <div className={`relative isolate overflow-hidden rounded-2xl bg-mute ${className}`}>
      <div ref={box} className="size-full" />
      {(error || !map) && (
        <p role={error ? "alert" : undefined} className="absolute inset-0 flex items-center justify-center bg-mute p-4 text-center text-sm text-sub">
          {error || "불러오는 중이에요."}
        </p>
      )}
      {map && !error && (
        <div className="absolute right-2.5 bottom-8 z-10 flex flex-col gap-1.5">
          {controls.map(([name, path, onClick]) => (
            <button
              key={name}
              type="button"
              aria-label={name}
              title={name}
              onClick={onClick}
              className="flex size-9 cursor-pointer items-center justify-center rounded-lg bg-white ring-1 ring-track transition hover:ring-ink active:scale-90"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d={path} />
              </svg>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
