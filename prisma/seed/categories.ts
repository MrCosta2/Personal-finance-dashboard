import type { PrismaClient } from "../../src/generated/prisma/client";

// System categories are shared by every user (userId = null, isSystem = true).
// Stable slug IDs make the seed idempotent: re-running upserts instead of
// duplicating. Icons are lucide-react names; colors are hex for consistent UI.
interface SeedCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  children?: Array<Omit<SeedCategory, "children">>;
}

export const SYSTEM_CATEGORIES: SeedCategory[] = [
  {
    id: "sys-income",
    name: "Income",
    icon: "Banknote",
    color: "#16a34a",
    children: [
      { id: "sys-income-salary", name: "Salary", icon: "Wallet", color: "#16a34a" },
      { id: "sys-income-freelance", name: "Freelance", icon: "Laptop", color: "#16a34a" },
      { id: "sys-income-interest", name: "Interest", icon: "TrendingUp", color: "#16a34a" },
    ],
  },
  {
    id: "sys-housing",
    name: "Housing",
    icon: "Home",
    color: "#6366f1",
    children: [
      { id: "sys-housing-rent", name: "Rent & Mortgage", icon: "Home", color: "#6366f1" },
      { id: "sys-housing-utilities", name: "Utilities", icon: "Zap", color: "#6366f1" },
      { id: "sys-housing-internet", name: "Internet & Phone", icon: "Wifi", color: "#6366f1" },
    ],
  },
  {
    id: "sys-food",
    name: "Food & Drink",
    icon: "Utensils",
    color: "#f97316",
    children: [
      { id: "sys-food-groceries", name: "Groceries", icon: "ShoppingCart", color: "#f97316" },
      { id: "sys-food-restaurants", name: "Restaurants", icon: "Utensils", color: "#f97316" },
      { id: "sys-food-coffee", name: "Coffee", icon: "Coffee", color: "#f97316" },
    ],
  },
  {
    id: "sys-transport",
    name: "Transportation",
    icon: "Car",
    color: "#0ea5e9",
    children: [
      { id: "sys-transport-gas", name: "Gas", icon: "Fuel", color: "#0ea5e9" },
      { id: "sys-transport-transit", name: "Public Transit", icon: "TrainFront", color: "#0ea5e9" },
      { id: "sys-transport-rideshare", name: "Rideshare", icon: "Car", color: "#0ea5e9" },
    ],
  },
  {
    id: "sys-shopping",
    name: "Shopping",
    icon: "ShoppingBag",
    color: "#ec4899",
    children: [
      { id: "sys-shopping-clothing", name: "Clothing", icon: "Shirt", color: "#ec4899" },
      { id: "sys-shopping-electronics", name: "Electronics", icon: "Smartphone", color: "#ec4899" },
      { id: "sys-shopping-home", name: "Home", icon: "Lamp", color: "#ec4899" },
    ],
  },
  {
    id: "sys-entertainment",
    name: "Entertainment",
    icon: "Clapperboard",
    color: "#a855f7",
    children: [
      { id: "sys-entertainment-streaming", name: "Streaming", icon: "Tv", color: "#a855f7" },
      { id: "sys-entertainment-games", name: "Games", icon: "Gamepad2", color: "#a855f7" },
      { id: "sys-entertainment-events", name: "Events", icon: "Ticket", color: "#a855f7" },
    ],
  },
  {
    id: "sys-health",
    name: "Health & Fitness",
    icon: "HeartPulse",
    color: "#ef4444",
    children: [
      { id: "sys-health-pharmacy", name: "Pharmacy", icon: "Pill", color: "#ef4444" },
      { id: "sys-health-gym", name: "Gym", icon: "Dumbbell", color: "#ef4444" },
    ],
  },
  {
    id: "sys-transfers",
    name: "Transfers",
    icon: "ArrowLeftRight",
    color: "#64748b",
    children: [
      { id: "sys-transfers-cc", name: "Credit Card Payment", icon: "CreditCard", color: "#64748b" },
      { id: "sys-transfers-savings", name: "Savings", icon: "PiggyBank", color: "#64748b" },
    ],
  },
];

/// Upserts every system category (parents first, then children) so foreign keys
/// resolve. Idempotent thanks to the stable slug IDs.
export async function seedSystemCategories(db: PrismaClient): Promise<void> {
  for (const parent of SYSTEM_CATEGORIES) {
    await db.category.upsert({
      where: { id: parent.id },
      update: { name: parent.name, icon: parent.icon, color: parent.color },
      create: {
        id: parent.id,
        name: parent.name,
        icon: parent.icon,
        color: parent.color,
        isSystem: true,
      },
    });

    for (const child of parent.children ?? []) {
      await db.category.upsert({
        where: { id: child.id },
        update: { name: child.name, icon: child.icon, color: child.color, parentId: parent.id },
        create: {
          id: child.id,
          name: child.name,
          icon: child.icon,
          color: child.color,
          isSystem: true,
          parentId: parent.id,
        },
      });
    }
  }
}
