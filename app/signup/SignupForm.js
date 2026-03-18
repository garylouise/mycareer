"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabaseClient";

export default function SignupForm({ nextPath }) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!fullName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError("Please complete all fields.");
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

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    });

    if (signUpError) {
      setError(signUpError.message || "Signup failed. Please try again.");
      setIsSubmitting(false);
      return;
    }

    setIsSubmitting(false);

    if (!data.session) {
      setSuccessMessage("Account created. Please verify your email, then login.");
      router.replace(`/login?next=${encodeURIComponent(nextPath || "/")}`);
      return;
    }

    setSuccessMessage("Account created successfully.");

    document.cookie = "mycareer_auth=1; path=/; max-age=86400; samesite=lax";
    router.replace(nextPath || "/");
    router.refresh();
  };

  return (
    <section className="mx-auto max-w-lg border border-zinc-300 bg-white p-8">
      <div className="space-y-3 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Create Account</p>
        <h1 className="text-4xl font-semibold">Sign Up for MyCareer</h1>
        <p className="text-sm text-zinc-700">Create your account to start personalized AI career guidance.</p>
      </div>

      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-1">
          <span className="text-sm font-semibold text-zinc-800">Full Name</span>
          <input
            type="text"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className="w-full border border-zinc-400 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-700"
            placeholder="Your Name"
          />
        </label>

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
            placeholder="Minimum 6 characters"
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
          />
        </label>

        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {successMessage ? <p className="text-sm text-green-700">{successMessage}</p> : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98]"
        >
          {isSubmitting ? "Creating account..." : "Sign Up"}
        </button>

        <Link
          href={`/login?next=${encodeURIComponent(nextPath || "/")}`}
          className="block w-full border border-zinc-700 bg-white px-4 py-2 text-center text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 active:scale-[0.98]"
        >
          Login
        </Link>
      </form>
    </section>
  );
}
