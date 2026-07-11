import { NextResponse } from "next/server";
import { verifyPlaidWebhook } from "@/server/plaid/webhook";
import { syncItemByPlaidId } from "@/server/services/plaid-sync-service";
import {
  findByPlaidItemId,
  updateItemStatus,
} from "@/server/repositories/plaid-repository";

interface PlaidWebhook {
  webhook_type: string;
  webhook_code: string;
  item_id: string;
}

// Plaid calls this endpoint when transactions change or an item errors. It's
// public (Plaid is unauthenticated), so authenticity rests entirely on the
// signature check. Note: Plaid can't reach localhost — this fires in a deployed
// environment (or behind a tunnel).
export async function POST(request: Request) {
  const rawBody = await request.text();
  const verified = await verifyPlaidWebhook(rawBody, request.headers.get("plaid-verification"));
  if (!verified) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const payload = JSON.parse(rawBody) as PlaidWebhook;

  if (payload.webhook_type === "TRANSACTIONS") {
    // Any transactions update means there may be new data to pull.
    await syncItemByPlaidId(payload.item_id);
  } else if (payload.webhook_type === "ITEM" && payload.webhook_code === "ERROR") {
    const item = await findByPlaidItemId(payload.item_id);
    if (item) await updateItemStatus(item.id, "ERROR");
  }

  return NextResponse.json({ received: true });
}
