import { check, readBody, readId, route, UserError } from "@/lib/route";

// PUT /api/items/번호/status : 구성품을 보유("owned")나 위시("wish")로 표시하기
export const PUT = route(async ({ db, userId, params, request }) => {
  const item_id = readId(params.id);
  const { status } = await readBody(request);
  if (!["owned", "wish"].includes(status)) throw new UserError(400, "보유나 위시 중에서 골라 주세요.");

  // upsert는 줄이 없으면 새로 넣고, 있으면 바꾼다. 한 사람이 구성품 하나에 한 줄만 가져서 보유로 바꾸면 위시는 사라진다.
  // 위시일 때는 이미 있는 줄을 건드리지 않는다. 안 그러면 보유한 굿즈가 위시로 바뀐다.
  check(
    await db
      .from("user_items")
      .upsert({ user_id: userId, item_id, status }, { onConflict: "user_id,item_id", ignoreDuplicates: status === "wish" })
  );
  return { id: item_id };
});

// DELETE /api/items/번호/status : 표시 지우기
export const DELETE = route(async ({ db, userId, params }) => {
  const item_id = readId(params.id);
  check(await db.from("user_items").delete().eq("user_id", userId).eq("item_id", item_id));
  return { id: item_id };
});
