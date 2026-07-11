import {
  findAccountsByUser,
  sumAccountBalances,
} from "@/server/repositories/account-repository";
import type { AccountType } from "@/generated/prisma/client";

export interface AccountView {
  id: string;
  name: string;
  type: AccountType;
  mask: string | null;
  currentBalance: number;
  currency: string;
}

export interface AccountsOverview {
  accounts: AccountView[];
  netWorth: number;
}

export async function getAccountsOverview(userId: string): Promise<AccountsOverview> {
  const [accounts, netWorth] = await Promise.all([
    findAccountsByUser(userId),
    sumAccountBalances(userId),
  ]);

  return {
    netWorth,
    accounts: accounts.map((account) => ({
      id: account.id,
      name: account.name,
      type: account.type,
      mask: account.mask,
      currentBalance: account.currentBalance.toNumber(),
      currency: account.currency,
    })),
  };
}
