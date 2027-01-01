import { connection } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";

// 사용자에게 그대로 보여줘도 되는 오류
export class UserError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// DB 오류 번호를 사용자가 이해할 안내로 바꾼다.
const DB_ERRORS = {
  "42501": [403, "권한이 없어요."],
  "23503": [409, "없는 시리즈이거나 다른 곳에서 쓰고 있어요."],
  "23505": [409, "이미 있어요."],
};
const BAD_INPUT = ["23502", "23514", "22P02", "22003", "22007", "22008"];

// Supabase 결과에서 데이터만 꺼낸다. 오류가 있으면 던진다.
export function check({ data, error }) {
  if (!error) return data;
  // P0001은 DB 함수가 raise exception으로 직접 쓴 한국어 안내다.
  if (error.code === "P0001") throw new UserError(400, error.message);
  if (DB_ERRORS[error.code]) throw new UserError(...DB_ERRORS[error.code]);
  if (BAD_INPUT.includes(error.code)) throw new UserError(400, "입력한 내용을 다시 확인해 주세요.");
  throw error;
}

// Route Handler의 공통 처리: 로그인 확인과 오류 응답
export function route(handler, { login = true } = {}) {
  return async (request, context) => {
    // 빌드할 때 미리 실행하지 말고, 요청이 왔을 때 실행하라는 뜻이다.
    await connection();
    try {
      const db = await getServerSupabase();
      const { data } = await db.auth.getClaims();
      const userId = data?.claims?.sub ?? null;
      if (login && !userId) throw new UserError(401, "로그인해 주세요.");
      const params = (await context?.params) ?? {};
      return Response.json(await handler({ db, userId, params, request }));
    } catch (error) {
      if (error instanceof UserError) return Response.json({ message: error.message }, { status: error.status });
      // 자세한 오류는 서버 기록에만 남긴다. 사용자에게 보내면 DB 구조가 드러날 수 있다.
      console.error(error);
      return Response.json({ message: "잠시 뒤 다시 시도해 주세요." }, { status: 500 });
    }
  };
}

export async function readBody(request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") throw new UserError(400, "보낸 내용을 읽을 수 없어요.");
  return body;
}

// 주소에 든 번호. 숫자가 아니면 없는 것으로 본다.
export function readId(value) {
  if (!/^\d{1,15}$/.test(value)) throw new UserError(404, "찾을 수 없어요.");
  return Number(value);
}

export const readText = (value) => (typeof value === "string" && value.trim() ? value.trim() : null);

// 사진은 본인 폴더에 올린 것만 적을 수 있다.
export function readPhotoPath(value, userId) {
  const path = readText(value);
  if (path && !path.startsWith(`${userId}/`)) throw new UserError(400, "사진을 다시 골라 주세요.");
  return path;
}

// 더 쓰지 않는 사진을 지운다. 실패해도 이미 저장된 내용에는 문제가 없어서 기록만 남긴다.
export async function removePhoto(db, bucket, path) {
  if (!path) return;
  const { error } = await db.storage.from(bucket).remove([path]);
  if (error) console.error(error);
}
