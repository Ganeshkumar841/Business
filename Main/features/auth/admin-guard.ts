import { notFound } from "next/navigation";
import { auth } from "./auth";

/**
 * Server-side guard for /admin pages and Server Actions.
 * Returns 404 Not Found to unauthenticated or non-ADMIN users so the admin panel
 * is completely hidden from regular shoppers.
 */
export async function requireAdminSession() {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || role !== "ADMIN") {
    notFound();
  }
  return session;
}
