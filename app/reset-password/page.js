"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabaseClient";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) {
        return;
      }

      if (data.session) {
        setIsReady(true);
        return;
      }

      setError("Open this page from the password reset link in your email.");
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) {
        setIsReady(true);
        setError("");
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!password.trim() || !confirmPassword.trim()) {
      setError("Please complete both password fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    const { error: updateError } = await supabase.auth.updateUser({ password });

    if (updateError) {
      setError(updateError.message || "Unable to update password.");
      setIsSubmitting(false);
      return;
    }

    setSuccessMessage("Password updated. Redirecting to login...");
    setIsSubmitting(false);

    window.setTimeout(() => {
      router.replace("/login");
      router.refresh();
    }, 1200);
  };

  return (
    <section className="mx-auto max-w-lg border border-zinc-300 bg-white p-8">
      <div className="space-y-3 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Account Recovery</p>
        <h1 className="text-4xl font-semibold">Reset Password</h1>
        <p className="text-sm text-zinc-700">Choose a new password for your account.</p>
      </div>

      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-1">
          <span className="text-sm font-semibold text-zinc-800">New Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full border border-zinc-400 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-700"
            placeholder="Minimum 6 characters"
            disabled={!isReady || isSubmitting}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-semibold text-zinc-800">Confirm Password</span>
          <input
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="w-full border border-zinc-400 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-700"
            placeholder="Repeat password"
            disabled={!isReady || isSubmitting}
          />
        </label>

        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {successMessage ? <p className="text-sm text-green-700">{successMessage}</p> : null}

        <button
          type="submit"
          disabled={!isReady || isSubmitting}
          className="w-full border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Updating password..." : "Update Password"}
        </button>

        <Link
          href="/login"
          className="block w-full border border-zinc-700 bg-white px-4 py-2 text-center text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 active:scale-[0.98]"
        >
          Back to Login
        </Link>
      </form>
    </section>
  );
}