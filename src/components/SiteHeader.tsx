"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SiteHeader() {
  const pathname = usePathname();

  // Ana səhifənin öz loqosu var.
  // Admin və kassir panellərində göstərilmir.
  if (
    pathname === "/" ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/cashier") ||
    pathname.startsWith("/api")
  ) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-[#141110] bg-[#F7F2EA]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center px-5 py-3 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="z-stripes flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#141110]">
            <span className="rounded bg-[#F7F2EA] px-1.5 text-lg font-black leading-tight">
              Z
            </span>
          </div>

          <div className="leading-none">
            <h1 className="text-xl font-black tracking-[0.14em]">
              ZEBRA
            </h1>
            <p className="mt-1 text-[10px] font-bold tracking-[0.4em] text-[#C8874A]">
              COFFEE
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
}