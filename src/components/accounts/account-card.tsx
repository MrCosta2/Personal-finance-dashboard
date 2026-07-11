import {
  Wallet,
  PiggyBank,
  CreditCard,
  TrendingUp,
  Landmark,
  Banknote,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";
import type { AccountType } from "@/generated/prisma/client";
import type { AccountView } from "@/server/services/account-service";

// Presentation metadata per account type, kept beside the component that uses it.
const TYPE_META: Record<AccountType, { label: string; icon: LucideIcon }> = {
  CHECKING: { label: "Checking", icon: Wallet },
  SAVINGS: { label: "Savings", icon: PiggyBank },
  CREDIT_CARD: { label: "Credit card", icon: CreditCard },
  INVESTMENT: { label: "Investment", icon: TrendingUp },
  LOAN: { label: "Loan", icon: Landmark },
  CASH: { label: "Cash", icon: Banknote },
  OTHER: { label: "Account", icon: Wallet },
};

export function AccountCard({ account }: { account: AccountView }) {
  const { label, icon: Icon } = TYPE_META[account.type];

  return (
    <Card>
      <CardContent className="flex items-center gap-4 pt-6">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
          <Icon className="size-5 text-muted-foreground" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{account.name}</p>
          <p className="text-sm text-muted-foreground">
            {label}
            {account.mask ? ` ·· ${account.mask}` : ""}
          </p>
        </div>
        <p
          className={cn(
            "text-right font-medium tabular-nums",
            account.currentBalance < 0 && "text-red-600",
          )}
        >
          {formatCurrency(account.currentBalance, account.currency)}
        </p>
      </CardContent>
    </Card>
  );
}
