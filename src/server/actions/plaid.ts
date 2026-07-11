"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { CountryCode, Products } from "plaid";
import { plaid } from "@/server/plaid/client";
import { encrypt, decrypt } from "@/lib/crypto";
import { getCurrentUser } from "@/server/auth";
import {
  createPlaidItem,
  findPlaidItemsByUser,
  deletePlaidItem,
} from "@/server/repositories/plaid-repository";
import { syncPlaidItem, syncAllUserItems } from "@/server/services/plaid-sync-service";

// Step 2 of the flow: create a short-lived link_token the client uses to open
// Plaid Link. Our secret credentials stay on the server.
export async function createLinkTokenAction(): Promise<string> {
  const user = await getCurrentUser();
  const { data } = await plaid.linkTokenCreate({
    user: { client_user_id: user.id },
    client_name: "Finance Dashboard",
    products: [Products.Transactions],
    country_codes: [CountryCode.Us],
    language: "en",
    // Only set when deployed (Plaid can't call localhost).
    ...(process.env.PLAID_WEBHOOK_URL
      ? { webhook: process.env.PLAID_WEBHOOK_URL }
      : {}),
  });
  return data.link_token;
}

// Step 5–7: exchange the public_token for a permanent access_token, encrypt and
// store it, then pull the item's accounts and transactions into our database.
export async function exchangePublicTokenAction(publicToken: string): Promise<void> {
  const token = z.string().min(1).parse(publicToken);
  const user = await getCurrentUser();

  const { data: exchange } = await plaid.itemPublicTokenExchange({
    public_token: token,
  });

  const { data: itemData } = await plaid.itemGet({
    access_token: exchange.access_token,
  });
  const institutionId = itemData.item.institution_id ?? null;
  let institutionName: string | null = null;
  if (institutionId) {
    try {
      const institution = await plaid.institutionsGetById({
        institution_id: institutionId,
        country_codes: [CountryCode.Us],
      });
      institutionName = institution.data.institution.name;
    } catch {
      // Institution lookup is best-effort; the connection still works without it.
    }
  }

  const item = await createPlaidItem({
    userId: user.id,
    plaidItemId: exchange.item_id,
    accessToken: encrypt(exchange.access_token),
    institutionId,
    institutionName,
  });

  await syncPlaidItem(item);

  revalidatePath("/dashboard/accounts");
  revalidatePath("/dashboard/transactions");
  revalidatePath("/dashboard");
}

// Pulls the latest accounts and transactions for all of the user's connections.
// Used for on-demand refresh (locally, where Plaid webhooks can't reach us).
export async function resyncAction(): Promise<void> {
  const user = await getCurrentUser();
  await syncAllUserItems(user.id);

  revalidatePath("/dashboard/accounts");
  revalidatePath("/dashboard/transactions");
  revalidatePath("/dashboard");
}

// Removes a connection: revokes the item at Plaid, then deletes it locally
// (cascading to its accounts and transactions). Scoped to the current user.
export async function disconnectAction(itemId: string): Promise<void> {
  const id = z.string().min(1).parse(itemId);
  const user = await getCurrentUser();

  const items = await findPlaidItemsByUser(user.id);
  const item = items.find((candidate) => candidate.id === id);
  if (!item) return;

  try {
    await plaid.itemRemove({ access_token: decrypt(item.accessToken) });
  } catch (error) {
    // If Plaid revocation fails we still remove it locally so the user isn't stuck.
    console.error("Plaid itemRemove failed", error);
  }

  await deletePlaidItem(user.id, id);

  revalidatePath("/dashboard/accounts");
  revalidatePath("/dashboard/transactions");
  revalidatePath("/dashboard");
}
