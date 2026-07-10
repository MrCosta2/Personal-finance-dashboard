"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/server/db";
import { getCurrentUser } from "@/server/auth";
import { generateFinancialData } from "@/server/services/demo-data";

// Mock-phase bootstrap: fills the signed-in user's account with ~6 months of
// realistic demo data using the same factory the seed uses. Removed once Plaid
// provides real data (Phase 3).
export async function generateDemoDataAction() {
  const user = await getCurrentUser();
  await generateFinancialData(db, user.id);
  // Refresh the dashboard so the new data shows immediately.
  revalidatePath("/dashboard", "layout");
}
