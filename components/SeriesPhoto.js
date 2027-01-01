"use client";

import { useState } from "react";
import { ExpandIcon, FullPhoto } from "@/components/PhotoViewer";
import { useSession } from "@/components/Session";
import { buttonClass, mainButtonClass, photoBoxClass, PhotoInput } from "@/components/ui";
import { request } from "@/lib/client";
import { discardPhoto, seriesPhotoUrl, uploadPhoto } from "@/lib/photo";

// 도감 사진. canEdit이면(시리즈를 등록한 사람) 사진을 올리거나 바꿀 수 있다.
export default function SeriesPhoto({ series, canEdit, onSaved }) {
  const { notify } = useSession();
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const [viewing, setViewing] = useState(false);
  const alt = `${series.name} 사진`;
  const savedUrl = series.photo_path && seriesPhotoUrl(series.photo_path);

  async function save() {
    setBusy(true);
    let uploaded = null;
    try {
      uploaded = await uploadPhoto("series-photos", photo.file);
      await request(`/api/series/${series.id}/photo`, "PUT", { photo_path: uploaded });
      notify("도감 사진을 올렸어요.");
      setPhoto(null);
      onSaved();
    } catch (error) {
      if (uploaded) await discardPhoto("series-photos", uploaded);
      notify(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {savedUrl && (
        // 오른쪽 아래의 확장 아이콘을 눌렀을 때만 크게 보인다.
        <div className={`relative overflow-hidden rounded-2xl ${photoBoxClass}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- 올릴 때 이미 줄인 사진이다. */}
          <img src={savedUrl} alt={alt} className="w-full" />
          <button
            type="button"
            aria-label={`${alt} 크게 보기`}
            onClick={() => setViewing(true)}
            className="group/expand absolute right-1 bottom-1 flex size-11 cursor-pointer items-center justify-center"
          >
            <ExpandIcon className="size-8" />
          </button>
        </div>
      )}
      {viewing && <FullPhoto url={savedUrl} alt={alt} onClose={() => setViewing(false)} />}
      {canEdit && (
        <div className="rounded-2xl bg-white p-5">
          <PhotoInput
            label={savedUrl ? "도감 사진 바꾸기" : "도감 사진 올리기"}
            photo={photo}
            onPick={setPhoto}
            hint="이 시리즈를 등록한 사람만 바꿀 수 있어요."
          />
          {photo && (
            <div className="mt-4 flex gap-2">
              <button onClick={save} disabled={busy} className={mainButtonClass}>
                {busy ? "올리는 중" : "사진 저장"}
              </button>
              <button onClick={() => setPhoto(null)} className={buttonClass}>
                취소
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
