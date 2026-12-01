import { and, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import type { UserRole } from "@/constants/users";
import { AppError } from "@/lib/action-result";

async function countAdmins(): Promise<number> {
  const [row] = await db.select({ total: count() }).from(profiles).where(eq(profiles.role, "admin"));
  return row?.total ?? 0;
}

/**
 * Gives or removes staff access ("customer" = no access).
 * Nobody changes their own role, and the last admin always stays an admin.
 */
export async function changeRole(profileId: string, role: UserRole, actorId: string): Promise<void> {
  if (profileId === actorId) throw new AppError("You cannot change your own role");
  const [person] = await db.select({ role: profiles.role }).from(profiles).where(eq(profiles.id, profileId));
  if (!person) throw new AppError("This person no longer exists");
  if (person.role === role) return;
  if (person.role === "admin" && (await countAdmins()) <= 1) throw new AppError("Keep at least one admin");
  await db.update(profiles).set({ role }).where(and(eq(profiles.id, profileId), eq(profiles.role, person.role)));
}
