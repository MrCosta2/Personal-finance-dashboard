"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

// Submit button for the demo-data form. Lives in its own client component so it
// can read `useFormStatus()` (which only works inside a <form>) and show a
// pending state while the Server Action runs.
export function GenerateDemoButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Generating…" : "Load demo data"}
    </Button>
  );
}
