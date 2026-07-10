import { cache } from "react";
import { redirect } from "next/navigation";
import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/server/db";
import type { User } from "@/generated/prisma/client";

// Resolves the authenticated user and mirrors them into our local `users` table.
//
// This is our resource-based auth check: instead of relying only on path
// matching in the middleware (which Clerk now discourages), every server entry
// point that needs a user calls this, and it redirects when there is no session.
//
// The local User is upserted on each request — a lazy sync of Clerk -> our DB.
// A Clerk webhook is the production-grade replacement (Phase 3); until then this
// keeps foreign keys valid without extra infrastructure.
//
// `cache()` dedupes the work within a single request, so calling it from both
// the layout and a page hits the database once.
export const getCurrentUser = cache(async (): Promise<User> => {
  const { userId: clerkId } = await auth();
  if (!clerkId) redirect("/sign-in");

  const clerkUser = await currentUser();
  const email = clerkUser?.emailAddresses[0]?.emailAddress ?? `${clerkId}@unknown.local`;
  const profile = {
    email,
    firstName: clerkUser?.firstName ?? null,
    lastName: clerkUser?.lastName ?? null,
  };

  return db.user.upsert({
    where: { clerkId },
    update: profile,
    create: { clerkId, ...profile },
  });
});
