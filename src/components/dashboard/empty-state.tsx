import { generateDemoDataAction } from "@/server/actions/demo-data";
import { GenerateDemoButton } from "@/components/dashboard/generate-demo-button";

// Shown when the signed-in user has no accounts yet. The button posts to a
// Server Action — no client-side fetch, no API route.
export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed p-12 text-center">
      <div className="space-y-1">
        <h2 className="text-lg font-medium">No data yet</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Load a set of demo accounts and transactions to explore the dashboard.
          You&apos;ll connect real accounts with Plaid later.
        </p>
      </div>
      <form action={generateDemoDataAction}>
        <GenerateDemoButton />
      </form>
    </div>
  );
}
