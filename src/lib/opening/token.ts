import "server-only";
import { randomBytes, createHash } from "crypto";
import { EDIT_TOKEN_BYTES } from "@/data/opening";

/** 방문자에게 보여줄 평문 수정 토큰. URL-safe base64. DB에는 절대 저장하지 않는다. */
export function generateEditToken(): string {
  return randomBytes(EDIT_TOKEN_BYTES).toString("base64url");
}

/** DB(edit_token_hash)에 저장하는 값. 평문 토큰에서 복원할 수 없는 단방향 해시. */
export function hashEditToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
