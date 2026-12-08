"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Coffee,
  Gift,
  ArrowLeft,
  ArrowUpRight,
  Star,
  History,
  LogOut,
  Loader2,
  GraduationCap,
  CalendarDays,
  UserRound,
  Wallet,
  Pencil,
  Crown,
  Sparkles,
  Award,
  Gem,
  Lock,
  TrendingUp,
  Cake,
  Clock,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";

import { supabase } from "@/lib/supabase";

type Transaction = {
  id: number;
  points: number;
  transaction_type: "earned" | "redeemed";
  description: string | null;
  created_at: string;
};

type Profile = {
  full_name: string | null;
  birth_date: string | null;
  student_status: "not_student" | "pending" | "verified" | "rejected";
};

type MonthlyReward = {
  lifetime_points?: number;
  reward_name?: string | null;
  reward?: string | null;
  status?: "available" | "used";
  reward_month?: string;
  level?: string;
  message?: string;
};

/* Zebra Card üzərindəki zərif dalğalı zolaqlar */
const CARD_STRIPE_PATHS = Array.from({ length: 9 }, (_, i) => {
  const x = -30 + i * 52;
  const w = 14 + (i % 3) * 6;
  const bend = (i % 2 ? 1 : -1) * (22 + i * 3);
  return `M${x},-10 Q${x + bend + 45},140 ${x - 10},290 L${x - 10 + w},290 Q${
    x + bend + 45 + w
  },140 ${x + w},-10 Z`;
});

const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

export default function LoyaltyPage() {
  const router = useRouter();
  const { isAZ } = useLanguage();

  const [userEmail, setUserEmail] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedLevel, setExpandedLevel] = useState<string | null>(null);
  const [monthlyReward, setMonthlyReward] =
    useState<MonthlyReward | null>(null);

  const t = (en: string, az: string) => (isAZ ? az : en);

  const earned = transactions
    .filter((item) => item.transaction_type === "earned")
    .reduce((sum, item) => sum + item.points, 0);

  const redeemed = transactions
    .filter((item) => item.transaction_type === "redeemed")
    .reduce((sum, item) => sum + Math.abs(item.points), 0);

  const balance = earned - redeemed;
  const moneyValue = (balance / 100).toFixed(2);
  const lifetimePoints = earned;

  const levels = [
    {
      min: 0,
      max: 100,
      name: "Coffee Beginner",
      nameAZ: "Qəhvə həvəskarı",
      Icon: Coffee,
      reward: "No extra monthly reward",
      rewardAZ: "Əlavə aylıq mükafat yoxdur",
      description: "Collect points to unlock your first member reward.",
      descriptionAZ: "İlk üzv mükafatını açmaq üçün bonus xalları topla.",
    },
    {
      min: 100,
      max: 300,
      name: "Zebra Friend",
      nameAZ: "Zebra dostu",
      Icon: Star,
      reward: "5% extra monthly discount",
      rewardAZ: "5% əlavə aylıq endirim",
      description:
        "Enjoy one additional 5% discount per month. It cannot be combined with student or birthday discounts.",
      descriptionAZ:
        "Ayda bir dəfə əlavə 5% endirim qazan. Tələbə və ad günü endirimləri ilə birləşdirilmir.",
    },
    {
      min: 300,
      max: 600,
      name: "Coffee Lover",
      nameAZ: "Qəhvə sevən",
      Icon: Award,
      reward: "One free espresso shot or syrup",
      rewardAZ: "Bir pulsuz espresso shot və ya sirop",
      description:
        "Choose one free extra espresso shot or one syrup per month.",
      descriptionAZ:
        "Hər ay bir pulsuz əlavə espresso shot və ya bir sirop seç.",
    },
    {
      min: 600,
      max: 1000,
      name: "Gold Member",
      nameAZ: "Qızıl üzv",
      Icon: Crown,
      reward: "One free size upgrade",
      rewardAZ: "Bir dəfə pulsuz ölçü artırılması",
      description:
        "Upgrade Small to Medium or Medium to Large once per month.",
      descriptionAZ:
        "Ayda bir dəfə Kiçik ölçünü Orta, yaxud Orta ölçünü Böyük ölçüyə pulsuz artır.",
    },
    {
      min: 1000,
      max: Infinity,
      name: "Zebra Legend",
      nameAZ: "Zebra əfsanəsi",
      Icon: Gem,
      reward: "One free standard drink",
      rewardAZ: "Bir pulsuz standart içki",
      description:
        "Choose one free standard drink per month from the selected drinks.",
      descriptionAZ:
        "Hər ay müəyyən edilmiş standart içkilər arasından birini pulsuz seç.",
    },
  ];

  const currentLevel =
    [...levels].reverse().find((level) => lifetimePoints >= level.min) ??
    levels[0];

  const nextLevel = levels[levels.indexOf(currentLevel) + 1];

  const pointsToNextLevel = nextLevel
    ? Math.max(0, nextLevel.min - lifetimePoints)
    : 0;

  const levelProgress = nextLevel
    ? Math.min(
        100,
        ((lifetimePoints - currentLevel.min) /
          (nextLevel.min - currentLevel.min)) *
          100
      )
    : 100;

  const today = new Date();
  const birthDate = profile?.birth_date;

  const isBirthdayToday =
    !!birthDate &&
    birthDate.slice(5, 10) ===
      `${String(today.getMonth() + 1).padStart(2, "0")}-${String(
        today.getDate()
      ).padStart(2, "0")}`;

  useEffect(() => {
    async function loadLoyalty() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          router.replace("/login");
          return;
        }

        setUserEmail(user.email ?? "");

        const {
          data: monthlyRewardData,
          error: monthlyRewardError,
        } = await supabase.rpc("sync_monthly_member_reward");

        if (monthlyRewardError) {
          console.error("Monthly reward error:", monthlyRewardError);
        } else {
          setMonthlyReward(monthlyRewardData as MonthlyReward);
        }

        const [profileResult, transactionResult] = await Promise.all([
          supabase
            .from("profiles")
            .select("full_name, birth_date, student_status")
            .eq("id", user.id)
            .maybeSingle(),

          supabase
            .from("loyalty_transactions")
            .select(
              "id, points, transaction_type, description, created_at"
            )
            .eq("user_id", user.id)
            .order("created_at", { ascending: false }),
        ]);

        if (profileResult.error) throw profileResult.error;
        if (transactionResult.error) throw transactionResult.error;

        setProfile(profileResult.data as Profile | null);
        setTransactions(transactionResult.data ?? []);
      } catch (err) {
        console.error("Loyalty loading error:", err);
        setError(
          t(
            "Could not load your rewards. Please try again.",
            "Bonus məlumatlarını yükləmək mümkün olmadı. Yenidən yoxla."
          )
        );
      } finally {
        setLoading(false);
      }
    }

    loadLoyalty();
  }, [router, isAZ]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  function studentStatusText() {
    switch (profile?.student_status) {
      case "verified":
        return t("Verified — 10% discount", "Təsdiqlənib — 10% endirim");
      case "pending":
        return t("Pending verification", "Yoxlanılır");
      case "rejected":
        return t("Application rejected", "Müraciət təsdiqlənməyib");
      default:
        return t("Not registered as a student", "Tələbə kimi qeydiyyat yoxdur");
    }
  }

  function monthlyRewardName() {
    const rewardName = monthlyReward?.reward_name ?? monthlyReward?.reward;

    if (rewardName === "5% monthly member discount") {
      return t("5% monthly member discount", "5% aylıq üzv endirimi");
    }
    if (rewardName === "One free espresso shot or syrup") {
      return t(
        "One free espresso shot or syrup",
        "Bir pulsuz espresso shot və ya sirop"
      );
    }
    if (rewardName === "One free size upgrade") {
      return t("One free size upgrade", "Bir dəfə pulsuz ölçü artırılması");
    }
    if (rewardName === "One free standard drink") {
      return t("One free standard drink", "Bir pulsuz standart içki");
    }

    return rewardName || t(currentLevel.reward, currentLevel.rewardAZ);
  }

  const CurrentIcon = currentLevel.Icon;
  const eyebrow =
    "text-[10px] font-black uppercase tracking-[0.28em] sm:text-[11px]";

  return (
    <main className="zr-page relative min-h-screen overflow-hidden bg-[#FAF1E4] px-4 pb-12 pt-5 text-[#2A160C] sm:px-6 lg:px-8">
      <style jsx global>{`
        @keyframes zrRise {
          from {
            opacity: 0;
            transform: translateY(22px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes zrFloat {
          0%,
          100% {
            transform: translateY(0) rotate(var(--r, 0deg));
          }
          50% {
            transform: translateY(-10px) rotate(var(--r, 0deg));
          }
        }
        @keyframes zrShimmer {
          0% {
            transform: translateX(-120%);
          }
          100% {
            transform: translateX(260%);
          }
        }
        @keyframes zrPulse {
          0%,
          100% {
            box-shadow: 0 0 0 0 rgba(217, 160, 102, 0.55);
          }
          50% {
            box-shadow: 0 0 0 10px rgba(217, 160, 102, 0);
          }
        }

        .zr-rise {
          opacity: 0;
          animation: zrRise 800ms cubic-bezier(0.2, 0.7, 0.2, 1) forwards;
        }
        .zr-float {
          animation: zrFloat 6s ease-in-out infinite;
        }
        .zr-float-slow {
          animation: zrFloat 8s ease-in-out infinite;
        }
        .zr-pulse {
          animation: zrPulse 2.4s ease-in-out infinite;
        }
        .zr-shimmer::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 40%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.55),
            transparent
          );
          animation: zrShimmer 2.8s ease-in-out infinite;
        }

        .zr-stripes {
          background-image: repeating-linear-gradient(
            118deg,
            currentColor 0,
            currentColor 9px,
            transparent 9px,
            transparent 24px
          );
        }
        .zr-grain {
          background-image: radial-gradient(
            rgba(42, 22, 12, 0.045) 1px,
            transparent 1px
          );
          background-size: 18px 18px;
        }

        .zr-lift {
          transition: transform 400ms cubic-bezier(0.2, 0.7, 0.2, 1),
            box-shadow 400ms ease, border-color 400ms ease;
        }
        .zr-lift:hover {
          transform: translateY(-6px);
          box-shadow: 0 28px 50px -22px rgba(60, 28, 10, 0.35);
        }

        .zr-btn {
          transition: transform 250ms ease, background-color 250ms ease,
            box-shadow 250ms ease;
        }
        .zr-btn:hover {
          transform: translateY(-3px);
        }
        .zr-btn:active {
          transform: translateY(0) scale(0.98);
        }

        @media (prefers-reduced-motion: reduce) {
          .zr-page *,
          .zr-page *::before,
          .zr-page *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
          .zr-rise {
            opacity: 1;
          }
        }
      `}</style>

      {/* İsti krem arxa plan teksturası */}
      <div className="zr-grain pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -left-32 top-[480px] h-96 w-96 rounded-full bg-[#E9C79C]/35 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 top-[1250px] h-96 w-96 rounded-full bg-[#D9A066]/20 blur-3xl" />

      <div className="relative mx-auto max-w-[1360px]">
        {/* TOP BAR */}
        <header className="zr-rise mb-4 flex items-center justify-between">
          <Link
            href="/"
            className="zr-btn group inline-flex items-center gap-2 rounded-full border border-[#E5CFB3] bg-white/85 px-4 py-2.5 text-sm font-bold text-[#6B3A1B] shadow-sm backdrop-blur hover:bg-white sm:px-5"
          >
            <ArrowLeft
              size={16}
              className="transition-transform group-hover:-translate-x-1"
            />
            {t("Home", "Ana səhifə")}
          </Link>

          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#B97A3E]/60" />
            <span className={`${eyebrow} text-[#9A5F2E]`}>
              Zebra Rewards Club
            </span>
          </div>
        </header>
        {/* ============ ZEBRA PREMIUM PHOTO HERO ============ */}
        <section className="relative isolate overflow-hidden rounded-[2rem] border border-[#D9A066]/30 bg-[#241208] text-[#FFF8EE] shadow-[0_30px_80px_-30px_rgba(42,22,12,0.65)] sm:rounded-[2.5rem]">

          {/* REAL COFFEE BACKGROUND */}
          <img
            src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=2400&q=90"
            alt="Coffee shop atmosphere"
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />

          {/* DARK OVERLAY */}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#1A0D07]/95 via-[#241208]/85 to-[#241208]/55" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1A0D07]/65 via-transparent to-[#1A0D07]/20" />

          {/* DECORATIVE GLOW */}
          <div className="pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-[#D99A57]/20 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 -z-10 h-80 w-80 rounded-full bg-[#9B5728]/20 blur-[100px]" />

          <div className="relative grid items-center gap-8 px-6 py-10 sm:px-10 sm:py-14 lg:min-h-[590px] lg:grid-cols-[0.9fr_1.1fr] lg:gap-5 lg:px-14 lg:py-14">

            {/* LEFT: TEXT */}
            <div className="relative z-10 max-w-xl">

              <div
                className="zr-rise mb-6 inline-flex items-center gap-2 rounded-full border border-[#E9B47A]/40 bg-black/30 px-4 py-2 backdrop-blur-md"
                style={delay(80)}
              >
                <Star size={14} className="fill-[#E9B47A] text-[#E9B47A]" />
                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#F3C58E] sm:text-xs">
                  Zebra Rewards Club
                </span>
              </div>

              <h1
                className="zr-rise font-serif text-[3.4rem] font-black leading-[0.94] tracking-tight text-white sm:text-7xl lg:text-[5.4rem]"
                style={delay(160)}
              >
                {t("Your", "Sənin")}
                <br />
                <span className="text-[#E9B47A]">
                  {t("rewards", "bonusların")}
                </span>
              </h1>

              <p
                className="zr-rise mt-6 max-w-md text-base font-medium leading-7 text-[#F4E4D0] sm:text-lg sm:leading-8"
                style={delay(260)}
              >
                {t(
                  "Every cup brings you closer to something special.",
                  "Hər fincan səni xüsusi bir mükafata yaxınlaşdırır."
                )}
              </p>

              <div
                className="zr-rise mt-8 flex flex-wrap items-center gap-3"
                style={delay(360)}
              >
                <Link
                  href="/menu"
                  className="zr-btn group inline-flex items-center gap-2 rounded-full bg-[#C0813F] px-7 py-3.5 text-sm font-black text-white shadow-[0_12px_30px_-8px_rgba(192,129,63,0.65)] hover:bg-[#D19450]"
                >
                  {t("Explore menu", "Menyuya bax")}
                  <ArrowUpRight
                    size={16}
                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>

                <a
                  href="#member-level"
                  className="zr-btn inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-md hover:bg-white/20"
                >
                  {t("My rewards", "Mükafatlarım")}
                  <ChevronRight size={15} />
                </a>
              </div>

              {/* SMALL TRUST DETAIL */}
              <div
                className="zr-rise mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs font-semibold text-[#E8CFB5]"
                style={delay(440)}
              >
                <span className="inline-flex items-center gap-2">
                  <Sparkles size={15} className="text-[#E9B47A]" />
                  {t("Exclusive member benefits", "Üzvlərə özəl üstünlüklər")}
                </span>
                <span className="hidden h-4 w-px bg-white/25 sm:block" />
                <span className="inline-flex items-center gap-2">
                  <Coffee size={15} className="text-[#E9B47A]" />
                  {t("Every cup counts", "Hər fincan dəyərlidir")}
                </span>
              </div>
            </div>

            {/* RIGHT: PHOTO COLLAGE + ZEBRA CARD */}
            <div className="relative mx-auto flex min-h-[390px] w-full max-w-[590px] items-center justify-center sm:min-h-[460px]">

              {/* BACK PHOTO */}
              <div className="absolute right-0 top-1 h-48 w-40 overflow-hidden rounded-[1.7rem] border border-white/30 shadow-2xl sm:right-5 sm:top-0 sm:h-64 sm:w-52">
                <img
                  src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=85"
                  alt="Coffee cup"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* SECOND PHOTO */}
              <div className="absolute bottom-0 left-0 h-44 w-40 overflow-hidden rounded-[1.7rem] border border-white/30 shadow-2xl sm:bottom-1 sm:left-3 sm:h-60 sm:w-52">
                <img
                  src="https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=85"
                  alt="Freshly prepared coffee"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* FLOATING POINTS BADGE */}
              <div
                className="zr-float absolute left-0 top-2 z-30 rounded-2xl border border-[#F0C58E]/50 bg-[#FFF8EE] px-4 py-3 text-[#2A160C] shadow-2xl sm:left-1 sm:top-5"
                style={{ ["--r" as string]: "-4deg" }}
              >
                <p className="text-[10px] font-black uppercase tracking-widest text-[#A9692F]">
                  100 {t("PTS", "BAL")}
                </p>
                <p className="font-serif text-xl font-black">
                  = 1 AZN
                </p>
              </div>

              {/* ZEBRA MEMBER CARD */}
              <div
                className="zr-float relative z-20 w-[min(88%,370px)] overflow-hidden rounded-[1.8rem] border border-[#D9A066]/50 bg-gradient-to-br from-[#472714]/95 via-[#2B160B]/95 to-[#160B05]/95 p-5 text-[#FBEEDB] shadow-[0_35px_75px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:w-[390px] sm:rounded-[2rem] sm:p-7"
                style={{ ["--r" as string]: "2deg", animationDelay: "-2s" }}
              >

                {/* ZEBRA PATTERN */}
                <svg
                  viewBox="0 0 400 260"
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {CARD_STRIPE_PATHS.map((d, i) => (
                    <path key={i} d={d} fill="#D9A066" />
                  ))}
                </svg>

                {/* CARD HEADER */}
                <div className="relative flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#E9B47A]">
                      ZEBRA CARD
                    </p>
                    <p className="mt-1 max-w-[220px] truncate text-sm font-bold text-[#FBEEDB]">
                      {loading
                        ? "…"
                        : profile?.full_name ||
                          t("Coffee lover", "Qəhvə sevəni")}
                    </p>
                  </div>

                  <div className="flex h-10 w-12 shrink-0 items-center justify-center rounded-lg border border-[#F3C58E]/60 bg-gradient-to-br from-[#F3C58E] via-[#D9A066] to-[#B57638] shadow-inner">
                    <div className="grid h-6 w-8 grid-cols-3 gap-0.5 opacity-60">
                      <span className="rounded-[2px] border border-[#4A2814]" />
                      <span className="rounded-[2px] border border-[#4A2814]" />
                      <span className="rounded-[2px] border border-[#4A2814]" />
                    </div>
                  </div>
                </div>

                {/* POINT BALANCE */}
                <div className="relative mt-7">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#D9A066]">
                    {t("Available balance", "Mövcud balans")}
                  </p>

                  <p className="mt-2 font-serif text-4xl font-black leading-none text-white sm:text-5xl">
                    {loading ? "—" : balance.toLocaleString()}
                    <span className="ml-2 text-sm font-bold text-[#E9B47A]">
                      {t("pts", "bal")}
                    </span>
                  </p>

                  <p className="mt-2 text-sm font-bold text-[#E9B47A]">
                    = {moneyValue} AZN
                  </p>
                </div>

                {/* CARD FOOTER */}
                <div className="relative mt-7 flex items-end justify-between gap-3 border-t border-white/15 pt-4">
                  <div className="min-w-0">
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#C69A70]">
                      {t("MEMBER LEVEL", "ÜZVLÜK SƏVİYYƏSİ")}
                    </p>

                    <p className="mt-1 flex items-center gap-2 font-serif text-base font-black text-white">
                      <CurrentIcon size={16} className="shrink-0 text-[#E9B47A]" />
                      <span className="truncate">
                        {loading
                          ? "—"
                          : t(currentLevel.name, currentLevel.nameAZ)}
                      </span>
                    </p>

                    {nextLevel && !loading && (
                      <p className="mt-1 text-[10px] text-[#D9B996]">
                        {pointsToNextLevel} {t("pts left", "bal qalıb")}
                      </p>
                    )}
                  </div>

                  <div className="flex h-8 shrink-0 items-end gap-[2px] opacity-80">
                    {[2, 1, 3, 1, 2, 1, 3, 2, 1, 2, 3, 1].map((w, idx) => (
                      <span
                        key={idx}
                        style={{ width: `${w}px` }}
                        className="h-full rounded-[1px] bg-[#E6CFB4]"
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* DECORATIVE SMALL COFFEE DETAIL */}
              <div className="absolute bottom-3 right-1 z-30 hidden h-20 w-20 overflow-hidden rounded-full border-[3px] border-[#FBEEDB] shadow-xl sm:block">
                <img
                  src="https://images.unsplash.com/photo-1494314671902-399b18174975?auto=format&fit=crop&w=400&q=85"
                  alt="Coffee detail"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>
       

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-[#B9773A]" size={38} />
          </div>
        ) : (
          <div className="mt-4 space-y-6 sm:mt-6 sm:space-y-8">
            {error && (
              <p className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </p>
            )}

            {/* ============ OVERVIEW BENTO ============ */}
            <section id="member-level" className="grid gap-5 lg:grid-cols-12">
{/* BALANCE CARD */}
<div
  className="zr-rise zr-lift relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#C98A47] via-[#A9692F] to-[#7A4519] p-6 text-white shadow-[0_24px_50px_-26px_rgba(122,69,25,0.8)] sm:p-8 lg:col-span-5"
  style={delay(80)}
>
  <div className="zr-stripes pointer-events-none absolute -right-10 -top-10 h-56 w-56 rotate-12 text-white opacity-[0.07]" />
  <div className="pointer-events-none absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />

  <div className="relative flex items-center justify-between gap-3">
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20">
        <Wallet size={22} />
      </div>
      <div>
        <p className={`${eyebrow} text-[#FBE3C4]`}>
          {t("Points balance", "Bonus balansı")}
        </p>
        <p className="font-serif text-lg font-bold">
          {t("Your balance", "Balansın")}
        </p>
      </div>
    </div>
    <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-black">
      100 {t("pts", "bal")} = 1 AZN
    </span>
  </div>

  <p className="relative mt-7 font-serif text-6xl font-black leading-none sm:text-7xl">
    {balance.toLocaleString()}
    <span className="ml-2 text-lg font-bold text-[#FBE3C4]">
      {t("points", "bal")}
    </span>
  </p>

  <p className="relative mt-3 inline-flex items-center rounded-full bg-white/20 px-4 py-1.5 text-sm font-black">
    = {moneyValue} AZN
  </p>

  <div className="relative mt-7 grid grid-cols-2 gap-3">
    <div className="rounded-2xl bg-black/15 p-4">
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FBE3C4]">
        <TrendingUp size={13} />
        {t("Earned", "Qazanılıb")}
      </p>
      <p className="mt-1 font-serif text-2xl font-black">+{earned}</p>
    </div>
    <div className="rounded-2xl bg-black/15 p-4">
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FBE3C4]">
        <Wallet size={13} />
        {t("Redeemed", "İstifadə edilib")}
      </p>
      <p className="mt-1 font-serif text-2xl font-black">-{redeemed}</p>
    </div>
  </div>

  <p className="relative mt-4 text-xs font-semibold text-[#FBE3C4]">
    {t("100 points = 1 AZN discount", "100 bal = 1 AZN endirim")}
  </p>
</div>
              {/* LEVEL CARD */}
              <div
                className="zr-rise zr-lift relative overflow-hidden rounded-[2rem] border border-[#E9D3B6] bg-[#FFFAF2] p-6 shadow-[0_20px_45px_-30px_rgba(60,28,10,0.5)] sm:p-8 lg:col-span-7"
                style={delay(160)}
              >
                <div className="zr-stripes pointer-events-none absolute -right-8 bottom-0 h-40 w-64 text-[#2A160C] opacity-[0.04]" />

                <div className="relative flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className={`${eyebrow} text-[#A9692F]`}>
                      {t("Your current level", "Hazırkı səviyyən")}
                    </p>
                    <h2 className="mt-2 font-serif text-4xl font-black leading-tight sm:text-5xl">
                      {t(currentLevel.name, currentLevel.nameAZ)}
                    </h2>
                    <p className="mt-2 text-sm font-semibold text-[#7A5A44]">
                      {lifetimePoints.toLocaleString()}{" "}
                      {t("lifetime points", "ümumi qazanılmış bal")}
                    </p>
                  </div>

                  <div className="zr-pulse flex h-16 w-16 items-center justify-center rounded-2xl bg-[#2A160C] text-[#E9B47A] sm:h-20 sm:w-20">
                    <CurrentIcon size={32} />
                  </div>
                </div>

                {nextLevel ? (
                  <div className="relative mt-8">
                    <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                      <span className="text-sm font-bold text-[#4A2814]">
                        {t("Next level", "Növbəti səviyyə")}:{" "}
                        <span className="font-serif italic text-[#A9692F]">
                          {t(nextLevel.name, nextLevel.nameAZ)}
                        </span>
                      </span>
                      <span className="rounded-full bg-[#2A160C] px-3 py-1 text-xs font-black text-[#EDBA7E]">
                        {pointsToNextLevel} {t("points left", "bal qalıb")}
                      </span>
                    </div>

                    <div className="relative h-4 overflow-hidden rounded-full bg-[#F0E0C8]">
                      <div
                        className="zr-shimmer relative h-full overflow-hidden rounded-full bg-gradient-to-r from-[#B9773A] via-[#D9A066] to-[#F0C690] transition-all duration-1000"
                        style={{ width: `${levelProgress}%` }}
                      />
                    </div>

                    <p className="mt-2 text-right text-xs font-bold text-[#7A5A44]">
                      {Math.round(levelProgress)}%{" "}
                      {t("completed", "tamamlanıb")}
                    </p>
                  </div>
                ) : (
                  <p className="relative mt-8 flex items-center gap-2 text-sm font-black text-[#A9692F]">
                    <Crown size={18} />
                    {t(
                      "You have reached the highest level!",
                      "Ən yüksək səviyyəyə çatmısan!"
                    )}
                  </p>
                )}

                <p className="relative mt-5 border-t border-[#EBD7BD] pt-4 text-xs font-semibold text-[#8A6A52]">
                  {t(
                    "Redeeming points does not reduce your member level.",
                    "Bonuslardan istifadə üzvlük səviyyəni azaltmır."
                  )}
                </p>
              </div>

              {/* PROFILE STRIP */}
              <div
                className="zr-rise relative overflow-hidden rounded-[2rem] border border-[#E9D3B6] bg-gradient-to-r from-[#FFF8EE] to-[#F6E4CB] p-5 sm:p-6 lg:col-span-12"
                style={delay(240)}
              >
                <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#2A160C] text-[#E9B47A] sm:h-[72px] sm:w-[72px]">
                      <span className="absolute inset-1 rounded-full border border-dashed border-[#E9B47A]/50" />
                      <UserRound size={32} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-serif text-xl font-black sm:text-2xl">
                        {profile?.full_name ||
                          t("Coffee lover", "Qəhvə sevəni")}
                      </p>
                      <p className="mt-0.5 break-all text-xs font-medium text-[#7A5A44]">
                        {userEmail}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {profile?.birth_date && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5CFB3] bg-white/80 px-3.5 py-2 text-xs font-bold text-[#4A2814]">
                        <CalendarDays size={14} className="text-[#A9692F]" />
                        {profile.birth_date}
                      </span>
                    )}

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5CFB3] bg-white/80 px-3.5 py-2 text-xs font-bold text-[#4A2814]">
                      <GraduationCap size={14} className="text-[#A9692F]" />
                      {studentStatusText()}
                    </span>

                    <Link
                      href="/profile"
                      className="zr-btn inline-flex items-center gap-2 rounded-full bg-[#2A160C] px-4 py-2 text-xs font-bold text-[#FBEEDB] hover:bg-[#3F2213]"
                    >
                      <Pencil size={13} />
                      {t("Edit profile", "Profili redaktə et")}
                    </Link>
                  </div>
                </div>
              </div>
            </section>

            {/* ============ ROADMAP + REWARDS & HAPPY HOUR ============ */}
            <section className="grid gap-5 lg:grid-cols-12">
              <div
                className="zr-rise rounded-[2rem] border border-[#E9D3B6] bg-[#FFFAF2] p-6 shadow-[0_20px_45px_-30px_rgba(60,28,10,0.45)] sm:p-8 lg:col-span-7"
                style={delay(120)}
              >
                <p className={`${eyebrow} text-[#A9692F]`}>
                  {t("Roadmap", "Yol xəritəsi")}
                </p>
                <h2 className="mt-1 font-serif text-3xl font-black sm:text-4xl">
                  {t("Membership levels", "Üzvlük səviyyələri")}
                </h2>

                <div className="mt-6 space-y-3">
                  {levels.map((lvl) => {
                    const LvlIcon = lvl.Icon;
                    const unlocked = lifetimePoints >= lvl.min;
                    const isCurrent = lvl.name === currentLevel.name;
                    const isOpen = expandedLevel === lvl.name;

                    return (
                      <div
                        key={lvl.name}
                        className={`rounded-2xl border transition-all ${
                          isCurrent
                            ? "border-[#D9A066] bg-[#F8E7CE]/70 shadow-sm"
                            : unlocked
                            ? "border-[#EAD6BC] bg-white/80"
                            : "border-[#EFE1CE] bg-[#FDF9F3]"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedLevel(isOpen ? null : lvl.name)
                          }
                          className="flex w-full items-center justify-between gap-4 p-4 text-left"
                        >
                          <div className="flex items-center gap-3.5">
                            <div
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                                isCurrent
                                  ? "bg-[#2A160C] text-[#E9B47A]"
                                  : unlocked
                                  ? "bg-[#E9C79C]/50 text-[#6B3A1B]"
                                  : "bg-[#F3E7D7] text-[#A48870]"
                              }`}
                            >
                              <LvlIcon size={20} />
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-serif text-base font-black sm:text-lg">
                                  {t(lvl.name, lvl.nameAZ)}
                                </span>
                                {isCurrent && (
                                  <span className="rounded-full bg-[#2A160C] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#EDBA7E]">
                                    {t("Your level", "Sənin səviyyən")}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs font-semibold text-[#7A5A44]">
                                {lvl.max === Infinity
                                  ? `${lvl.min}+ ${t("pts", "bal")}`
                                  : `${lvl.min}–${lvl.max - 1} ${t("pts", "bal")}`}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5">
                            {unlocked ? (
                              <span className="hidden items-center gap-1 text-xs font-bold text-[#6B3A1B] sm:inline-flex">
                                <CheckCircle2
                                  size={14}
                                  className="text-[#A9692F]"
                                />
                                {t("Unlocked", "Açılıb")}
                              </span>
                            ) : (
                              <Lock size={15} className="text-[#B59B84]" />
                            )}
                            <ChevronRight
                              size={17}
                              className={`text-[#8A6A52] transition-transform ${
                                isOpen ? "rotate-90" : ""
                              }`}
                            />
                          </div>
                        </button>

                        {isOpen && (
                          <div className="border-t border-[#EAD6BC]/80 px-4 pb-4 pt-3 text-xs leading-6 text-[#5E402B]">
                            <p className="font-bold text-[#2A160C]">
                              {t("Reward", "Mükafat")}:{" "}
                              <span className="font-semibold text-[#9A5F2E]">
                                {t(lvl.reward, lvl.rewardAZ)}
                              </span>
                            </p>
                            <p className="mt-1">
                              {t(lvl.description, lvl.descriptionAZ)}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-5 lg:col-span-5">
                <div
                  className="zr-rise zr-lift relative overflow-hidden rounded-[2rem] border border-[#E9D3B6] bg-[#FFFAF2] p-6 shadow-[0_20px_45px_-30px_rgba(60,28,10,0.45)] sm:p-8"
                  style={delay(180)}
                >
                  <div className="zr-stripes pointer-events-none absolute -right-8 -top-8 h-36 w-48 text-[#D9A066] opacity-[0.12]" />

                  <div className="relative flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2A160C] text-[#E9B47A]">
                      <Gift size={20} />
                    </div>
                    <div>
                      <p className={`${eyebrow} text-[#A9692F]`}>
                        Zebra Monthly Reward
                      </p>
                      <h3 className="font-serif text-xl font-black">
                        {t("Monthly gift", "Aylıq hədiyyə")}
                      </h3>
                    </div>
                  </div>

                  <p className="relative mt-6 text-[11px] font-black uppercase tracking-[0.22em] text-[#9A5F2E]">
                    {t("This month's reward", "Bu ayın mükafatı")}
                  </p>
                  <p className="relative mt-2 font-serif text-2xl font-black leading-snug sm:text-3xl">
                    {monthlyRewardName()}
                  </p>

                  <div className="relative mt-5 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-black ${
                        monthlyReward?.status === "used"
                          ? "bg-[#EFE2D2] text-[#7A5A44]"
                          : "bg-[#C98A47] text-white"
                      }`}
                    >
                      <Sparkles size={13} />
                      {monthlyReward?.status === "used"
                        ? t("Used this month", "Bu ay istifadə edilib")
                        : t("Active this month", "Bu ay aktivdir")}
                    </span>
                  </div>

                  <p className="relative mt-4 text-xs leading-5 text-[#7A5A44]">
                    {t(
                      "Monthly reward is based on your current member level and can be used once per month.",
                      "Aylıq mükafat hazırkı üzvlük səviyyənə əsaslanır. Bu mükafatdan ay ərzində yalnız bir dəfə istifadə edə bilərsən."
                    )}
                  </p>
                </div>

                <div
                  className="zr-rise zr-lift relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#3A1F10] via-[#2A160C] to-[#1A0D07] p-6 text-[#FBEEDB] shadow-[0_24px_50px_-24px_rgba(42,22,12,0.85)] sm:p-8"
                  style={delay(240)}
                >
                  <div className="zr-stripes pointer-events-none absolute -right-10 top-0 h-full w-48 text-[#FBEEDB] opacity-[0.06]" />

                  <div className="relative flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D9A066]/35 bg-[#D9A066]/15 text-[#E9B47A]">
                      <Clock size={20} />
                    </div>
                    <div>
                      <p className={`${eyebrow} text-[#D9A066]`}>
                        Zebra Happy Hour
                      </p>
                      <h3 className="font-serif text-xl font-black">
                        {t("Happy hours", "Xoşbəxt saatlar")}
                      </h3>
                    </div>
                  </div>

                  <div className="relative mt-6 flex items-baseline justify-between gap-4">
                    <p className="font-serif text-4xl font-black tracking-tight sm:text-5xl">
                      08:00–10:00
                    </p>
                    <span className="rounded-2xl bg-[#D9A066] px-3.5 py-1.5 font-serif text-2xl font-black text-[#2A160C]">
                      2×
                    </span>
                  </div>

                  <p className="relative mt-2 text-[11px] font-black uppercase tracking-[0.24em] text-[#E2AA6C]">
                    {t("Bonus points", "Bonus bal")}
                  </p>

                  <p className="relative mt-3 text-sm leading-6 text-[#E3C9AB]">
                    {t(
                      "Order during Happy Hour every day and automatically earn 2× bonus points!",
                      "Hər gün Happy Hour saatlarında sifariş et və avtomatik olaraq 2 qat bonus qazan!"
                    )}
                  </p>

                  <div className="relative mt-5 inline-flex items-center gap-2 rounded-full border border-[#D9A066]/30 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-[#F3DDC0]">
                    <Sparkles size={13} className="text-[#E9B47A]" />
                    {t("No activation needed", "Aktivləşdirməyə ehtiyac yoxdur")}
                  </div>
                </div>
              </div>
            </section>

 {/* ============ SPECIAL DISCOUNTS ============ */}
<section className="zr-rise" style={delay(160)}>
  <p className={`${eyebrow} text-[#A9692F]`}>Special benefits</p>
  <h2 className="mt-1 font-serif text-3xl font-black sm:text-4xl">
    {t("Your discounts", "Sənin endirimlərin")}
  </h2>

  <div className="mt-5 grid gap-5 md:grid-cols-2">
    {/* BIRTHDAY DISCOUNT — FULL CARD PHOTO */}
    <div className="zr-lift relative min-h-[260px] overflow-hidden rounded-[2rem] p-6 text-white shadow-[0_22px_45px_-26px_rgba(42,22,12,0.75)] sm:p-8">
      <img
        src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=85"
        alt="Birthday cake"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-black/40" />

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black/45 backdrop-blur-sm">
          <Cake size={22} />
        </div>
        <span className="rounded-full bg-black/50 px-3.5 py-1 text-xs font-bold text-[#FBE3C4] backdrop-blur-sm">
          {isBirthdayToday
            ? t("Active today", "Bu gün aktivdir")
            : t("On your birthday", "Doğum günündə")}
        </span>
      </div>

      <p className="relative z-10 mt-7 font-serif text-5xl font-black drop-shadow sm:text-6xl">
        15%{" "}
        <span className="text-2xl font-bold sm:text-3xl">
          {t("Birthday discount", "Ad günü endirimi")}
        </span>
      </p>

      <p className="relative z-10 mt-3 text-sm font-medium text-[#FFF3E2] drop-shadow">
        {t(
          "Will be active on your birthday.",
          "Doğum günündə aktiv olacaq."
        )}
      </p>
    </div>

    {/* STUDENT DISCOUNT — FULL CARD PHOTO */}
    <div className="zr-lift relative min-h-[260px] overflow-hidden rounded-[2rem] p-6 text-white shadow-[0_22px_45px_-26px_rgba(42,22,12,0.75)] sm:p-8">
      <img
        src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=85"
        alt="Students with coffee"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-black/45" />

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black/45 text-[#E9B47A] backdrop-blur-sm">
          <GraduationCap size={22} />
        </div>
        {profile?.student_status === "verified" && (
          <span className="rounded-full bg-black/50 px-3.5 py-1 text-xs font-black text-[#FBEEDB] backdrop-blur-sm">
            {t("Active", "Aktiv")}
          </span>
        )}
      </div>

      <p className="relative z-10 mt-7 font-serif text-3xl font-black text-[#F3C58E] drop-shadow sm:text-4xl">
        {t("Student discount", "Tələbə endirimi")}
      </p>
      <p className="relative z-10 mt-1 font-serif text-5xl font-black text-white drop-shadow sm:text-6xl">
        10%
      </p>

      <p className="relative z-10 mt-3 text-sm font-semibold text-[#FBEEDB] drop-shadow">
        {studentStatusText()}
      </p>
    </div>
  </div>
</section>
            {/* ============ TRANSACTION HISTORY ============ */}
            <section
              className="zr-rise grid gap-5 lg:grid-cols-12"
              style={delay(200)}
            >
              <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#3A1F10] to-[#1E0F08] p-6 text-[#FBEEDB] shadow-[0_22px_45px_-26px_rgba(42,22,12,0.8)] sm:p-8 lg:col-span-4">
                <div className="zr-stripes pointer-events-none absolute -right-10 top-0 h-full w-44 text-white opacity-[0.06]" />

                <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#E9B47A]">
                  <History size={20} />
                </div>

                <h2 className="relative mt-5 font-serif text-2xl font-black sm:text-3xl">
                  {t("Bonus history", "Bonus tarixçəsi")}
                </h2>
                <p className="relative mt-1 text-xs text-[#CFAE8B]">
                  {t(
                    "Your recent points activity",
                    "Son bonus əməliyyatların"
                  )}
                </p>

                <p className="relative mt-6 font-serif text-5xl font-black text-[#E9B47A]">
                  {transactions.length}
                </p>
                <p className="relative mt-1 text-[11px] font-black uppercase tracking-[0.24em] text-[#CFAE8B]">
                  {t("Transactions", "Əməliyyat")}
                </p>

                <div className="relative mt-6 grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-white/5 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#CFAE8B]">
                      {t("Earned", "Qazanılıb")}
                    </p>
                    <p className="mt-0.5 font-serif text-lg font-black text-[#FBEEDB]">
                      +{earned}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/5 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#CFAE8B]">
                      {t("Redeemed", "İstifadə edilib")}
                    </p>
                    <p className="mt-0.5 font-serif text-lg font-black text-[#FBEEDB]">
                      -{redeemed}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-[2rem] border border-[#E9D3B6] bg-[#FFFAF2] p-6 shadow-[0_20px_45px_-30px_rgba(60,28,10,0.45)] sm:p-8 lg:col-span-8">
                {transactions.length === 0 ? (
                  <div className="flex h-full min-h-[200px] flex-col items-center justify-center text-center">
                    <p className="font-serif text-lg font-bold text-[#6B3A1B]">
                      {t(
                        "No bonus transactions yet.",
                        "Hələ bonus əməliyyatı yoxdur."
                      )}
                    </p>
                    <p className="mt-1 text-xs text-[#8A6A52]">
                      {t(
                        "Place an order from the menu to start earning points.",
                        "Bal qazanmağa başlamaq üçün menyudan sifariş ver."
                      )}
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#EFE1CE]">
                    {transactions.map((tx) => {
                      const isEarned = tx.transaction_type === "earned";
                      return (
                        <div
                          key={tx.id}
                          className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                        >
                          <div className="flex min-w-0 items-center gap-3.5">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                isEarned
                                  ? "bg-[#F6E4CB] text-[#A9692F]"
                                  : "bg-[#2A160C] text-[#E9B47A]"
                              }`}
                            >
                              {isEarned ? (
                                <TrendingUp size={18} />
                              ) : (
                                <Wallet size={18} />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-[#2A160C]">
                                {tx.description ||
                                  (isEarned
                                    ? t(
                                        "Points earned",
                                        "Bonus bal qazanıldı"
                                      )
                                    : t(
                                        "Points redeemed",
                                        "Bonus bal istifadə edildi"
                                      ))}
                              </p>
                              <p className="text-xs text-[#8A6A52]">
                                {new Date(tx.created_at).toLocaleDateString(
                                  isAZ ? "az-AZ" : "en-US"
                                )}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`shrink-0 rounded-full px-3.5 py-1 font-serif text-sm font-black ${
                              isEarned
                                ? "bg-[#F6E4CB] text-[#8A501E]"
                                : "bg-[#2A160C] text-[#E9B47A]"
                            }`}
                          >
                            {isEarned
                              ? `+${tx.points}`
                              : `-${Math.abs(tx.points)}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* ============ CTA BANNER ============ */}
            <section
              className="zr-rise relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#F3D9B5] to-[#E8C597] p-6 sm:p-8"
              style={delay(240)}
            >
              <div className="zr-stripes pointer-events-none absolute -right-10 top-0 h-full w-60 text-[#2A160C] opacity-[0.06]" />

              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-black sm:text-3xl">
                    {t(
                      "Ready for your next cup?",
                      "Növbəti fincana hazırsan?"
                    )}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-[#6B3A1B]">
                    {t(
                      "Every cup brings you closer to something special.",
                      "Hər fincan səni xüsusi bir mükafata yaxınlaşdırır."
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/menu"
                    className="zr-btn inline-flex items-center gap-2 rounded-full bg-[#2A160C] px-5 py-3 text-sm font-bold text-[#FBEEDB] hover:bg-[#3F2213]"
                  >
                    <Coffee size={16} />
                    {t("Explore menu", "Menyuya bax")}
                    <ArrowUpRight size={15} />
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="zr-btn inline-flex items-center gap-2 rounded-full border border-[#C9A87E] bg-white/80 px-5 py-3 text-sm font-bold text-[#4A2814] hover:bg-white"
                  >
                    <LogOut size={16} />
                    {t("Log out", "Çıxış")}
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}