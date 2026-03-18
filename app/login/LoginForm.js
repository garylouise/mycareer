"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabaseClient";

export default function LoginForm({ nextPath }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password.");
      return;
    }

    setIsSubmitting(true);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setError(signInError.message || "Login failed. Please try again.");
      setIsSubmitting(false);
      return;
    }

    setIsSubmitting(false);

    document.cookie = "mycareer_auth=1; path=/; max-age=86400; samesite=lax";
    router.replace(nextPath);
    router.refresh();
  };

  const handleForgotPassword = async () => {
    setError("");
    setSuccessMessage("");

    if (!email.trim()) {
      setError("Enter your email address first.");
      return;
    }

    setIsSubmitting(true);

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (resetError) {
      setError(resetError.message || "Could not send reset email.");
      setIsSubmitting(false);
      return;
    }

    setSuccessMessage("Password reset email sent. Check your inbox.");
    setIsSubmitting(false);
  };

  return (
    <section className="mx-auto max-w-lg border border-zinc-300 bg-white p-8">
      <div className="space-y-3 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Access Required</p>
        <h1 className="text-4xl font-semibold">Login to MyCareer</h1>
        <p className="text-sm text-zinc-700">Sign in to continue to your personalized AI career dashboard.</p>
      </div>

      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-1">
          <span className="text-sm font-semibold text-zinc-800">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full border border-zinc-400 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-700"
            placeholder="you@example.com"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-semibold text-zinc-800">Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full border border-zinc-400 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-700"
            placeholder="••••••••"
          />
        </label>

        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={handleForgotPassword}
            disabled={isSubmitting}
            className="text-sm font-semibold text-zinc-700 underline underline-offset-4 transition hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Forgot password?
          </button>
        </div>

        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {successMessage ? <p className="text-sm text-green-700">{successMessage}</p> : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98]"
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </button>

        <Link
          href={`/signup?next=${encodeURIComponent(nextPath)}`}
          className="block w-full border border-zinc-700 bg-white px-4 py-2 text-center text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 active:scale-[0.98]"
        >
          Sign Up
        </Link>
      </form>
    </section>
  );
}
