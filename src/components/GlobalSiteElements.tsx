"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import SiteHeader from "@/components/SiteHeader";
import GlobalLanguageSwitch from "@/components/GlobalLanguageSwitch";
import FeedbackWidget from "@/components/FeedbackWidget";
import Footer from "@/components/Footer";

export default function GlobalSiteElements({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();

  const isAdmin = pathname.startsWith("/admin");
  const isCashier = pathname.startsWith("/cashier");
  const isApi = pathname.startsWith("/api");

  if (isCashier || isApi) {
    return <>{children}</>;
  }

  if (isAdmin) {
    return (
      <>
        <GlobalLanguageSwitch />
        {children}
      </>
    );
  }

  return (
    <>
      <GlobalLanguageSwitch />
      <SiteHeader />

      {children}

      <Footer />
      <BottomNav />
      <FeedbackWidget />
    </>
  );
}