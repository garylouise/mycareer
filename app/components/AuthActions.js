"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabaseClient";

export default function AuthActions({ mobile = false }) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userLabel, setUserLabel] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const menuRef = useRef(null);

  const resolveUserLabel = (session) => {
    if (!session?.user) return "";
    const fullName =
      session.user.user_metadata?.full_name || session.user.user_metadata?.name;
    return fullName || session.user.email || "Signed in";
  };

  useEffect(() => {
    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        setIsAuthenticated(Boolean(data.session));
        setUserLabel(resolveUserLabel(data.session));
        setUserEmail(data.session?.user?.email || "");
        setIsLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(Boolean(session));
      setUserLabel(resolveUserLabel(session));
      setUserEmail(session?.user?.email || "");
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!menuRef.current) {
        return;
      }

      if (!menuRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    document.cookie = "mycareer_auth=; path=/; max-age=0; samesite=lax";
    setIsProfileOpen(false);
    router.replace("/login");
    router.refresh();
  };

  const initials =
    String(userLabel || "U")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U";

  // Quick nav links shown inside the dropdown
  const quickLinks = [
    { label: "Assessment", href: "/assessment" },
    { label: "My Results", href: "/results" },
    { label: "Saved Careers", href: "/saved" },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <span className="h-8 w-8 animate-pulse rounded-full bg-zinc-200" />
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div ref={menuRef} className={`relative ${mobile ? "w-full" : ""}`}>
        {/* ── Trigger button ── */}
        <button
          type="button"
          onClick={() => setIsProfileOpen((prev) => !prev)}
          aria-label="Open user menu"
          aria-expanded={isProfileOpen}
          className={
            mobile
              ? "flex w-full items-center gap-3 rounded-sm border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 transition hover:bg-zinc-50"
              : `flex items-center gap-2 rounded-sm border px-2.5 py-1.5 transition ${
                  isProfileOpen
                    ? "border-zinc-900 bg-zinc-900 text-white"
                    : "border-zinc-300 bg-white text-zinc-900 hover:border-zinc-400 hover:bg-zinc-50"
                }`
          }
        >
          <span
            className={`inline-flex shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              mobile
                ? "h-7 w-7 border border-zinc-300 bg-zinc-100 text-zinc-700"
                : isProfileOpen
                ? "h-7 w-7 bg-white text-zinc-900"
                : "h-7 w-7 border border-zinc-300 bg-zinc-900 text-white"
            }`}
          >
            {initials}
          </span>
          {mobile && (
            <span className="flex-1 text-left text-sm font-medium text-zinc-900">
              {userLabel}
            </span>
          )}
          {/* Chevron icon */}
          <svg
            className={`h-3.5 w-3.5 transition-transform duration-150 ${isProfileOpen ? "rotate-180" : ""} ${mobile ? "text-zinc-500" : isProfileOpen ? "text-white" : "text-zinc-500"}`}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {/* ── Dropdown panel ── */}
        {isProfileOpen ? (
          <div
            className={`absolute z-50 mt-2 border border-zinc-200 bg-white shadow-lg ${
              mobile ? "left-0 right-0" : "right-0 w-72"
            }`}
          >
            {/* Profile header */}
            <div className="border-b border-zinc-100 bg-zinc-50 px-5 py-5">
              <div className="flex items-center gap-4">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-900 text-sm font-bold text-white">
                  {initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className="truncate text-sm font-semibold text-zinc-900"
                    title={userLabel}
                  >
                    {userLabel}
                  </p>
                  {userEmail && userEmail !== userLabel ? (
                    <p
                      className="mt-0.5 truncate text-xs text-zinc-500"
                      title={userEmail}
                    >
                      {userEmail}
                    </p>
                  ) : null}
                  <span className="mt-1.5 inline-block border border-zinc-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                    Active
                  </span>
                </div>
              </div>
            </div>

            {/* Quick navigation */}
            <div className="py-1.5">
              <p className="px-5 pb-1 pt-2.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                Quick access
              </p>
              {quickLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center justify-between px-5 py-2.5 text-sm text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-900"
                >
                  <span>{link.label}</span>
                  <svg
                    className="h-3.5 w-3.5 text-zinc-400"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path
                      d="M6 4l4 4-4 4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              ))}
            </div>

            {/* Divider + sign-out */}
            <div className="border-t border-zinc-100 px-4 py-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path
                    d="M10 2h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-3M7 11l3-3-3-3M10 8H2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Sign out
              </button>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${mobile ? "w-full justify-center" : ""}`}>
      <Link
        href="/login"
        className="rounded-sm border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 transition hover:bg-zinc-50"
      >
        Login
      </Link>
      <Link
        href="/signup"
        className="rounded-sm border border-black bg-black px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800"
      >
        Sign Up
      </Link>
    </div>
  );
}
