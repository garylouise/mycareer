import Link from "next/link";
import BrandLogo from "./BrandLogo";
import AuthActions from "./AuthActions";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Career Assessment", href: "/assessment" },
  { label: "Results", href: "/results" },
  { label: "About", href: "/about" },
  { label: "Saved Careers", href: "/saved" },
];

export default function SiteHeader() {
  return (
    <header className="border-b border-zinc-300 bg-zinc-100">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-6 px-6 py-5">
        <BrandLogo />

        <nav className="hidden items-center justify-center gap-7 text-sm font-medium md:flex">
          {navItems.map((item) => (
            <Link key={item.label} href={item.href} className="hover:text-zinc-600">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center justify-end md:flex">
          <AuthActions />
        </div>
      </div>
      <div className="border-t border-zinc-200 px-6 py-3 md:hidden">
        <nav className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium">
          {navItems.map((item) => (
            <Link key={item.label} href={item.href} className="hover:text-zinc-600">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-3 flex items-center justify-center gap-2">
          <AuthActions mobile />
        </div>
      </div>
    </header>
  );
}
