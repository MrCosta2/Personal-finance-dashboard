import { createHash } from "node:crypto";
import { importJWK, jwtVerify, decodeProtectedHeader, type JWK } from "jose";
import { plaid } from "@/server/plaid/client";

// Verifies a Plaid webhook is genuine, per Plaid's scheme:
//  1. The `plaid-verification` header is a JWT signed with ES256.
//  2. Its `kid` identifies a public key we fetch from Plaid.
//  3. The JWT's `request_body_sha256` claim must match the SHA-256 of the raw
//     body — proving the body wasn't tampered with.
// Any failure returns false; the caller rejects the request.
export async function verifyPlaidWebhook(
  rawBody: string,
  verificationHeader: string | null,
): Promise<boolean> {
  if (!verificationHeader) return false;

  let keyId: string;
  try {
    const header = decodeProtectedHeader(verificationHeader);
    if (header.alg !== "ES256" || !header.kid) return false;
    keyId = header.kid;
  } catch {
    return false;
  }

  let jwk: JWK;
  try {
    const { data } = await plaid.webhookVerificationKeyGet({ key_id: keyId });
    jwk = data.key as unknown as JWK;
  } catch {
    return false;
  }

  try {
    const key = await importJWK(jwk, "ES256");
    const { payload } = await jwtVerify(verificationHeader, key, {
      algorithms: ["ES256"],
      maxTokenAge: "5 min",
    });
    const expected = payload.request_body_sha256;
    const actual = createHash("sha256").update(rawBody).digest("hex");
    return typeof expected === "string" && expected === actual;
  } catch {
    return false;
  }
}
