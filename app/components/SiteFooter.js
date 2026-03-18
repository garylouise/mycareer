import Link from "next/link";
import BrandLogo from "./BrandLogo";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Assessment", href: "/assessment" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Saved", href: "/saved" },
];

const socialLinks = ["Facebook", "Instagram", "X", "LinkedIn", "YouTube"];

export default function SiteFooter() {
  return (
    <footer className="border-t border-zinc-400 bg-zinc-100">
      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="grid gap-10 md:grid-cols-3">
          <BrandLogo showTagline />

          <div>
            <p className="text-sm font-semibold">Explore</p>
            <ul className="mt-4 space-y-1 text-sm text-zinc-700">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="hover:text-zinc-900">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold">Follow</p>
            <ul className="mt-4 space-y-1 text-sm text-zinc-700">
              {socialLinks.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-zinc-300 pt-5 text-xs text-zinc-600">
          <p>© 2026 MyCareer. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
