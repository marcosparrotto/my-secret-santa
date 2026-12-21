import { createHmac, timingSafeEqual } from "node:crypto";
import type { EventData } from "../app/model";
export function ticket(
  key: Buffer,
  owner: string,
  event: EventData,
  id: string,
) {
  const idToken = createHmac("sha256", key)
    .update(JSON.stringify(["invite:v1", owner, event.id, event.round, id]))
    .digest("base64url");
  return idToken + "." + sign(key, idToken);
}
function sign(key: Buffer, part: string) {
  return createHmac("sha256", key)
    .update("check:v1:" + part)
    .digest("base64url");
}
export function validToken(key: Buffer, token: string) {
  if (
    typeof token !== "string" ||
    !/^[-_a-zA-Z0-9]{43}[.][-_a-zA-Z0-9]{43}$/.test(token)
  )
    return false;
  return timingSafeEqual(
    Buffer.from(token.slice(44)),
    Buffer.from(sign(key, token.slice(0, 43))),
  );
}
export function match(
  key: Buffer,
  owner: string,
  events: EventData[],
  token: string,
) {
  if (!validToken(key, token)) return;
  for (const e of events) {
    if (
      !e.active ||
      e.closed ||
      Date.parse(e.info.until + "-03:00") <= Date.now()
    )
      continue;
    const p = e.people.find((x) => ticket(key, owner, e, x.id) === token);
    if (p) return { e, p };
  }
}
