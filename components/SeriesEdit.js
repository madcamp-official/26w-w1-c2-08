"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ItemPicture from "@/components/ItemPicture";
import { GOODS_TYPES } from "@/components/SeriesForm";
import { useSession } from "@/components/Session";
import { buttonClass, ClearableInput, Field, inputClass, mainButtonClass, panelClass } from "@/components/ui";
import { request, useData } from "@/lib/client";
import { addPieces, hasSameName, removePiece, renamePiece } from "@/lib/edit.mjs";
import { discardPhoto, uploadPhoto } from "@/lib/photo";

// 시리즈 수정. 등록한 사람만 고칠 수 있다.
export default function SeriesEdit({ id }) {
  const { user } = useSession();
  const { bfcacheId } = useRouter(); // 떠났다가 다시 들어오면 저장된 내용으로 새로 시작한다.
  const { data, error } = useData("/api/series");
  if (!data) return <p className="mt-7 text-sub">{error ?? "불러오는 중이에요."}</p>;
  const series = data.series.find((s) => String(s.id) === id);
  if (!series) return <p className="mt-7">없는 시리즈예요.</p>;
  if (!user.series_ids.includes(series.id)) return <p className="mt-7">내가 등록한 시리즈만 고칠 수 있어요.</p>;
  // 다시 들어오면 전에 받은 내용이 잠깐 먼저 나온다. 새 내용이 오면 key가 바뀌어 그 내용으로 다시 시작한다.
  return <Form key={bfcacheId + JSON.stringify(series)} series={series} />;
}

function Form({ series }) {
  const router = useRouter();
  const { notify, reloadUser } = useSession();
  const [name, setName] = useState(series.name);
  const [goodsType, setGoodsType] = useState(series.goods_type);
  const [price, setPrice] = useState(String(series.price ?? ""));
  const [currency, setCurrency] = useState(series.currency);
  // 구성품 목록. photo_path는 저장된 사진, photo는 새로 고른 사진 { file, url }이다.
  const [pieces, setPieces] = useState(series.items);
  const [adding, setAdding] = useState("");
  const [busy, setBusy] = useState(false);

  // 아직 저장할 수 없는 이유. 없으면 빈 글자다.
  let missing = "";
  if (!name.trim()) missing = "굿즈 이름을 적어 주세요.";
  else if (pieces.length === 0) missing = "구성품을 하나 이상 남겨 주세요.";
  else if (pieces.length > 100) missing = "구성품은 100개까지 적을 수 있어요.";
  else if (pieces.some((piece) => !piece.name.trim())) missing = "이름이 빈 구성품이 있어요.";
  else if (pieces.some((piece) => piece.name.length > 50)) missing = "구성품 이름은 50자까지 적을 수 있어요.";
  else if (hasSameName(pieces)) missing = "이름이 같은 구성품이 있어요.";

  const pickPhoto = (index, photo) => setPieces(pieces.map((piece, i) => (i === index ? { ...piece, photo, photo_path: null } : piece)));

  function add() {
    setPieces(addPieces(pieces, adding));
    setAdding("");
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    const uploaded = [];
    try {
      const items = [];
      for (const piece of pieces) {
        let { photo_path = null } = piece;
        if (piece.photo) {
          photo_path = await uploadPhoto("series-photos", piece.photo.file);
          uploaded.push(photo_path);
        }
        items.push({ id: piece.id, name: piece.name, photo_path });
      }
      await request(`/api/series/${series.id}`, "PUT", {
        name,
        goods_type: goodsType,
        price: price ? Number(price) : null,
        currency,
        items,
      });
      notify("시리즈를 고쳤어요.");
      reloadUser(); // 뺀 구성품의 보유 표시가 사라졌을 수 있다.
      router.push(`/series/${series.id}`);
    } catch (error) {
      await Promise.all(uploaded.map((path) => discardPhoto("series-photos", path)));
      notify(error.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className={`${panelClass} mt-7 max-w-3xl space-y-5`}>
      <p className="text-[15px] text-sub">
        {series.works.name} · 작품은 바꿀 수 없어요. 도감 사진은 시리즈 상세에서 바꿀 수 있어요.
      </p>
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <Field label="굿즈 이름">
          <ClearableInput label="굿즈 이름" value={name} onChange={setName} maxLength={80} />
        </Field>
        <Field label="종류">
          <select value={goodsType} onChange={(e) => setGoodsType(e.target.value)} className={inputClass}>
            {[...new Set([...GOODS_TYPES, series.goods_type])].map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field group label="1개 가격 (비워도 돼요)">
        <div className="flex gap-2">
          <ClearableInput
            label="1개 가격"
            inputMode="numeric"
            value={price}
            onChange={(value) => setPrice(value.replace(/\D/g, "").slice(0, 8))}
            className="w-44"
          />
          <select aria-label="가격 단위" value={currency} onChange={(e) => setCurrency(e.target.value)} className={`${inputClass} max-w-20`}>
            <option>원</option>
            <option>엔</option>
          </select>
        </div>
      </Field>

      <Field group label={`구성품 ${pieces.length}종`} hint="빼면 내 보유와 위시 표시도 함께 사라져요. 다른 사람이 표시한 구성품은 뺄 수 없어요.">
        <ul className="space-y-2 rounded-xl bg-bg p-3 sm:p-4">
          {pieces.map((piece, index) => (
            <PieceRow
              key={index}
              piece={piece}
              index={index}
              goodsType={goodsType}
              onName={(value) => setPieces(renamePiece(pieces, index, value))}
              onPhoto={(photo) => pickPhoto(index, photo)}
              onRemove={() => setPieces(removePiece(pieces, index))}
            />
          ))}
        </ul>
      </Field>

      <Field group label="구성품 더하기" hint="쉼표로 나눠 여러 개를 한 번에 적을 수 있어요.">
        <div className="flex gap-2">
          <ClearableInput
            label="더할 구성품"
            value={adding}
            onChange={setAdding}
            maxLength={3000}
            placeholder="유령, 버섯"
            className="min-w-0 flex-1"
            // Enter를 누르면 저장하지 않고 구성품을 더한다. 한글을 조합하는 중의 Enter는 넘어간다.
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
              e.preventDefault();
              add();
            }}
          />
          <button type="button" onClick={add} disabled={!adding.trim()} className={buttonClass}>
            더하기
          </button>
        </div>
      </Field>

      <div className="flex flex-wrap items-center gap-2">
        <button disabled={Boolean(missing || busy)} className={mainButtonClass}>
          {busy ? "저장하는 중" : "저장"}
        </button>
        <button type="button" onClick={() => router.push(`/series/${series.id}`)} className={buttonClass}>
          취소
        </button>
        <span aria-live="polite" className="text-sm text-sub">
          {missing}
        </span>
      </div>
    </form>
  );
}

// 구성품 한 줄: 그림, 이름, 사진 고르기, 빼기
function PieceRow({ piece, index, goodsType, onName, onPhoto, onRemove }) {
  function pick(e) {
    const file = e.target.files[0];
    e.target.value = ""; // 같은 사진을 다시 골라도 알아차리게 한다.
    if (file) onPhoto({ file, url: URL.createObjectURL(file) });
  }
  const label = piece.name || `${index + 1}번째 구성품`;
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-white p-2.5">
      <ItemPicture
        name={piece.name}
        index={index}
        goodsType={goodsType}
        photoPath={piece.photo_path}
        previewUrl={piece.photo?.url}
        className="size-12 shrink-0"
      />
      <ClearableInput label={`${index + 1}번째 구성품 이름`} value={piece.name} onChange={onName} maxLength={50} className="min-w-0 flex-[1_1_160px]" />
      <span className="flex text-sm font-medium">
        <span className="relative flex min-h-11 items-center px-2 underline underline-offset-4 focus-within:outline-2">
          {piece.photo || piece.photo_path ? "사진 바꾸기" : "사진 넣기"}
          <input type="file" accept="image/*" aria-label={`${label} 사진`} onChange={pick} className="absolute inset-0 size-full cursor-pointer opacity-0" />
        </span>
        {(piece.photo || piece.photo_path) && (
          <button type="button" onClick={() => onPhoto(null)} className="min-h-11 cursor-pointer px-2">
            사진 빼기
          </button>
        )}
        <button type="button" aria-label={`${label} 빼기`} onClick={onRemove} className="min-h-11 cursor-pointer px-2 text-danger">
          빼기
        </button>
      </span>
    </li>
  );
}
