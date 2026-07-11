"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { CountryCode, Products } from "plaid";
import { plaid } from "@/server/plaid/client";
import { encrypt } from "@/lib/crypto";
import { getCurrentUser } from "@/server/auth";
import { createPlaidItem } from "@/server/repositories/plaid-repository";
import { syncPlaidItem } from "@/server/services/plaid-sync-service";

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
