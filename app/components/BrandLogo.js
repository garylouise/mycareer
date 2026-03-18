import Link from "next/link";

export default function BrandLogo({ href = "/", showTagline = false }) {
  return (
    <div className="space-y-3">
      <Link href={href} className="inline-flex items-center text-3xl font-semibold tracking-tight text-zinc-950">
        MyCareer
      </Link>
      {showTagline ? <p className="max-w-xs text-sm text-zinc-700">Find your ideal career path.</p> : null}
    </div>
  );
}
