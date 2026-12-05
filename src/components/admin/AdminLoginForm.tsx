"use client";

import { ArrowRight, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "../BrandLogo";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Connection error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-botanical-mesh px-4 py-12">
      <div className="w-full max-w-md overflow-hidden rounded-[2rem] border border-[#FFF8ED]/15 bg-[#FFFFFF] shadow-2xl">
        <div className="bg-[#073F30] px-7 py-7 text-center">
          <div className="flex justify-center">
            <BrandLogo variant="light" href="/" />
          </div>
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#145B43] px-3 py-1 text-[11px] font-bold tracking-widest text-[#FFF0DF] uppercase">
            <ShieldCheck className="h-3.5 w-3.5 text-[#F47718]" />
            Protected Admin Portal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-7">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-bold text-[#073F30]"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@staminaboost.example"
              className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/40 px-4 py-3 text-sm text-[#252A27]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-bold text-[#073F30]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full rounded-xl border border-[#D6C9B4] bg-[#FFF8ED]/40 px-4 py-3 text-sm text-[#252A27]"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F47718] px-5 py-3.5 text-sm font-extrabold text-[#FFFFFF] shadow-orange-glow transition hover:bg-[#DC640C] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading ? "Signing In..." : "Sign In to Admin Panel"}
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="pt-2 text-center text-xs text-[#535C57]">
            <Link
              href="/"
              className="font-semibold text-[#073F30] underline decoration-[#F47718]"
            >
              Return to Storefront
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
