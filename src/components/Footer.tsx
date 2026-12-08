
"use client";

import ParticleLogo from "@/components/ParticleLogo";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();

  const isHome = pathname === "/";

  return (
    <footer
      className={`relative w-full overflow-hidden px-5 pb-10 pt-14 text-center ${
        isHome
          ? "bg-[#141110] text-[#F7F2EA]"
          : "bg-[#F7F2EA] text-[#34231D]"
      }`}
    >
      <div className="mx-auto max-w-6xl">

        <p
          className={`mb-5 text-[10px] font-bold uppercase tracking-[0.4em] ${
            isHome ? "text-[#C8874A]" : "text-[#A47750]"
          }`}
        >
          A LITTLE HAPPINESS IN EVERY CUP
        </p>

        <div className="mx-auto w-full">
          <ParticleLogo dark={isHome} />
        </div>

        <div
          className={`mx-auto mt-7 h-px w-24 ${
            isHome ? "bg-white/20" : "bg-[#34231D]/20"
          }`}
        />

        <p
          className={`mt-6 text-[11px] tracking-wide ${
            isHome ? "text-white/45" : "text-[#9B8675]"
          }`}
        >
          © {new Date().getFullYear()} Zebra Coffee.
          {" "}
          {isHome
            ? "All rights reserved."
            : "Bütün hüquqlar qorunur."}
        </p>

      </div>
    </footer>
  );
}
