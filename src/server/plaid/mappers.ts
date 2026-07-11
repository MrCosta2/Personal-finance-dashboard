import type { AccountType } from "@/generated/prisma/client";

// Maps Plaid's personal_finance_category.primary to one of our system category
// slugs. Best-effort: anything unmapped becomes null (uncategorized), which the
// user can fix inline on the transactions page.
const PFC_TO_SLUG: Record<string, string> = {
  INCOME: "sys-income-salary",
  TRANSFER_IN: "sys-transfers-savings",
  TRANSFER_OUT: "sys-transfers-savings",
  LOAN_PAYMENTS: "sys-transfers-cc",
  ENTERTAINMENT: "sys-entertainment-events",
  FOOD_AND_DRINK: "sys-food-restaurants",
  GENERAL_MERCHANDISE: "sys-shopping-clothing",
  HOME_IMPROVEMENT: "sys-shopping-home",
  MEDICAL: "sys-health-pharmacy",
  PERSONAL_CARE: "sys-health-pharmacy",
  TRANSPORTATION: "sys-transport-gas",
  RENT_AND_UTILITIES: "sys-housing-rent",
};

export function mapPlaidCategory(primary: string | null | undefined): string | null {
  if (!primary) return null;
  return PFC_TO_SLUG[primary] ?? null;
}

// Maps Plaid's account type/subtype to our AccountType enum.
export function mapPlaidAccountType(
  type: string | null | undefined,
  subtype: string | null | undefined,
): AccountType {
  switch (type) {
    case "depository":
      return subtype === "savings" ? "SAVINGS" : "CHECKING";
    case "credit":
      return "CREDIT_CARD";
    case "loan":
      return "LOAN";
    case "investment":
      return "INVESTMENT";
    default:
      return "OTHER";
  }
}
