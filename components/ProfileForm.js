"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Avatar from "@/components/Avatar";
import ItemPicture from "@/components/ItemPicture";
import { useSession } from "@/components/Session";
import TeamFlag from "@/components/TeamFlag";
import TitleTag from "@/components/TitleTag";
import { ClearableInput, mainButtonClass, SearchInput } from "@/components/ui";
import { BASIC_CHARACTERS } from "@/lib/characters";
import { request, useData } from "@/lib/client";
import { normalize } from "@/lib/format";
import { earnedTitles } from "@/lib/game.mjs";
import { teamColors } from "@/lib/islands";
import { discardPhoto, uploadPhoto } from "@/lib/photo";
import { TITLES } from "@/lib/titles";

const cardClass = "cursor-pointer rounded-xl border-[3px] bg-white";
const PHOTO = "photo"; // 캐릭터 대신 내 사진을 쓴다는 표시

// 다른 화면에 갔다 오면 Next.js가 떠날 때의 모습을 되살린다. key가 바뀌면 처음부터 새로 시작한다.
export default function ProfileForm() {
  return <Loader key={useRouter().bfcacheId} />;
}

function Loader() {
  const profile = useData("/api/profile");
  const game = useData("/api/game");
  const works = useData("/api/works");
  const all = [profile, game, works];
  const error = all.find((one) => one.error)?.error;
  if (error || all.some((one) => !one.data)) return <p className="mt-7 text-sub">{error ?? "불러오는 중이에요."}</p>;
  return <Form old={profile.data} teams={game.data.teams} works={works.data.works} />;
}

function Form({ old, teams, works }) {
  const router = useRouter();
  const fromGame = useSearchParams().get("from") === "game"; // 땅따먹기에서 왔으면 저장한 뒤 돌아간다.
  const { reloadUser, notify } = useSession();
  const [nickname, setNickname] = useState(old.nickname);
  const [title, setTitle] = useState(old.title);
  const [face, setFace] = useState(old.photo_path ? PHOTO : old.basic); // PHOTO나 기본 캐릭터의 이름
  const [photo, setPhoto] = useState(null); // 새로 고른 사진 { file, url }
  const [workId, setWorkId] = useState(old.work_id);
  const [busy, setBusy] = useState(false);

  const withPhoto = face === PHOTO;
  const hasPhoto = Boolean(photo || old.photo_path);
  const character = BASIC_CHARACTERS.find((one) => one.name === face) ?? null;
  const team = works.find((work) => work.id === workId);
  const colors = teamColors(team && !teams.some((one) => one.work_id === workId) ? [...teams, { work_id: workId }] : teams);

  function pickPhoto(e) {
    const file = e.target.files[0];
    e.target.value = ""; // 같은 사진을 다시 골라도 알아차리게 한다.
    if (!file) return;
    if (photo) URL.revokeObjectURL(photo.url);
    setPhoto({ file, url: URL.createObjectURL(file) });
    setFace(PHOTO);
  }

  async function save() {
    const oldTeam = works.find((work) => work.id === old.work_id);
    if (oldTeam && oldTeam !== team && !confirm(`${team.name} 팀으로 옮길까요? 지금까지 투자한 점수는 ${oldTeam.name} 팀에 남아요.`)) return;
    setBusy(true);
    let uploaded = null;
    try {
      if (withPhoto && photo) uploaded = await uploadPhoto("profile-photos", photo.file, { square: 320 });
      const picture = withPhoto
        ? { photo_path: uploaded ?? old.photo_path }
        : character && { photo_path: null, basic: character.name };
      await request("/api/profile", "PUT", { nickname, title, work_id: workId, ...picture });
      notify("프로필을 저장했어요.");
      reloadUser();
      router.push(fromGame ? "/game" : "/collection");
    } catch (error) {
      if (uploaded) discardPhoto("profile-photos", uploaded);
      notify(error.message);
      setBusy(false);
    }
  }

  return (
    <div className="mt-6 flex flex-wrap items-start gap-5">
      <div className="flex min-w-0 flex-[999_1_min(100%,520px)] flex-col gap-5">
        <section className="rounded-2xl bg-white p-5">
          <h2 className="mb-2.5">닉네임</h2>
          <ClearableInput label="닉네임" maxLength={20} value={nickname} onChange={setNickname} />
        </section>

        <section className="rounded-2xl bg-white p-5">
          <h2>칭호</h2>
          <p className="mt-0.5 mb-3.5 text-[15px] text-sub">얻은 칭호 중에서 하나를 골라 이름과 함께 보여줄 수 있어요. 다시 누르면 빠져요.</p>
          <div className="flex flex-col gap-4">
            {Object.entries(TITLES).map(([key, group]) => (
              <TitleGroup key={key} group={group} count={old[key]} picked={title} onPick={(next) => setTitle(next === title ? null : next)} />
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-white p-5">
          <h2>내 사진과 캐릭터</h2>
          <p className="mt-0.5 mb-3.5 text-[15px] text-sub">사진을 올리거나 기본 캐릭터를 골라 주세요.</p>
          <div role="group" aria-label="사진과 캐릭터" className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-3">
            {/* 전에 올린 사진이 있으면 먼저 그 사진을 고르고, 고른 상태에서 다시 누르면 다른 사진으로 바꾼다. */}
            <div className={`${cardClass} relative flex flex-col items-center gap-1 px-2 py-3.5 focus-within:outline-2 ${withPhoto ? "border-pink" : "border-track"}`}>
              <Avatar path={old.photo_path} previewUrl={photo?.url} className="size-20" />
              <b className="font-semibold">내 사진</b>
              <span className="text-[13px] text-sub">{!hasPhoto ? "눌러서 올리기" : withPhoto ? "눌러서 바꾸기" : "올려 둔 사진"}</span>
              {hasPhoto && !withPhoto ? (
                <button type="button" aria-label="올려 둔 사진 쓰기" onClick={() => setFace(PHOTO)} className="absolute inset-0 size-full cursor-pointer" />
              ) : (
                <input type="file" accept="image/*" aria-label="내 사진 고르기" onChange={pickPhoto} className="absolute inset-0 size-full cursor-pointer opacity-0" />
              )}
            </div>
            {BASIC_CHARACTERS.map((one) => (
              <button
                key={one.name}
                type="button"
                aria-pressed={one.name === face}
                onClick={() => setFace(one.name)}
                className={`${cardClass} flex flex-col items-center gap-1 px-2 py-3.5 ${one.name === face ? "border-pink" : "border-track"}`}
              >
                <ItemPicture name={one.name} index={0} goodsType={one.goods_type} className="size-20" />
                <b className="font-semibold">{one.name}</b>
                <span className="text-[13px] text-sub">기본 캐릭터</span>
              </button>
            ))}
          </div>
          {old.photo_path && !withPhoto && <p className="mt-3 text-sm text-sub">캐릭터로 저장하면 전에 올린 사진은 지워져요.</p>}
        </section>

        <TeamSection works={works} teams={teams} colors={colors} oldId={old.work_id} workId={workId} onPick={setWorkId} />
      </div>

      <aside aria-label="미리보기" className="flex min-w-0 flex-[1_1_280px] flex-col items-center rounded-2xl bg-white p-5 text-center lg:sticky lg:top-5">
        <span className="relative mt-2 mb-4 flex rounded-full border-[7px]" style={{ borderColor: colors[workId] ?? "#d5dbe6" }}>
          <Avatar path={withPhoto ? old.photo_path : null} previewUrl={withPhoto ? photo?.url : null} character={character} className="size-44" />
          {team && <TeamFlag name={team.name} color={colors[workId]} className="absolute -right-4 -bottom-1 h-20 w-16" />}
        </span>
        <b className="max-w-full text-xl font-semibold wrap-anywhere">{nickname.trim() || "닉네임"}</b>
        <TitleTag title={title} />
        {team && (
          <p className="mt-1 font-semibold" style={{ color: colors[workId] }}>
            {team.name} 팀
          </p>
        )}
        <button type="button" disabled={busy || !nickname.trim()} onClick={save} className={`${mainButtonClass} mt-4 w-full`}>
          {busy ? "저장하는 중이에요" : "저장하기"}
        </button>
      </aside>
    </div>
  );
}

// 칭호 한 줄. 아직 못 얻은 칭호는 얼마나 남았는지 보여준다.
function TitleGroup({ group, count, picked, onPick }) {
  const earned = earnedTitles(group.steps, count);
  return (
    <div role="group" aria-label={group.name}>
      <p className="mb-2 flex justify-between text-[15px]">
        <b className="font-semibold">{group.name}</b>
        <span className="text-sub">
          지금 {count}
          {group.unit}
        </span>
      </p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,170px),1fr))] gap-2.5">
        {group.steps.map((step) => {
          const locked = !earned.includes(step);
          return (
            <button
              key={step.title}
              type="button"
              aria-pressed={step.title === picked}
              disabled={locked}
              onClick={() => onPick(step.title)}
              className={`rounded-xl border-[3px] px-3.5 py-3 text-left ${step.title === picked ? "border-pink" : locked ? "border-mute" : "border-track"} ${locked ? "bg-bg text-sub" : "cursor-pointer bg-white"}`}
            >
              <b className="block font-semibold">{step.title}</b>
              <span className="text-sm text-sub">{locked ? `${count}/${step.need}${group.unit}` : `${step.need}${group.unit} 달성`}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// 땅따먹기 팀 고르기. 도감에 있는 작품이면 무엇이든 팀이 된다.
function TeamSection({ works, teams, colors, oldId, workId, onPick }) {
  const [text, setText] = useState("");
  const teamOf = (id) => teams.find((team) => team.work_id === id);
  // 내 팀이 맨 앞이고, 그다음은 사람이 많은 팀부터다.
  const shown = works
    .filter((work) => normalize(work.name).includes(normalize(text)))
    .sort((a, b) => (b.id === oldId) - (a.id === oldId) || (teamOf(b.id)?.people ?? 0) - (teamOf(a.id)?.people ?? 0));
  return (
    <section className="rounded-2xl bg-white p-5">
      <h2>땅따먹기 팀</h2>
      <p className="mt-0.5 mb-3.5 text-[15px] text-sub">도감에 있는 작품이면 무엇이든 팀이 될 수 있어요. 언제든 바꿀 수 있지만, 투자한 점수는 원래 팀에 남아요.</p>
      <SearchInput label="작품 찾기" placeholder="작품 이름으로 찾기" value={text} onChange={setText} className="mb-3" />
      <div role="group" aria-label="팀" className="grid max-h-[330px] grid-cols-[repeat(auto-fill,minmax(min(100%,200px),1fr))] gap-3 overflow-y-auto p-0.5">
        {shown.map((work) => (
          <button
            key={work.id}
            type="button"
            aria-pressed={work.id === workId}
            onClick={() => onPick(work.id)}
            style={{ borderColor: work.id === workId ? colors[work.id] : undefined }}
            className={`${cardClass} flex items-center gap-3.5 border-track p-3.5 text-left`}
          >
            <TeamFlag name={work.name} color={colors[work.id]} />
            <span className="min-w-0">
              <b className="block font-semibold wrap-anywhere">{work.name}</b>
              <span className="text-sm text-sub">{teamOf(work.id) ? `${teamOf(work.id).people}명, 땅 ${teamOf(work.id).cells}칸` : "아직 아무도 없어요"}</span>
            </span>
          </button>
        ))}
        {shown.length === 0 && <p className="text-sub">찾는 작품이 없어요. 도감에서 시리즈를 등록하면 팀으로 고를 수 있어요.</p>}
      </div>
    </section>
  );
}
