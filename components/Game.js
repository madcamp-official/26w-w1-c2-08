"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Avatar from "@/components/Avatar";
import ConquestDialog from "@/components/ConquestDialog";
import CrownIcon from "@/components/CrownIcon";
import IslandMap, { shownTeams } from "@/components/IslandMap";
import NameDialog from "@/components/NameDialog";
import { useSession } from "@/components/Session";
import TeamFlag from "@/components/TeamFlag";
import TitleTag from "@/components/TitleTag";
import { buttonClass, Choices, mainButtonClass } from "@/components/ui";
import { request, useData } from "@/lib/client";
import { canInvest } from "@/lib/game.mjs";
import { ETC_COLOR, teamColors } from "@/lib/islands";

const AMOUNTS = [10, 20, 30, 50]; // 한 번에 투자할 수 있는 포인트
const RULES = [
  ["매장 위치를 맨 처음 찍기", 30],
  ["3일 넘게 확인 안 된 재고를 사진과 함께 올리기", 20],
  ["매장에서 본 재고를 사진과 함께 올리기", 10],
  ["공개 구매 후기 쓰기", 10],
];

// 다른 화면에 갔다 오면 Next.js가 떠날 때의 모습을 되살린다. key가 바뀌면 처음부터 새로 시작해서 이름 짓기 팝업도 다시 뜬다.
export default function Game() {
  return <GameBoard key={useRouter().bfcacheId} />;
}

function GameBoard() {
  const { user, notify } = useSession();
  const { data, error, reload } = useData("/api/game");
  const [islandId, setIslandId] = useState(1);
  const [win, setWin] = useState(null); // 방금 1등이 된 섬의 번호
  const [naming, setNaming] = useState(undefined); // 이름을 짓는 섬. undefined면 저절로 고르고, null이면 닫은 것이다.
  const [seen, setSeen] = useState([]); // 방금 본 정복 소식. 다시 읽어 올 때까지 같은 소식이 뜨지 않게 한다.
  if (!data) return <p className="mt-7 text-sub">{error ?? "불러오는 중이에요."}</p>;

  const { islands, teams, me } = data;
  const news = me?.news.find((one) => !seen.includes(one.id)); // 아직 못 본 정복 소식
  const colors = teamColors(news ? [...teams, { work_id: news.work_id }] : teams);
  const island = islands.find((one) => one.id === islandId);
  const myTeam = teams.find((team) => team.work_id === me?.work_id);

  // 내가 대장이 됐는데 아직 이름을 안 지은 섬이 있으면 팝업을 저절로 띄운다.
  const namingId = naming === undefined ? islands.find((one) => one.can_name)?.id : naming;
  const namingIsland = islands.find((one) => one.id === namingId);

  async function invest(points) {
    const wasFirst = island.teams[0]?.work_id === me.work_id;
    try {
      await request("/api/game/investments", "POST", { island: islandId, points });
      const next = await request("/api/game");
      const isFirst = next.islands.find((one) => one.id === islandId).teams[0]?.work_id === me.work_id;
      setWin(!wasFirst && isFirst ? islandId : null);
      if (!wasFirst && isFirst) setNaming(undefined);
      notify(`섬 ${islandId}에 ${points}포인트를 투자했어요.`);
    } catch (error) {
      notify(error.message);
    }
    reload();
  }

  return (
    <div className="mt-6 flex flex-col gap-5">
      {news && (
        <ConquestDialog
          key={`news-${news.id}`}
          news={news}
          color={colors[news.work_id]}
          goal={islands.find((one) => one.id === news.island).goal}
          onSeen={() => {
            setSeen([...seen, news.id]);
            reload();
          }}
        />
      )}
      {/* 정복 소식이 있으면 그것부터 보여준다. */}
      {!news && namingIsland && (
        <NameDialog
          key={`name-${namingId}`}
          island={namingIsland}
          onClose={() => setNaming(null)}
          onNamed={() => {
            setNaming(null);
            reload();
          }}
        />
      )}
      {win && myTeam && (
        <div role="status" className="flex items-center gap-4 rounded-2xl px-6 py-5 text-white" style={{ background: colors[myTeam.work_id] }}>
          <TeamFlag name={myTeam.name} color={colors[myTeam.work_id]} className="h-16 w-12" />
          <div>
            <p className="font-title text-3xl">섬 {win}에서 1등!</p>
            <p>이제 {myTeam.name} 깃발이 꽂혀요. 목표 점수를 채우면 섬을 정복해요.</p>
          </div>
        </div>
      )}
      <MyCard user={user} me={me} isCaptain={islands.some((one) => one.captain_is_me)} team={myTeam} color={colors[myTeam?.work_id]} />

      <div className="flex flex-wrap items-start gap-5">
        <section aria-label="섬 지도" className="min-w-0 flex-[999_1_min(100%,520px)] overflow-hidden rounded-2xl bg-white">
          <IslandMap
            islands={islands}
            colors={colors}
            myTeamId={me?.work_id}
            selected={islandId}
            onPick={(next) => {
              setIslandId(next);
              setWin(null);
            }}
          />
          <Legend islands={islands} colors={colors} myTeamId={me?.work_id} />
        </section>
        {/* 섬을 바꾸면 고른 포인트나 펼친 목록이 처음으로 돌아가도록 key를 준다. */}
        <IslandPanel key={islandId} island={island} colors={colors} me={me} myTeam={myTeam} onInvest={invest} onName={() => setNaming(islandId)} />
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <section className="min-w-0 flex-[999_1_min(100%,520px)] rounded-2xl bg-white p-5">
          <h2 className="mb-2 text-lg">포인트 받는 방법</h2>
          <dl className="grid gap-x-8 sm:grid-cols-2">
            {RULES.map(([name, points]) => (
              <div key={name} className="flex items-center justify-between gap-3 border-t border-mute py-2.5">
                <dt className="text-[15px]">{name}</dt>
                <dd className="font-semibold text-pink">+{points}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-mute pt-2.5 text-sm text-sub">
            하루에 100포인트까지 받아요. 같은 매장의 같은 시리즈는 하루에 한 번만 세고, 글을 지우면 포인트도 빠져요. 
            한 팀이 목표 점수를 채우면 섬을 정복해요. 이긴 팀에서 가장 많이 투자한 한 명이 정복자가 돼요. 섬은 처음으로 돌아가고, 투자한 모두가 30%를 돌려받아요.
          </p>
        </section>
        <Ranks teams={teams} colors={colors} myTeamId={me?.work_id} />
      </div>
    </div>
  );
}

// 내 팀, 캐릭터, 남은 포인트. 로그인하지 않았거나 팀이 없으면 시작하는 버튼을 보여준다.
function MyCard({ user, me, isCaptain, team, color }) {
  if (!me || !team) {
    return (
      <section aria-label="시작하기" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-5">
        <p>
          <b className="font-semibold">좋아하는 작품의 팀이 되어 섬을 차지해 보세요.</b>
          {me && <span className="block text-sm text-sub">지금까지 모은 포인트: {me.points}</span>}
        </p>
        <Link href={me ? "/profile?from=game" : "/login?next=/profile?from=game"} className={mainButtonClass}>
          {me ? "팀 고르기" : "로그인하고 시작하기"}
        </Link>
      </section>
    );
  }
  return (
    <section aria-label="내 프로필" className="flex flex-wrap items-center gap-x-6 gap-y-3.5 rounded-2xl bg-white p-5">
      <span className="flex rounded-full border-4" style={{ borderColor: color }}>
        <Avatar path={user?.photo_path} character={user?.character} className="size-[76px]" />
      </span>
      <div className="min-w-0 flex-[1_1_200px]">
        <p className="flex items-center gap-2">
          {isCaptain && <CrownIcon className="size-6" />}
          <b className="truncate text-xl font-semibold">{user?.nickname}</b>
          {isCaptain && <span className="shrink-0 rounded-lg border-2 border-ink px-2 text-sm leading-6 font-semibold">대장!</span>}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-2 font-semibold" style={{ color }}>
          <TitleTag title={user?.title} />
          {team.name} 팀
        </p>
      </div>
      <dl className="flex gap-6 sm:gap-8">
        {[
          ["남은 포인트", me.points],
          ["첫 발견", `${me.firsts}곳`],
          ["정복", `${me.conquers}번`],
        ].map(([name, value]) => (
          <div key={name}>
            <dt className="text-sm text-sub">{name}</dt>
            <dd className="font-title text-3xl">{value}</dd>
          </div>
        ))}
      </dl>
      <Link href="/profile?from=game" className={buttonClass}>
        프로필 바꾸기
      </Link>
    </section>
  );
}

// 지도에 칠한 색이 어느 팀인지
function Legend({ islands, colors, myTeamId }) {
  const parts = islands.map((island) => shownTeams(island, myTeamId));
  const shown = new Map(parts.flatMap((part) => part.shown).map((team) => [team.work_id, team.name]));
  const list = [...shown].map(([id, name]) => [colors[id], name]);
  if (parts.some((part) => part.rest.length > 0)) list.push([ETC_COLOR, "그 외"]);
  if (list.length === 0) return <p className="px-5 py-3.5 text-sm text-sub">아직 모든 섬에 주인이 없어요. 첫 번째 주인이 되어 보세요!</p>;
  return (
    <ul aria-label="땅 색" className="flex flex-wrap gap-x-[18px] gap-y-1.5 px-5 py-3.5 text-sm">
      {list.map(([color, name]) => (
        <li key={name} className="flex items-center gap-1.5">
          <svg viewBox="0 0 16 18" aria-hidden="true" className="h-[18px] w-4">
            <path d="M8 0L16 4.5V13.5L8 18L0 13.5V4.5Z" fill={color} />
          </svg>
          {name}
        </li>
      ))}
    </ul>
  );
}

// 고른 섬의 팀별 땅, 투자하기, 이름 짓기
function IslandPanel({ island, colors, me, myTeam, onInvest, onName }) {
  const [amount, setAmount] = useState(AMOUNTS[0]);
  const [busy, setBusy] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const { id, size, goal, teams } = island;
  const top = teams[0];
  const mine = teams.find((team) => team.work_id === myTeam?.work_id);
  const { shown, rest } = shownTeams(island, myTeam?.work_id);

  const bars = (showAll ? teams : shown).map((team) => ({ ...team, color: colors[team.work_id] }));
  if (myTeam && !mine) bars.push({ ...myTeam, cells: 0, points: 0, color: colors[myTeam.work_id] });
  if (!showAll && rest.length > 0) {
    const sum = (key) => rest.reduce((total, team) => total + team[key], 0);
    bars.push({ work_id: "etc", name: `그 외 ${rest.length}팀`, cells: sum("cells"), points: sum("points"), color: ETC_COLOR });
  }

  async function invest() {
    setBusy(true);
    await onInvest(amount);
    setBusy(false);
  }

  const enough = me && canInvest(me.points, amount);
  return (
    <section aria-label="고른 섬" className="min-w-0 flex-[1_1_300px] rounded-2xl bg-white p-5">
      <div className="flex items-center gap-3.5">
        <TeamFlag name={top?.name} color={colors[top?.work_id]} />
        <div className="min-w-0">
          <h2 className="wrap-anywhere">{island.name ?? `섬 ${id}`}</h2>
          <p className="text-[15px] font-semibold" style={{ color: colors[top?.work_id] ?? "#535b73" }}>
            {island.name && `섬 ${id}, `}
            {top ? `${top.name} 팀이 1등` : "아직 주인이 없어요"}
          </p>
        </div>
      </div>
      <p className="mt-3 flex flex-wrap justify-between gap-x-3 gap-y-1 text-sm text-sub">
        {island.captain && (
          <span className="flex min-w-0 items-center gap-1">
            섬 대장 <CrownIcon className="size-4" />
            <b className="truncate font-semibold text-ink">{island.captain}</b>
          </span>
        )}
        <span>
          정복 목표 <b className="font-semibold text-ink">{goal}점</b>
        </span>
      </p>
      {island.can_name && (
        <button type="button" onClick={onName} className="min-h-11 cursor-pointer text-sm font-semibold underline underline-offset-4">
          섬 이름 짓기
        </button>
      )}

      <ul className="my-4 flex flex-col gap-3">
        {/* 막대는 정복 목표까지 얼마나 왔는지이다. */}
        {bars.map((team) => (
          <li key={team.work_id} className="text-sm">
            <div className="flex justify-between gap-2">
              <span className={`min-w-0 truncate ${team.work_id === myTeam?.work_id ? "font-semibold" : ""}`}>
                {team.name}
                {team.work_id === myTeam?.work_id && " (우리 팀)"}
              </span>
              <span className="shrink-0 text-sub">
                <b className="font-semibold text-ink">{team.cells}칸</b> {team.points}점
              </span>
            </div>
            <div className="mt-1 h-2.5 overflow-hidden rounded-[3px] bg-track">
              <div className="h-full" style={{ width: `${Math.min(100, (team.points / goal) * 100)}%`, background: team.color }} />
            </div>
          </li>
        ))}
      </ul>
      {rest.length > 0 && (
        <button type="button" onClick={() => setShowAll(!showAll)} className="-mt-2 mb-2 min-h-11 cursor-pointer text-sm font-semibold underline underline-offset-4">
          {showAll ? "줄여 보기" : "모든 팀 보기"}
        </button>
      )}

      {myTeam && (
        <>
          <p className="mb-3.5 rounded-[10px] bg-bg px-3.5 py-3 text-[15px] font-semibold">{tip(top, mine, size, goal)}</p>
          <div className="mb-2 flex justify-between text-sm">
            <span className="font-semibold">투자할 포인트</span>
            <span className="text-sub">{me.points} 남음</span>
          </div>
          <Choices fill label="투자할 포인트" options={AMOUNTS.map((n) => [n, n])} selected={(n) => n === amount} onPick={setAmount} />
          <button type="button" disabled={busy || !enough} onClick={invest} className={`${mainButtonClass} mt-3 w-full`}>
            {busy ? "투자하는 중이에요" : enough ? `${amount}포인트 투자하기` : "포인트가 모자라요"}
          </button>
        </>
      )}
      <Link href="/stock/new" className={`${buttonClass} mt-2 w-full`}>
        재고 올리고 포인트 받기
      </Link>
    </section>
  );
}

// 다음에 무엇을 하면 좋은지
function tip(top, mine, size, goal) {
  if (!top) return `처음 투자하면 섬 ${size}칸이 모두 우리 땅이 돼요.`;
  if (top === mine) return `${goal - top.points}점만 더 모으면 정복해요!`;
  return `${top.points - (mine?.points ?? 0) + 1}포인트를 투자하면 1등이 돼요.`;
}

// 팀 순위. 차지한 땅과 한 사람당 점수, 두 가지로 본다.
function Ranks({ teams, colors, myTeamId }) {
  const [by, setBy] = useState("cells");
  const perPerson = (team) => Math.round(team.points / Math.max(1, team.people));
  const sorted = [...teams].sort((a, b) => (by === "cells" ? b.cells - a.cells || b.points - a.points : perPerson(b) - perPerson(a)));
  const ranks = sorted.map((team, i) => ({ ...team, rank: i + 1 })).filter((team) => team.rank <= 5 || team.work_id === myTeamId);
  return (
    <section className="min-w-0 flex-[1_1_300px] rounded-2xl bg-white p-5">
      <h2 className="mb-2.5 text-lg">팀 순위</h2>
      <Choices fill label="순위 기준" options={[["cells", "차지한 땅"], ["per", "한 사람당 점수"]]} selected={(value) => value === by} onPick={setBy} />
      {ranks.length === 0 && <p className="mt-4 text-sub">아직 팀이 없어요.</p>}
      <ol className="mt-3">
        {ranks.map((team) => (
          <li key={team.work_id} className="flex items-center gap-3 border-t border-mute py-2.5">
            <span className="w-5 font-title text-[22px]">{team.rank}</span>
            <TeamFlag name={team.name} color={colors[team.work_id]} className="h-9 w-7" />
            <span className="min-w-0 flex-1">
              <b className="block truncate text-[15px] font-semibold">
                {team.name}
                {team.work_id === myTeamId && " (우리 팀)"}
              </b>
              <span className="text-sm text-sub">{team.people}명</span>
            </span>
            <span className="font-semibold">{by === "cells" ? `${team.cells}칸` : `${perPerson(team)}점`}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
