"use client";

import { useState } from "react";
import { useSession } from "@/components/Session";
import { buttonClass, mainButtonClass, PhotoInput } from "@/components/ui";
import { request } from "@/lib/client";
import { discardPhoto, seriesPhotoUrl, uploadPhoto } from "@/lib/photo";

// 도감 사진. canEdit이면(시리즈를 등록한 사람) 사진을 올리거나 바꿀 수 있다.
export default function SeriesPhoto({ series, canEdit, onSaved }) {
  const { notify } = useSession();
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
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

  if (!canEdit) {
    if (!savedUrl) return null;
    return (
      <div className="rounded-2xl bg-white p-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- 올릴 때 이미 줄인 사진이다. */}
        <img src={savedUrl} alt={`${series.name} 사진`} className="w-full rounded-lg" />
      </div>
    );
  }
  return (
    <div className="rounded-2xl bg-white p-5">
      <PhotoInput label="도감 사진" photo={photo} savedUrl={savedUrl} onPick={setPhoto} hint="이 시리즈를 등록한 사람만 바꿀 수 있어요." />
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
  );
}
