import Image from "next/image";

export default function ImageSlot({
  alt,
  src = "/image-placeholder.svg",
  className = "",
  imageClassName = "",
  label,
  children,
}) {
  return (
    <div className={`relative overflow-hidden border border-zinc-400 bg-zinc-200 ${className}`}>
      <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className={`object-cover ${imageClassName}`} />
      {children ? <div className="absolute inset-0 z-10 flex items-center justify-center p-6">{children}</div> : null}
      {label ? (
        <p className="pointer-events-none absolute bottom-3 left-3 z-20 bg-white/80 px-2 py-1 text-xs font-semibold uppercase tracking-widest text-zinc-700">
          {label}
        </p>
      ) : null}
    </div>
  );
}
