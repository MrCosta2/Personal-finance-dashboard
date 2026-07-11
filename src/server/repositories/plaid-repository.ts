import { db } from "@/server/db";
import type { PlaidItemStatus } from "@/generated/prisma/client";

// Data access for Plaid items (a connection to one institution).

export function createPlaidItem(input: {
  userId: string;
  plaidItemId: string;
  accessToken: string; // already encrypted
  institutionId: string | null;
  institutionName: string | null;
}) {
  return db.plaidItem.create({ data: input });
}

export function findPlaidItemsByUser(userId: string) {
  return db.plaidItem.findMany({ where: { userId } });
}

// Connection summaries for the accounts page (no secrets in the selection).
export function findConnectionsByUser(userId: string) {
  return db.plaidItem.findMany({
    where: { userId },
    select: {
      id: true,
      institutionName: true,
      status: true,
      lastSyncedAt: true,
      _count: { select: { accounts: true } },
    },
    orderBy: { createdAt: "asc" },
  });
}

export function updatePlaidCursor(itemId: string, cursor: string | null) {
  return db.plaidItem.update({
    where: { id: itemId },
    data: { transactionCursor: cursor, lastSyncedAt: new Date() },
  });
}

// Looks up an item by Plaid's item id (used by the webhook, which references it).
export function findByPlaidItemId(plaidItemId: string) {
  return db.plaidItem.findUnique({ where: { plaidItemId } });
}

export function updateItemStatus(itemId: string, status: PlaidItemStatus) {
  return db.plaidItem.update({ where: { id: itemId }, data: { status } });
}

/// Deletes an item only if it belongs to the user. Cascades to its accounts and
/// their transactions (onDelete: Cascade in the schema). Returns whether a row
/// was removed.
export async function deletePlaidItem(userId: string, itemId: string): Promise<boolean> {
  const result = await db.plaidItem.deleteMany({ where: { id: itemId, userId } });
  return result.count > 0;
}
