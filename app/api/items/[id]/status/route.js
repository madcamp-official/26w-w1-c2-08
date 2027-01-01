import { check, readBody, readId, route, UserError } from "@/lib/route";

// PUT /api/items/번호/status : 구성품의 보유(owned)와 위시(wished) 표시를 저장하기. 둘 다 false면 표시를 지운다.
export const PUT = route(async ({ db, userId, params, request }) => {
  const item_id = readId(params.id);
  const { owned, wished } = await readBody(request);
  if (typeof owned !== "boolean" || typeof wished !== "boolean") throw new UserError(400, "보유와 위시 표시를 다시 확인해 주세요.");

  const marks = db.from("user_items");
  if (owned || wished) {
    // upsert는 줄이 없으면 새로 넣고, 있으면 바꾼다. 한 사람이 구성품 하나에 한 줄만 가진다.
    const status = owned ? "owned" : "wish";
    check(await marks.upsert({ user_id: userId, item_id, status, wished }, { onConflict: "user_id,item_id" }));
  } else {
    check(await marks.delete().eq("user_id", userId).eq("item_id", item_id));
  }
  return { id: item_id };
});
