import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface HeaderProps {
  backHref?: string;
  backLabel?: string;
  logoPosition?: "left" | "right";
}

export function BrandLogo() {
  return (
    <Link
      href="/"
      className="inline-flex min-h-[44px] items-center gap-1 text-xl font-bold tracking-tight focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-lg px-1"
    >
      <span className="text-[#4F46E5]">Folio</span>
      <span className="text-gray-900">Chat</span>
    </Link>
  );
}

export function Header({
  backHref,
  backLabel = "목록으로",
  logoPosition = "left",
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-gray-100 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {backHref ? (
          <>
            <Link
              href={backHref}
              className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-lg px-2 text-base font-medium text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{backLabel}</span>
            </Link>
            <BrandLogo />
          </>
        ) : logoPosition === "right" ? (
          <>
            <div />
            <BrandLogo />
          </>
        ) : (
          <BrandLogo />
        )}
      </div>
    </header>
  );
}
