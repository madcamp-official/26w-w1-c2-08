import Game from "@/components/Game";

// 땅따먹기 화면. 로그인하지 않아도 구경할 수 있다.
export default function GamePage() {
  return (
    <main className="page">
      <h1>최애 땅따먹기</h1>
      <p className="mt-1.5 text-sub">재고와 후기를 남기면 포인트를 받아요. 섬 하나를 골라 투자하고, 목표 점수를 먼저 채워 정복해 보세요.</p>
      <Game />
    </main>
  );
}
