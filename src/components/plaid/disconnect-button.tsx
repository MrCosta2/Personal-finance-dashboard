"use client";

import { useTransition } from "react";
import { disconnectAction } from "@/server/actions/plaid";
import { Button } from "@/components/ui/button";

export function DisconnectButton({ itemId }: { itemId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="ghost"
      size="sm"
      className="text-muted-foreground"
      disabled={isPending}
      onClick={() => startTransition(() => disconnectAction(itemId))}
    >
      {isPending ? "Removing…" : "Disconnect"}
    </Button>
  );
}
