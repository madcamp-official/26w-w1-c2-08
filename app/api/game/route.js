import { loadGame } from "@/lib/game-data";
import { route } from "@/lib/route";

// GET /api/game : 섬마다 팀별 점수와 땅, 팀 순위, 내 포인트와 정복 소식. 로그인하지 않아도 볼 수 있다.
export const GET = route(({ db, userId }) => loadGame(db, userId), { login: false });
