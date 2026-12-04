import "server-only";
import { getRepo } from "@/lib/db";
import { isWaitlistMode } from "@/lib/env";

/** ¿El usuario ya está en la lista de espera? (siempre false fuera del modo beta). */
export async function isOnWaitlist(userId: string | null | undefined): Promise<boolean> {
  if (!isWaitlistMode || !userId) return false;
  const repo = await getRepo();
  return Boolean(await repo.getWaitlistEntry(userId));
}
