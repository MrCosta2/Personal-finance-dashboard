import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import { ResyncButton } from "@/components/plaid/resync-button";
import { DisconnectButton } from "@/components/plaid/disconnect-button";
import type { PlaidItemStatus } from "@/generated/prisma/client";

export interface Connection {
  id: string;
  name: string;
  status: PlaidItemStatus;
  accountCount: number;
  lastSyncedAt: Date | null;
}

const STATUS_META: Record<PlaidItemStatus, { label: string; className: string }> = {
  ACTIVE: { label: "Connected", className: "bg-green-500" },
  ERROR: { label: "Needs attention", className: "bg-red-500" },
  DISCONNECTED: { label: "Disconnected", className: "bg-muted-foreground" },
};

export function ConnectedInstitutions({ connections }: { connections: Connection[] }) {
  if (connections.length === 0) return null;

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Connected banks</CardTitle>
        <ResyncButton />
      </CardHeader>
      <CardContent>
        <ul className="divide-y">
          {connections.map((connection) => {
            const status = STATUS_META[connection.status];
            return (
              <li key={connection.id} className="flex items-center justify-between gap-4 py-3">
                <div className="flex items-center gap-3">
                  <span className={cn("size-2 rounded-full", status.className)} aria-hidden />
                  <div>
                    <p className="text-sm font-medium">{connection.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {status.label} · {connection.accountCount} account
                      {connection.accountCount === 1 ? "" : "s"}
                      {connection.lastSyncedAt
                        ? ` · synced ${formatDate(connection.lastSyncedAt)}`
                        : ""}
                    </p>
                  </div>
                </div>
                <DisconnectButton itemId={connection.id} />
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
