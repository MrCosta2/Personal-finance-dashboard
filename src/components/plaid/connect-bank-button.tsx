"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { usePlaidLink } from "react-plaid-link";
import { Button } from "@/components/ui/button";
import {
  createLinkTokenAction,
  exchangePublicTokenAction,
} from "@/server/actions/plaid";

// Drives the Plaid Link flow. Fetches a link_token on mount, opens Link on
// click, and on success hands the public_token to the server to exchange and
// sync. The access_token never touches this component.
export function ConnectBankButton() {
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    createLinkTokenAction()
      .then(setLinkToken)
      .catch(() => setLinkToken(null));
  }, []);

  const onSuccess = useCallback((publicToken: string) => {
    startTransition(async () => {
      await exchangePublicTokenAction(publicToken);
    });
  }, []);

  const { open, ready } = usePlaidLink({ token: linkToken, onSuccess });

  return (
    <Button onClick={() => open()} disabled={!ready || !linkToken || isPending}>
      {isPending ? "Importing…" : "Connect a bank"}
    </Button>
  );
}
