import Link from "next/link";
import { Show } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-8 p-6 text-center">
      <div className="space-y-3">
        <h1 className="text-4xl font-semibold tracking-tight">
          Understand your money
        </h1>
        <p className="max-w-md text-muted-foreground">
          Connect your accounts, track spending, and set budgets — all in one
          dashboard.
        </p>
      </div>

      <div className="flex gap-3">
        <Show when="signed-out">
          <Button asChild>
            <Link href="/sign-up">Get started</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/sign-in">Sign in</Link>
          </Button>
        </Show>
        <Show when="signed-in">
          <Button asChild>
            <Link href="/dashboard">Go to dashboard</Link>
          </Button>
        </Show>
      </div>
    </main>
  );
}
