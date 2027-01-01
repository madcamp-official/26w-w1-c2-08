"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ItemPicture from "@/components/ItemPicture";
import { useSession } from "@/components/Session";
import { buttonClass, Choices, ClearableInput, Field, inputClass, mainButtonClass, PhotoInput } from "@/components/ui";
import { request, useData } from "@/lib/client";
import { normalize, WORK_TYPES } from "@/lib/format";
import { discardPhoto, uploadPhoto } from "@/lib/photo";
import { parsePieces } from "@/lib/pieces.mjs";

const GOODS_TYPES = ["아크릴 스탠드", "캔뱃지", "키링", "피규어", "인형", "기타"];
const EMPTY = { workName: "", types: [], name: "", goodsType: GOODS_TYPES[0], price: "", currency: "원", pieces: "" };

// 시리즈 등록 입력칸
export default function SeriesForm() {
  // Next.js는 떠난 화면의 입력 내용을 남겨 둔다. key를 바꿔서 새로 들어올 때마다 빈 칸으로 시작한다.
  return <Form key={useRouter().bfcacheId} />;
}

function Form() {
  const router = useRouter();
  const { notify, reloadUser } = useSession();
  const { data: workData, error } = useData("/api/works");
  const { data: seriesData } = useData("/api/series");
  const [values, setValues] = useState(EMPTY);
  const [photo, setPhoto] = useState(null); // 도감 사진 { file, url }
  const [piecePhotos, setPiecePhotos] = useState({}); // 구성품 사진. 예: { 곰: { file, url } }
  const [busy, setBusy] = useState(""); // 저장하는 중이면 안내 글, 아니면 빈 글자
  const change = (changed) => setValues({ ...values, ...changed });

  if (!workData || !seriesData) return <p className="mt-8">{error ?? "불러오는 중이에요."}</p>;

  // 띄어쓰기와 대소문자만 다르면 같은 이름으로 본다.
  const same = (a, b) => normalize(a) === normalize(b);
  const typed = normalize(values.workName);
  const work = workData.works.find((w) => same(w.name, values.workName)); // 이미 있는 작품
  const similar = typed && !work ? workData.works.filter((w) => normalize(w.name).includes(typed)).slice(0, 5) : [];
  const types = work ? work.types : values.types;
  const existing = work && seriesData.series.find((s) => same(s.works.name, work.name) && same(s.name, values.name)); // 이미 있는 시리즈

  // 구성품 칸에 적은 글을 이름 목록으로 바꾼다. (lib/pieces.mjs)
  const pieces = parsePieces(values.pieces);

  // 아직 등록할 수 없는 이유. 없으면 빈 글자다.
  let missing = "";
  if (!typed) missing = "작품 이름을 적어 주세요.";
  else if (types.length === 0) missing = "작품 분류를 하나 이상 골라 주세요.";
  else if (!values.name.trim()) missing = "굿즈 이름을 적어 주세요.";
  else if (existing) missing = "이미 도감에 있는 시리즈예요.";
  else if (pieces.length === 0) missing = "구성품을 적어 주세요.";
  else if (pieces.length > 100) missing = "구성품은 100개까지 적을 수 있어요.";
  else if (pieces.some((piece) => piece.length > 50)) missing = "구성품 이름은 50자까지 적을 수 있어요.";
  else if (!photo) missing = "사진을 등록해주세요.";

  async function save(e) {
    e.preventDefault();
    const uploaded = [];
    async function upload(picked) {
      if (!picked) return null;
      const path = await uploadPhoto("series-photos", picked.file);
      uploaded.push(path);
      return path;
    }
    try {
      // 사진을 먼저 올리고, 저장된 위치를 시리즈와 함께 보낸다.
      const count = pieces.filter((piece) => piecePhotos[piece]).length + (photo ? 1 : 0);
      setBusy(count > 0 ? "사진 올리는 중" : "등록하는 중");
      const photo_path = await upload(photo);
      const items = [];
      for (const piece of pieces) {
        items.push({ name: piece, photo_path: await upload(piecePhotos[piece]) });
        if (count > 0) setBusy(`사진 올리는 중 ${uploaded.length}/${count}`);
      }
      setBusy("등록하는 중");
      const { id } = await request("/api/series", "POST", {
        work_name: work?.name ?? values.workName,
        types,
        name: values.name,
        goods_type: values.goodsType,
        price: values.price ? Number(values.price) : null,
        currency: values.currency,
        photo_path,
        items,
      });
      notify("시리즈를 등록했어요.");
      reloadUser(); // 등록한 작품이 "내 작품"에 나오게 한다.
      router.push(`/series/${id}`);
    } catch (error) {
      await Promise.all(uploaded.map((path) => discardPhoto("series-photos", path)));
      notify(error.message);
      setBusy("");
    }
  }

  // 구성품 사진 고르기. picked가 null이면 사진을 빼고 기본 캐릭터로 돌아간다.
  function pickPiecePhoto(piece, picked) {
    if (piecePhotos[piece]) URL.revokeObjectURL(piecePhotos[piece].url);
    setPiecePhotos({ ...piecePhotos, [piece]: picked });
  }

  function toggleType(type) {
    change({ types: types.includes(type) ? types.filter((t) => t !== type) : [...types, type] });
  }

  return (
    <form onSubmit={save} className="mt-8 space-y-6 rounded-2xl bg-white p-5">
      <div>
        <Field label="작품 이름" hint={work ? "도감에 있는 작품이에요." : typed ? "도감에 없는 이름이라 새 작품으로 추가돼요." : "먼저 적어서 이미 있는 작품인지 찾아보세요."}>
          <ClearableInput
            label="작품 이름"
            value={values.workName}
            onChange={(workName) => change({ workName })}
            maxLength={50}
            placeholder="예: 숲속 야시장"
          />
        </Field>
        {similar.length > 0 && (
          <div className="mt-3">
            <p className="mb-2 text-sm">혹시 이 작품인가요?</p>
            <Choices options={similar.map((w) => [w.name, w.name])} selected={() => false} onPick={(workName) => change({ workName })} />
          </div>
        )}
      </div>

      {work ? (
        <p>
          <b className="text-sm">작품 분류</b> · {types.join(", ")} <span className="text-sm text-[#535B73]">(이미 정해져 있어요)</span>
        </p>
      ) : (
        <Field group label="작품 분류" hint="여러 개 고를 수 있어요.">
          <Choices options={WORK_TYPES.map((t) => [t, t])} selected={(t) => types.includes(t)} onPick={toggleType} />
        </Field>
      )}

      <Field label="굿즈 이름">
        <ClearableInput
          label="굿즈 이름"
          value={values.name}
          onChange={(name) => change({ name })}
          maxLength={80}
          placeholder="예: 랜덤 아크릴 스탠드"
        />
      </Field>
      {existing && (
        <p>
          이미 도감에 있어요.{" "}
          <Link href={`/series/${existing.id}`} className="font-bold underline underline-offset-4">
            {existing.name} 보러 가기
          </Link>
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="굿즈 종류">
          <select value={values.goodsType} onChange={(e) => change({ goodsType: e.target.value })} className={inputClass}>
            {GOODS_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </Field>
        <Field group label="1개 가격 (비워도 돼요)">
          <div className="flex gap-2">
            <input
              inputMode="numeric"
              aria-label="1개 가격"
              placeholder="예: 8000"
              value={values.price}
              onChange={(e) => change({ price: e.target.value.replace(/\D/g, "").slice(0, 8) })}
              className={inputClass}
            />
            <select
              aria-label="가격 단위"
              value={values.currency}
              onChange={(e) => change({ currency: e.target.value })}
              className={`${inputClass} max-w-20`}
            >
              <option>원</option>
              <option>엔</option>
            </select>
          </div>
        </Field>
      </div>

      <Field label="구성품" hint="쉼표나 줄바꿈으로 나눠 적으세요. 이름을 모르면 8처럼 개수만 적어도 돼요.">
        <ClearableInput
          as="textarea"
          label="구성품"
          rows={3}
          maxLength={3000}
          value={values.pieces}
          onChange={(pieces) => change({ pieces })}
          placeholder="곰, 여우, 개구리"
        />
      </Field>

      <div className="rounded-xl bg-[#e9edf5] p-4">
        <p aria-live="polite" className="font-bold">
          전 {pieces.length}종
        </p>
        <p className="mt-1 text-sm text-[#535B73]">사진은 안 넣어도 돼요. 그러면 기본 캐릭터가 나와요.</p>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {pieces.slice(0, 100).map((piece, index) => (
            <PieceCard key={index} name={piece} index={index} goodsType={values.goodsType} photo={piecePhotos[piece]} onPick={(picked) => pickPiecePhoto(piece, picked)} />
          ))}
        </ul>
      </div>

      <PhotoInput label="도감 사진" photo={photo} onPick={setPhoto} hint="시리즈 전체가 보이는 사진이에요. 직접 찍은 사진을 올려 주세요." />

      <p aria-live="polite" className="text-sm text-[#535B73]">
        {missing}
      </p>
      <div className="flex gap-2">
        <button disabled={Boolean(missing || busy)} className={mainButtonClass}>
          {busy || "등록"}
        </button>
        <button type="button" onClick={() => router.push("/")} className={buttonClass}>
          취소
        </button>
      </div>
    </form>
  );
}

// 구성품 하나의 미리보기와 사진 고르기
function PieceCard({ name, index, goodsType, photo, onPick }) {
  function pick(e) {
    const file = e.target.files[0];
    e.target.value = ""; // 같은 사진을 다시 골라도 알아차리게 한다.
    if (file) onPick({ file, url: URL.createObjectURL(file) });
  }
  return (
    <li className="flex flex-col items-center gap-1 rounded-xl bg-white p-3 text-center">
      <ItemPicture name={name} index={index} goodsType={goodsType} previewUrl={photo?.url} />
      <span className="wrap-anywhere">{name || "(빈 이름)"}</span>
      <span className="relative flex min-h-10 items-center text-sm underline underline-offset-4 focus-within:outline-2">
        {photo ? "사진 바꾸기" : "사진 넣기"}
        <input type="file" accept="image/*" aria-label={`${name} 사진`} onChange={pick} className="absolute inset-0 size-full cursor-pointer opacity-0" />
      </span>
      {photo && (
        <button type="button" onClick={() => onPick(null)} className="min-h-10 cursor-pointer text-sm text-[#535B73] underline underline-offset-4">
          사진 빼기
        </button>
      )}
    </li>
  );
}
