import { auth, signIn, signOut } from "@/features/auth/auth";
import { BrandLogo } from "@/components/storefront/BrandLogo";

export default async function AccountPage({
  searchParams
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const session = await auth();
  const params = await searchParams;
  const redirectTo = params?.callbackUrl || "/";

  return (
    <main className="min-h-screen bg-light-surface flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <a href="/">
            <BrandLogo size={36} />
          </a>
          <a href="/" className="text-xs font-semibold text-light-primary hover:underline">
            ← Back to Store
          </a>
        </div>

        {session?.user ? (
          <div className="space-y-4">
            <h1 className="font-display text-2xl font-semibold text-light-on-surface">Your Account</h1>
            <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant text-sm space-y-1">
              <div className="font-semibold">{session.user.name ?? "Customer"}</div>
              <div className="font-mono text-xs text-light-on-surface-variant">{session.user.email}</div>
            </div>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <button
                type="submit"
                className="w-full min-h-[44px] rounded border border-light-outline-variant text-xs font-semibold text-light-error hover:bg-red-50 transition"
              >
                Sign Out
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-2xl font-semibold text-light-on-surface">Sign In</h1>
              <p className="mt-1 text-xs text-light-on-surface-variant">
                Fast checkout, order tracking, and saved addresses.
              </p>
            </div>

            <form
              action={async () => {
                "use server";
                await signIn("google", { redirectTo });
              }}
            >
              <button
                type="submit"
                className="w-full min-h-[48px] rounded border border-light-outline-variant bg-white hover:bg-light-surface-container-low text-sm font-semibold text-light-on-surface transition"
              >
                Continue with Google
              </button>
            </form>

            <div className="relative text-center text-xs text-light-on-surface-variant">
              <span className="bg-white px-2 relative z-10">or email magic link</span>
              <div className="absolute inset-x-0 top-1/2 border-t border-light-outline-variant" />
            </div>

            <form
              className="space-y-3"
              action={async (formData) => {
                "use server";
                const email = String(formData.get("email") || "").trim();
                if (email) await signIn("resend", { email, redirectTo });
              }}
            >
              <input
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                className="w-full min-h-[44px] px-3.5 rounded border border-light-outline-variant text-sm"
              />
              <button
                type="submit"
                className="w-full min-h-[48px] rounded bg-light-primary text-white text-sm font-semibold hover:bg-guntur-crimson transition"
              >
                Send Magic Link
              </button>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
