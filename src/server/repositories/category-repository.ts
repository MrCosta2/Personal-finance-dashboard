import { db } from "@/server/db";

// Categories a user can pick from: the shared system set plus their own.
export function findSelectableCategories(userId: string) {
  return db.category.findMany({
    where: { OR: [{ isSystem: true }, { userId }] },
    orderBy: [{ name: "asc" }],
    select: { id: true, name: true, color: true, parentId: true },
  });
}
