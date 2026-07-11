import { plaid } from "@/server/plaid/client";
import { decrypt } from "@/lib/crypto";
import { mapPlaidAccountType, mapPlaidCategory } from "@/server/plaid/mappers";
import { upsertPlaidAccount } from "@/server/repositories/account-repository";
import {
  upsertPlaidTransaction,
  deletePlaidTransaction,
} from "@/server/repositories/transaction-repository";
import {
  updatePlaidCursor,
  findByPlaidItemId,
  findPlaidItemsByUser,
  updateItemStatus,
} from "@/server/repositories/plaid-repository";
import type { PlaidItem } from "@/generated/prisma/client";

// Plaid amounts are positive for money leaving the account; our convention is
// the opposite (negative = expense). Balances for credit/loan accounts are
// stored negative to represent debt.
function normalizeAmount(plaidAmount: number): number {
  return -plaidAmount;
}

async function syncAccounts(item: PlaidItem): Promise<Map<string, string>> {
  const accessToken = decrypt(item.accessToken);
  const { data } = await plaid.accountsGet({ access_token: accessToken });

  const localIdByPlaidId = new Map<string, string>();
  for (const account of data.accounts) {
    const type = mapPlaidAccountType(account.type, account.subtype);
    const rawCurrent = account.balances.current ?? 0;
    const isDebt = type === "CREDIT_CARD" || type === "LOAN";

    const saved = await upsertPlaidAccount({
      userId: item.userId,
      plaidItemId: item.id,
      plaidAccountId: account.account_id,
      name: account.name,
      officialName: account.official_name ?? null,
      type,
      subtype: account.subtype ?? null,
      mask: account.mask ?? null,
      currentBalance: isDebt ? -Math.abs(rawCurrent) : rawCurrent,
      availableBalance: account.balances.available ?? null,
      currency: account.balances.iso_currency_code ?? "USD",
    });
    localIdByPlaidId.set(account.account_id, saved.id);
  }

  return localIdByPlaidId;
}

async function syncTransactions(
  item: PlaidItem,
  localAccountId: Map<string, string>,
): Promise<void> {
  const accessToken = decrypt(item.accessToken);
  let cursor = item.transactionCursor ?? undefined;
  let hasMore = true;

  // transactions/sync is paginated and incremental: it returns added/modified/
  // removed since the cursor and a next_cursor to persist.
  while (hasMore) {
    const { data } = await plaid.transactionsSync({
      access_token: accessToken,
      cursor,
    });

    for (const transaction of [...data.added, ...data.modified]) {
      const accountId = localAccountId.get(transaction.account_id);
      if (!accountId) continue;
      await upsertPlaidTransaction({
        accountId,
        plaidTransactionId: transaction.transaction_id,
        amount: normalizeAmount(transaction.amount),
        name: transaction.name,
        merchantName: transaction.merchant_name ?? null,
        date: new Date(transaction.date),
        pending: transaction.pending,
        categoryId: mapPlaidCategory(transaction.personal_finance_category?.primary),
      });
    }

    for (const removed of data.removed) {
      if (removed.transaction_id) await deletePlaidTransaction(removed.transaction_id);
    }

    cursor = data.next_cursor;
    hasMore = data.has_more;
  }

  await updatePlaidCursor(item.id, cursor ?? null);
}

/// Full sync for one item: refresh accounts, then pull transaction changes.
export async function syncPlaidItem(item: PlaidItem): Promise<void> {
  const localAccountId = await syncAccounts(item);
  await syncTransactions(item, localAccountId);
}

// Syncs one item, flipping its status to ACTIVE on success or ERROR on failure
// (e.g. the connection needs re-auth). Never throws — callers sync many items.
async function syncItemSafely(item: PlaidItem): Promise<void> {
  try {
    await syncPlaidItem(item);
    if (item.status !== "ACTIVE") await updateItemStatus(item.id, "ACTIVE");
  } catch (error) {
    console.error(`Plaid sync failed for item ${item.id}`, error);
    await updateItemStatus(item.id, "ERROR");
  }
}

export async function syncAllUserItems(userId: string): Promise<void> {
  const items = await findPlaidItemsByUser(userId);
  for (const item of items) {
    await syncItemSafely(item);
  }
}

export async function syncItemByPlaidId(plaidItemId: string): Promise<void> {
  const item = await findByPlaidItemId(plaidItemId);
  if (item) await syncItemSafely(item);
}
