import { db } from "@/server/db";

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

export function updatePlaidCursor(itemId: string, cursor: string | null) {
  return db.plaidItem.update({
    where: { id: itemId },
    data: { transactionCursor: cursor, lastSyncedAt: new Date() },
  });
}
