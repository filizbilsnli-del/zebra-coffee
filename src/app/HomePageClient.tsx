"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Session } from "@supabase/supabase-js";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowRight,
  Check,
  Coffee,
  CakeSlice,
  GlassWater,
  Gift,
  Home,
  MapPin,
  QrCode,
  ScanLine,
  Star,
  User,
  UtensilsCrossed,
  X,
} from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";
import { supabase } from "@/lib/supabase";

/* ------------------------------------------------------------------ */
/* Köməkçi komponentlər                                                */
/* ------------------------------------------------------------------ */

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`z-reveal ${show ? "is-in" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

/** 0-dan hədəf rəqəmə qədər sayır */
function useCountUp(target: number, duration = 1400) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);

      setValue(Math.round(target * eased));

      if (p < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

/** Siçanla / barmaqla yüngül əyilən kart */
function TiltCard({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  const move = (x: number, y: number) => {
    const el = ref.current;
    if (!el) return;

    const r = el.getBoundingClientRect();
    const px = (x - r.left) / r.width - 0.5;
    const py = (y - r.top) / r.height - 0.5;

    el.style.transform = `perspective(900px) rotateY(${px * 12}deg) rotateX(${
      -py * 12
    }deg) scale(1.02)`;
  };

  const reset = () => {
    if (ref.current) {
      ref.current.style.transform = "perspective(900px)";
    }
  };

  return (
    <div
      ref={ref}
      onMouseMove={(e) => move(e.clientX, e.clientY)}
      onMouseLeave={reset}
      onTouchMove={(e) => move(e.touches[0].clientX, e.touches[0].clientY)}
      onTouchEnd={reset}
      className="transition-transform duration-200 ease-out will-change-transform"
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Səhifə                                                              */
/* ------------------------------------------------------------------ */

const CYCLE = 7; // 7 ödənişli qəhvə = 1 pulsuz qəhvə

export default function HomePage() {
  const router = useRouter();
  const { isAZ } = useLanguage();

  const [session, setSession] = useState<Session | null>(null);
  const [customerName, setCustomerName] = useState("");

  // Bonus balları
  const [points, setPoints] = useState(0);

  // Fincan kartı - coffee_stamps cədvəlindən
  const [stampCount, setStampCount] = useState(0);
  const [freeCoffeeAvailable, setFreeCoffeeAvailable] = useState(false);

  const [mounted, setMounted] = useState(false);

  const [qrOpen, setQrOpen] = useState(false);
  const [qrToken, setQrToken] = useState("");
  const [qrLoading, setQrLoading] = useState(false);
  const [qrError, setQrError] = useState("");

  const L = (az: string, en: string) => (isAZ ? az : en);

  useEffect(() => {
    setMounted(true);
  }, []);

  /* ---------------------------------------------------------------- */
    useEffect(() => {
    let active = true;

    const loadProfile = async (currentSession: Session | null) => {
      if (!active) return;

      setSession(currentSession);

      if (!currentSession) {
        setCustomerName("");
        setPoints(0);
        setStampCount(0);
        setFreeCoffeeAvailable(false);
        return;
      }

      // Profil məlumatları
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", currentSession.user.id)
        .maybeSingle();

      if (!active) return;

      setCustomerName(profile?.full_name ?? "");

      // BONUS XALLARI
      const { data: transactions, error: pointsError } = await supabase
        .from("loyalty_transactions")
        .select("points")
        .eq("user_id", currentSession.user.id);

      if (!active) return;

      if (pointsError) {
        console.error("Bonus points loading error:", pointsError);
        setPoints(0);
      } else {
        const balance = (transactions ?? []).reduce(
          (total, transaction) =>
            total + Number(transaction.points ?? 0),
          0
        );

        setPoints(Math.max(0, balance));
      }

      // FİNCAN MƏLUMATLARI
      const { data: stamps, error: stampsError } = await supabase
        .from("coffee_stamps")
        .select("stamp_count, free_coffee_available")
        .eq("user_id", currentSession.user.id)
        .maybeSingle();

      if (!active) return;

      if (stampsError) {
        console.error("Coffee stamps loading error:", stampsError);
        setStampCount(0);
        setFreeCoffeeAvailable(false);
      } else {
        console.log("Homepage coffee stamps:", stamps);

        setStampCount(
          Math.min(
            CYCLE,
            Math.max(0, Number(stamps?.stamp_count ?? 0))
          )
        );

        setFreeCoffeeAvailable(
          stamps?.free_coffee_available === true
        );
      }
    }; // loadProfile funksiyası burada bağlanır

    supabase.auth
      .getSession()
      .then(({ data }) => loadProfile(data.session));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, s) => {
      loadProfile(s);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  /* ---------------------------------------------------------------- */
  /* FİNCAN PROQRESİ                                                   */
  /* ---------------------------------------------------------------- */

  const filled = stampCount;
  const remaining = CYCLE - filled;
  const freeReady = freeCoffeeAvailable;

  const animatedPoints = useCountUp(points);

  const firstName = customerName.split(" ")[0];

  /* ---------------------------------------------------------------- */
  /* QR                                                                 */
  /* ---------------------------------------------------------------- */

  const openCustomerQR = async () => {
    if (!session) {
      router.push("/login?next=/");
      return;
    }

    setQrOpen(true);
    setQrError("");

    const saved = sessionStorage.getItem(
      `zebra-customer-qr-${session.user.id}`
    );

    if (saved) {
      setQrToken(saved);
      return;
    }

    setQrLoading(true);

    try {
      const {
        data: { session: cur },
      } = await supabase.auth.getSession();

      if (!cur) {
        router.push("/login?next=/");
        return;
      }

      const response = await fetch("/api/customer-qr", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cur.access_token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.qrToken) {
        throw new Error("QR failed");
      }

      sessionStorage.setItem(
        `zebra-customer-qr-${cur.user.id}`,
        result.qrToken
      );

      setQrToken(result.qrToken);
    } catch {
      setQrError(
        L(
          "QR kod yaradılarkən xəta baş verdi. Yenidən cəhd edin.",
          "Something went wrong while creating your QR code. Please try again."
        )
      );
    } finally {
      setQrLoading(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /* NECƏ İŞLƏYİR                                                      */
  /* ---------------------------------------------------------------- */

  const steps = [
    {
      icon: ScanLine,
      title: L("QR-ı göstər", "Show your QR"),
      text: L(
        "Kassada şəxsi QR kodunu skan etdir.",
        "Scan your personal QR at the register."
      ),
    },
    {
      icon: Star,
      title: L("Fincan topla", "Collect cups"),
      text: L(
        "Hər ödənişli qəhvə alışında kartında bir fincan dolur.",
        "Every paid coffee purchase fills one cup on your card."
      ),
    },
    {
      icon: Gift,
      title: L("Hədiyyə qazan", "Get a free coffee"),
      text: L(
        "7 ödənişli qəhvə al, növbəti qəhvən bizdən!",
        "Buy 7 paid coffees and get your next coffee free!"
      ),
    },
  ];

  /* ---------------------------------------------------------------- */
  /* MENYU KATEQORİYALARI                                              */
  /* ---------------------------------------------------------------- */

  const categories = [
    {
      icon: Coffee,
      title: L("Qəhvə", "Coffee"),
      img: "/images/cappuccino.jpg",
      grad: "linear-gradient(135deg,#3b2417,#7a4a2b)",
    },
    {
      icon: CakeSlice,
      title: L("Desertlər", "Desserts"),
      img: "/images/cheesecake.jpg",
      grad: "linear-gradient(135deg,#5a2a3a,#b5654f)",
    },
    {
      icon: GlassWater,
      title: L("Soyuq içkilər", "Cold drinks"),
      img: "/images/iced-coffee-1.jpg",
      grad: "linear-gradient(135deg,#1d3b3a,#4d8f7a)",
    },
  ];

  /* ---------------------------------------------------------------- */
  /* FİLİALLAR                                                         */
  /* ---------------------------------------------------------------- */

  const branches = [
    {
      name: "Gənclik",
      url: "https://www.google.com/maps/search/?api=1&query=Zebra+Coffee+Ganjlik+Baku",
    },
    {
      name: "28 May",
      url: "https://www.google.com/maps/search/?api=1&query=Zebra+Coffee+28+May+Baku",
    },
  ];

  return (
    <main className="zebra-home min-h-screen w-full overflow-x-hidden bg-[#F7F2EA] pb-28 text-[#141110] lg:pb-0">
      <style jsx global>{`
        html {
          scroll-behavior: smooth;
        }

        :root {
          --z-ink: #141110;
          --z-cream: #f7f2ea;
          --z-caramel: #c8874a;
        }

        /* ---------- Zebra zolaqları ---------- */
        .z-stripes {
          background: repeating-linear-gradient(
            135deg,
            var(--z-ink) 0 16px,
            var(--z-cream) 16px 32px
          );
        }

        .z-stripes-dark {
          background-image: repeating-linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.05) 0 18px,
            transparent 18px 36px
          );
        }

        .z-stripes-bar {
          animation: zStripeSlide 14s linear infinite;
          background-size: 45px 45px;
        }

        @keyframes zStripeSlide {
          to {
            background-position: 90px 0;
          }
        }

        /* ---------- Giriş animasiyaları ---------- */
        @keyframes zRise {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes zCardIn {
          from {
            opacity: 0;
            transform: translateY(-30px) scale(0.92) rotate(-2deg);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1) rotate(0);
          }
        }

        @keyframes zCupFill {
          0% {
            transform: scale(0.4);
            opacity: 0;
          }
          60% {
            transform: scale(1.25);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        @keyframes zHeroZoom {
          from {
            transform: scale(1);
          }
          to {
            transform: scale(1.1);
          }
        }

        @keyframes zShine {
          0% {
            transform: translateX(-160%) skewX(-20deg);
          }
          100% {
            transform: translateX(300%) skewX(-20deg);
          }
        }

        @keyframes zScan {
          0% {
            top: 6%;
            opacity: 0;
          }
          15% {
            opacity: 1;
          }
          85% {
            opacity: 1;
          }
          100% {
            top: 90%;
            opacity: 0;
          }
        }

        @keyframes zPop {
          from {
            opacity: 0;
            transform: scale(0.86) translateY(24px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @keyframes zFade {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes zPulse {
          0%,
          100% {
            box-shadow: 0 0 0 0 rgba(200, 135, 74, 0.6);
          }
          50% {
            box-shadow: 0 0 0 14px rgba(200, 135, 74, 0);
          }
        }

        .z-rise-1 {
          animation: zRise 0.8s ease-out 0.05s both;
        }

        .z-rise-2 {
          animation: zRise 0.8s ease-out 0.2s both;
        }

        .z-rise-3 {
          animation: zRise 0.8s ease-out 0.35s both;
        }

        .z-rise-4 {
          animation: zRise 0.8s ease-out 0.5s both;
        }

        .z-card-in {
          animation: zCardIn 0.9s cubic-bezier(.2,.9,.25,1.1) 0.1s both;
        }

        .z-hero-img {
          animation: zHeroZoom 22s ease-in-out infinite alternate;
        }

        .z-modal-bg {
          animation: zFade 0.25s ease-out both;
        }

        .z-modal {
          animation: zPop 0.4s cubic-bezier(.2,.9,.25,1.1) both;
        }

        .z-pulse {
          animation: zPulse 2.2s ease-in-out infinite;
        }

        .z-cup-in {
          animation: zCupFill 0.55s cubic-bezier(.2,.9,.25,1.2) both;
        }

        .z-shine {
          position: relative;
          overflow: hidden;
        }

        .z-shine::after {
          content: "";
          position: absolute;
          inset: 0 auto 0 0;
          width: 28%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255,255,255,0.18),
            transparent
          );
          animation: zShine 6s ease-in-out infinite;
          pointer-events: none;
        }

        .z-scanline {
          position: absolute;
          left: 6%;
          right: 6%;
          height: 3px;
          border-radius: 9999px;
          background: linear-gradient(
            90deg,
            transparent,
            var(--z-caramel),
            transparent
          );
          box-shadow: 0 0 14px 2px rgba(200, 135, 74, 0.7);
          animation: zScan 2.6s ease-in-out infinite;
        }

        /* ---------- Scroll reveal ---------- */
        .z-reveal {
          opacity: 0;
          transform: translateY(36px);
          transition:
            opacity 0.7s ease-out,
            transform 0.7s cubic-bezier(.2,.8,.2,1);
        }

        .z-reveal.is-in {
          opacity: 1;
          transform: translateY(0);
        }

        /* ---------- Reduced motion ---------- */
        @media (prefers-reduced-motion: reduce) {
          .z-hero-img,
          .z-shine::after,
          .z-scanline,
          .z-stripes-bar,
          .z-pulse {
            animation: none !important;
          }

          .z-reveal {
            transform: none;
            transition-duration: 0.3s;
          }
        }
      `}</style>

      {/* ============================ HEADER ============================ */}

      <header className="sticky top-0 z-40 w-full border-b-2 border-[#141110] bg-[#F7F2EA]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 lg:px-8">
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

      {/* ============================= HERO ============================= */}

      <section className="relative overflow-hidden bg-[#141110]">
        <img
          src="/images/zebra-hero.png"
          alt="Zebra Coffee"
          className="z-hero-img absolute inset-0 h-full w-full object-cover opacity-70"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#141110]/90 via-[#141110]/60 to-[#141110]/30" />

        <div className="z-stripes-dark pointer-events-none absolute inset-0" />

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-5 py-10 lg:min-h-[600px] lg:grid-cols-[1fr_400px] lg:px-8 lg:py-16">
          {/* ---------- BONUS KARTI ---------- */}

          <div className="z-card-in order-first mx-auto w-full max-w-[400px] lg:order-last">
            <TiltCard>
              <div className="z-shine relative overflow-hidden rounded-[28px] border-2 border-white/15 bg-[#1f1a17] p-6 text-white shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
                <div className="z-stripes z-stripes-bar absolute inset-y-0 left-0 w-3" />

                <div className="flex items-center justify-between pl-3">
                  <span className="text-[11px] font-extrabold tracking-[0.25em] text-[#C8874A]">
                    ZEBRA BONUS
                  </span>

                  <Gift size={18} className="text-[#C8874A]" />
                </div>

                {session ? (
                  <>
                    <div className="mt-5 flex items-end justify-between gap-3 pl-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm text-white/60">
                          {firstName
                            ? L(`Salam, ${firstName}`, `Hi, ${firstName}`)
                            : L("Xoş gəldin", "Welcome")}
                        </p>

                        <p className="mt-1 text-5xl font-black leading-none">
                          {animatedPoints}

                          <span className="ml-2 text-base font-bold text-white/50">
                            {L("bal", "pts")}
                          </span>
                        </p>
                      </div>


                    </div>

                    {/* FİNCAN PROQRESİ */}

                    <div className="mt-6 pl-3">
                      <div className="grid grid-cols-7 gap-1.5">
                        {Array.from({ length: CYCLE }).map((_, i) => {
                          const isFull = i < filled;

                          return (
                            <div
                              key={i}
                              style={
                                isFull && mounted
                                  ? {
                                      animationDelay: `${0.5 + i * 0.12}s`,
                                    }
                                  : undefined
                              }
                              className={`flex aspect-square items-center justify-center rounded-lg border ${
                                isFull
                                  ? "z-cup-in border-[#C8874A] bg-[#C8874A] text-white"
                                  : "border-dashed border-white/25 text-white/25"
                              } ${
                                i === CYCLE - 1 && !isFull
                                  ? "border-[#C8874A]/60"
                                  : ""
                              }`}
                            >
                              {i === CYCLE - 1 && !isFull ? (
                                <Gift
                                  size={14}
                                  className="text-[#C8874A]"
                                />
                              ) : (
                                <Coffee size={14} />
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <p className="mt-3 text-sm font-bold">
                        {freeReady
                          ? L(
                              "🎉 Pulsuz qəhvən hazırdır!",
                              "🎉 Your free coffee is ready!"
                            )
                          : L(
                              `Pulsuz qəhvəyə ${remaining} fincan qalıb`,
                              `${remaining} cups to your free coffee`
                            )}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={openCustomerQR}
                      className={`mt-6 flex w-full cursor-pointer items-center justify-between rounded-xl bg-white px-4 py-3.5 text-sm font-extrabold text-[#141110] transition hover:bg-[#C8874A] hover:text-white ${
                        freeReady ? "z-pulse" : ""
                      }`}
                    >
                      {L("QR kodumu aç", "Open my QR code")}
                      <ArrowRight size={18} />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="mt-5 flex items-center gap-4 pl-3">
                      <div className="relative flex h-[84px] w-[84px] shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-2.5">
                        <QrCode
                          size={62}
                          strokeWidth={1.6}
                          className="text-[#141110]"
                        />

                        <span className="z-scanline" />
                      </div>

                      <div>
                        <h3 className="text-xl font-black leading-tight">
                          {L("Zebra Bonus Kartı", "Zebra Loyalty Card")}
                        </h3>

                        <p className="mt-1.5 text-xs leading-5 text-white/60">
                          {L(
                            "7 ödənişli qəhvədən sonra növbəti qəhvə bizdən.",
                            "Your next coffee is free after 7 paid coffees."
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 grid grid-cols-7 gap-1.5 pl-3 opacity-60">
                      {Array.from({ length: CYCLE }).map((_, i) => (
                        <div
                          key={i}
                          className="flex aspect-square items-center justify-center rounded-lg border border-dashed border-white/25 text-white/30"
                        >
                          <Coffee size={14} />
                        </div>
                      ))}
                    </div>

                    <Link
                      href="/login?next=/"
                      className="z-pulse mt-6 flex w-full items-center justify-between rounded-xl bg-[#C8874A] px-4 py-3.5 text-sm font-extrabold text-white transition hover:bg-white hover:text-[#141110]"
                    >
                      {L("Daxil ol və başla", "Log in to start")}
                      <ArrowRight size={18} />
                    </Link>
                  </>
                )}
              </div>
            </TiltCard>
          </div>

          {/* ---------- HERO MƏTNİ ---------- */}

          <div className="max-w-2xl text-white">
            <h2 className="z-rise-2 text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              {L("Hər fincan", "Every cup")}

              <span className="block text-[#C8874A]">
                {L("sənə qayıdır.", "pays you back.")}
              </span>
            </h2>

            <p className="z-rise-3 mt-6 max-w-lg text-base leading-8 text-white/75">
              {L(
                "Qəhvəni al, QR-ı göstər, fincanları topla. 7 ödənişli qəhvədən sonra növbəti qəhvə Zebra Coffee-dən hədiyyədir.",
                "Buy your coffee, show your QR, and collect the cups. After 7 paid coffees, your next coffee is free from Zebra Coffee."
              )}
            </p>

            <div className="z-rise-4 mt-8 flex flex-wrap gap-3">
              <Link
                href="/menu"
                className="group inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-black text-[#141110] transition hover:-translate-y-1 hover:bg-[#C8874A] hover:text-white"
              >
                {L("Menyunu kəşf et", "Explore menu")}

                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </div>

        <div className="z-stripes z-stripes-bar h-4 w-full" />
      </section>

      {/* ========================= NECƏ İŞLƏYİR ========================= */}

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <Reveal className="mb-12">
          <p className="mb-2 text-xs font-extrabold tracking-[0.3em] text-[#C8874A]">
            {L("NECƏ İŞLƏYİR", "HOW IT WORKS")}
          </p>

          <h2 className="max-w-xl text-4xl font-black leading-tight sm:text-5xl">
            {L(
              "3 addım. Sonra qəhvən pulsuz.",
              "3 steps. Then it's free."
            )}
          </h2>
        </Reveal>

        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((s, i) => {
            const Icon = s.icon;

            return (
              <Reveal key={i} delay={i * 140}>
                <div className="group relative h-full overflow-hidden rounded-3xl border-2 border-[#141110] bg-white p-7 transition duration-500 hover:-translate-y-2 hover:bg-[#141110] hover:text-white hover:shadow-[8px_8px_0_#C8874A]">
                  <span className="absolute -right-2 -top-4 text-8xl font-black text-[#141110]/5 transition group-hover:text-white/10">
                    {i + 1}
                  </span>

                  <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[#141110] text-white transition duration-500 group-hover:rotate-[-8deg] group-hover:bg-[#C8874A]">
                    <Icon size={26} />
                  </div>

                  <h3 className="relative mt-6 text-xl font-extrabold">
                    {s.title}
                  </h3>

                  <p className="relative mt-2 text-sm leading-6 opacity-70">
                    {s.text}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ============================= MENYU ============================= */}

      <section className="bg-[#141110] py-20 text-white">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-extrabold tracking-[0.3em] text-[#C8874A]">
                {L("MENYU", "MENU")}
              </p>

              <h2 className="text-4xl font-black sm:text-5xl">
                {L("Bu gün nə içirik?", "What are we having today?")}
              </h2>
            </div>

            <Link
              href="/menu"
              className="group inline-flex items-center gap-2 text-sm font-bold text-[#C8874A]"
            >
              {L("Hamısına bax", "See all")}

              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-2"
              />
            </Link>
          </Reveal>

          <div className="grid gap-5 md:grid-cols-3">
            {categories.map((c, i) => {
              const Icon = c.icon;

              return (
                <Reveal key={i} delay={i * 140}>
                  <Link
                    href="/menu"
                    className="group relative flex h-72 flex-col justify-end overflow-hidden rounded-3xl border-2 border-white/10 p-6 transition duration-500 hover:-translate-y-2 hover:border-[#C8874A]"
                    style={{
                      backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.75), transparent 60%), url("${c.img}"), ${c.grad}`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  >
                    <Icon
                      size={90}
                      className="absolute right-4 top-4 text-white/10 transition duration-700 group-hover:rotate-12 group-hover:scale-110"
                    />

                    <div className="flex items-center justify-between">
                      <h3 className="text-2xl font-black">{c.title}</h3>

                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#141110] transition group-hover:bg-[#C8874A] group-hover:text-white">
                        <ArrowRight size={18} />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <div className="z-stripes z-stripes-bar h-4 w-full" />

      {/* =========================== FİLİALLAR =========================== */}

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <Reveal className="mb-10">
          <p className="mb-2 text-xs font-extrabold tracking-[0.3em] text-[#C8874A]">
            {L("BİZİ TAP", "FIND US")}
          </p>

          <h2 className="text-4xl font-black sm:text-5xl">
            {L("Filiallarımız", "Our branches")}
          </h2>
        </Reveal>

        <div className="grid gap-5 md:grid-cols-2">
          {branches.map((b, i) => (
            <Reveal key={b.name} delay={i * 140}>
              <a
                href={b.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-5 rounded-3xl border-2 border-[#141110] bg-white p-7 transition duration-500 hover:-translate-y-2 hover:shadow-[8px_8px_0_#141110]"
              >
                <div className="flex items-center gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#141110] text-white transition duration-500 group-hover:rotate-[-8deg] group-hover:bg-[#C8874A]">
                    <MapPin size={26} />
                  </div>

                  <div>
                    <h3 className="text-2xl font-black">{b.name}</h3>
                    <p className="mt-0.5 text-sm opacity-60">
                      Zebra Coffee
                    </p>
                  </div>
                </div>

                <span className="flex items-center gap-2 text-sm font-bold text-[#C8874A]">
                  <span className="hidden sm:inline">
                    {L("Xəritədə aç", "View on map")}
                  </span>

                  <ArrowRight
                    size={19}
                    className="transition-transform group-hover:translate-x-2"
                  />
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============================= FOOTER ============================= */}

      <footer className="bg-[#141110] px-5 py-12 text-center text-white">
        <div className="z-stripes mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-white/20">
          <span className="rounded bg-[#141110] px-2 text-2xl font-black">
            Z
          </span>
        </div>

        <h2 className="text-2xl font-black tracking-[0.25em]">
          ZEBRA COFFEE
        </h2>

        <p className="mt-3 text-sm text-white/60">
          {L(
            "Hər fincanda bir az xoşbəxtlik.",
            "A little happiness in every cup."
          )}
        </p>

        <p className="mt-6 text-xs text-white/40">
          © {new Date().getFullYear()} Zebra Coffee.{" "}
          {L("Bütün hüquqlar qorunur.", "All rights reserved.")}
        </p>
      </footer>

      {/* ===================== MOBİL ALT MENYU ===================== */}

      <nav className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-[#141110] bg-[#F7F2EA]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4 items-end px-2">
          <Link
            href="/"
            className="flex flex-col items-center gap-1 py-3 text-[11px] font-bold text-[#C8874A]"
          >
            <Home size={21} />
            {L("Ana", "Home")}
          </Link>

          <Link
            href="/menu"
            className="flex flex-col items-center gap-1 py-3 text-[11px] font-bold"
          >
            <UtensilsCrossed size={21} />
            {L("Menyu", "Menu")}
          </Link>

          <button
            type="button"
            onClick={openCustomerQR}
            aria-label="QR"
            className="z-pulse -mt-7 mb-2 flex h-16 w-16 cursor-pointer items-center justify-center justify-self-center rounded-full border-4 border-[#F7F2EA] bg-[#141110] text-white shadow-xl transition active:scale-90"
          >
            <QrCode size={28} />
          </button>

          <Link
            href={session ? "/profile" : "/login?next=/"}
            className="flex flex-col items-center gap-1 py-3 text-[11px] font-bold"
          >
            <User size={21} />
            {L("Profil", "Profile")}
          </Link>
        </div>
      </nav>

      {/* ============================ QR MODAL ============================ */}

      {qrOpen && (
        <div
          className="z-modal-bg fixed inset-0 z-[110] flex items-center justify-center bg-[#141110]/80 p-5 backdrop-blur-sm"
          onClick={() => setQrOpen(false)}
        >
          <div
            className="z-modal relative w-full max-w-md overflow-hidden rounded-[30px] bg-white p-7 text-center shadow-2xl sm:p-9"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="z-stripes absolute inset-x-0 top-0 h-3" />

            <button
              type="button"
              onClick={() => setQrOpen(false)}
              aria-label={L("Bağla", "Close")}
              className="absolute right-5 top-6 flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F2EA] transition hover:rotate-90"
            >
              <X size={20} />
            </button>

            <p className="mt-4 text-xs font-extrabold tracking-[0.25em] text-[#C8874A]">
              {L("ZEBRA BONUSLARI", "ZEBRA REWARDS")}
            </p>

            <h2 className="mt-2 text-2xl font-black">
              {L("Zebra Bonus Kartı", "Zebra Loyalty Card")}
            </h2>

            <p className="mx-auto mt-3 max-w-xs text-sm leading-6 opacity-60">
              {L(
                "QR kodunuzu kassirə göstərərək bonus hesabınıza daxil olun.",
                "Show this QR code to the cashier to access your loyalty account."
              )}
            </p>

            <div className="mx-auto mt-7 flex min-h-[240px] w-full max-w-[260px] items-center justify-center rounded-3xl border-2 border-[#141110] bg-white p-4">
              {qrLoading ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#F7F2EA] border-t-[#C8874A]" />

                  <span className="text-sm font-medium">
                    {L("QR hazırlanır...", "Preparing QR code...")}
                  </span>
                </div>
              ) : qrError ? (
                <div className="px-3 text-sm font-medium text-red-600">
                  {qrError}

                  <button
                    type="button"
                    onClick={openCustomerQR}
                    className="mt-3 block w-full rounded-full bg-[#141110] px-4 py-2 text-white"
                  >
                    {L("Yenidən cəhd et", "Try again")}
                  </button>
                </div>
              ) : qrToken ? (
                <QRCodeSVG
                  value={qrToken}
                  size={220}
                  level="H"
                  includeMargin
                />
              ) : null}
            </div>

            <div className="mt-5 flex items-center justify-center gap-2 text-xs font-semibold opacity-60">
              <Check size={15} />
              {L(
                "Sizin şəxsi loyallıq kartınız",
                "Your personal loyalty card"
              )}
            </div>

            <button
              type="button"
              onClick={() => setQrOpen(false)}
              className="mt-7 w-full rounded-full bg-[#141110] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#C8874A]"
            >
              {L("Bağla", "Close")}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}