"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import {
  MessageCircle,
  X,
  Send,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";

export default function FeedbackWidget() {
  const pathname = usePathname();
  const { isAZ } = useLanguage();

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Təklif");
  const [message, setMessage] = useState("");

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/cashier") ||
    pathname.startsWith("/api")
  ) {
    return null;
  }

  const t = {
    button: isAZ ? "Rəy bildir" : "Give feedback",
    title: isAZ
      ? "Fikirləriniz bizim üçün dəyərlidir."
      : "Your feedback matters to us.",
    description: isAZ
      ? "Təcrübənizi bizimlə bölüşün. Hər fikir bizim üçün önəmlidir."
      : "Share your experience with us. Every opinion matters.",
    name: isAZ ? "ADINIZ" : "YOUR NAME",
    namePlaceholder: isAZ ? "Adınızı daxil edin" : "Enter your name",
    email: isAZ ? "E-POÇT" : "EMAIL",
    subject: isAZ ? "MÖVZU" : "SUBJECT",
    suggestion: isAZ ? "Təklif" : "Suggestion",
    complaint: isAZ ? "Şikayət" : "Complaint",
    technical: isAZ ? "Texniki problem" : "Technical issue",
    appreciation: isAZ ? "Təşəkkür" : "Appreciation",
    other: isAZ ? "Digər" : "Other",
    message: isAZ ? "MESAJINIZ" : "YOUR MESSAGE",
    messagePlaceholder: isAZ
      ? "Fikrinizi burada yazın..."
      : "Write your message here...",
    send: isAZ ? "Rəyi göndər" : "Send feedback",
    sending: isAZ ? "Göndərilir..." : "Sending...",
    thanks: isAZ ? "Təşəkkür edirik!" : "Thank you!",
    success: isAZ
      ? "Rəyiniz uğurla qəbul edildi. Vaxt ayırdığınız üçün təşəkkürlər!"
      : "Your feedback has been received successfully. Thank you!",
    close: isAZ ? "Bağla" : "Close",
    error: isAZ
      ? "Xəta baş verdi. Yenidən cəhd edin."
      : "Something went wrong. Please try again.",
    footer: isAZ
      ? "Zebra Coffee-nin inkişafına töhfə verdiyiniz üçün təşəkkür edirik."
      : "Thank you for helping Zebra Coffee grow.",
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
        }),
      });

      if (!response.ok) {
        throw new Error("Feedback could not be sent");
      }

      setSuccess(true);
      setName("");
      setEmail("");
      setSubject("Təklif");
      setMessage("");
    } catch {
      setError(t.error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* FLOATING FEEDBACK BUTTON */}
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setSuccess(false);
          setError("");
        }}
        aria-label={t.button}
        aria-expanded={open}
        className="group fixed bottom-24 right-5 z-[80] flex cursor-pointer items-center gap-2.5 overflow-hidden rounded-full border border-[#D9C7B5] bg-[#FBF8F3] py-2 pl-2 pr-4 text-[#34231D] shadow-[0_5px_25px_rgba(52,35,29,0.13)] transition-all duration-500 hover:-translate-y-1 hover:border-[#C8874A] hover:bg-[#C8874A] hover:text-white hover:shadow-[0_0_25px_rgba(200,135,74,0.45)] active:scale-95 sm:bottom-7 sm:right-7"
      >
        {/* Animated message icon */}
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#34231D] text-[#F7F2EA] shadow-inner transition-all duration-500 group-hover:scale-105 group-hover:bg-white group-hover:text-[#80563D]">
          <MessageCircle
            size={20}
            strokeWidth={1.8}
            className="absolute transition-all duration-300 group-hover:scale-110 group-hover:rotate-[-8deg]"
          />

          <span className="absolute flex translate-y-1 items-center gap-[3px] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <span className="h-[3px] w-[3px] animate-bounce rounded-full bg-[#80563D]" />
            <span className="h-[3px] w-[3px] animate-bounce rounded-full bg-[#80563D] [animation-delay:120ms]" />
            <span className="h-[3px] w-[3px] animate-bounce rounded-full bg-[#80563D] [animation-delay:240ms]" />
          </span>
        </span>

        <span className="relative z-10 whitespace-nowrap text-[12px] font-semibold tracking-wide">
          {t.button}
        </span>

        <ArrowUpRight
          size={14}
          className="relative z-10 text-[#A47753] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
        />

        {/* Shine effect */}
        <span className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-[220%]" />
      </button>

      {/* BACKDROP */}
      {open && (
        <div
          className="fixed inset-0 z-[90] bg-black/10 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
        />
      )}

      {/* FEEDBACK PANEL */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.button}
          onClick={(e) => e.stopPropagation()}
          className="fixed bottom-[88px] right-3 z-[100] flex max-h-[calc(100dvh-115px)] w-[calc(100%-24px)] max-w-[390px] flex-col overflow-hidden rounded-[25px] border border-[#E5D9CD] bg-[#FBF8F3] shadow-[0_20px_80px_rgba(40,25,15,0.2)] animate-in slide-in-from-bottom-4 fade-in duration-300 sm:bottom-24 sm:right-7"
        >
          {/* HEADER */}
          <div className="shrink-0 border-b border-[#E9DED3] px-6 pb-5 pt-5">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-[3px]">
                {Array.from({ length: 9 }).map((_, i) => (
                  <span
                    key={i}
                    className="h-[17px] w-[4px] rounded-full bg-[#34231D]"
                    style={{ opacity: i % 2 === 0 ? 1 : 0.35 }}
                  />
                ))}

                <span className="ml-2 text-[10px] font-bold tracking-[0.22em] text-[#80634E]">
                  ZEBRA COFFEE
                </span>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.close}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E5D9CD] text-[#49372D] transition hover:rotate-90 hover:bg-[#EFE7DE]"
              >
                <X size={17} />
              </button>
            </div>

            <h2 className="text-[21px] font-semibold leading-tight text-[#34231D]">
              {t.title}
            </h2>

            <p className="mt-2 max-w-[310px] text-[12px] leading-5 text-[#88796C]">
              {t.description}
            </p>
          </div>

          {/* FORM AREA */}
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
            {success ? (
              <div className="flex flex-col items-center py-10 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#EEE4D8] text-[#80563D]">
                  <CheckCircle2 size={32} strokeWidth={1.5} />
                </div>

                <h3 className="text-xl font-semibold text-[#34231D]">
                  {t.thanks}
                </h3>

                <p className="mt-2 max-w-[260px] text-sm leading-6 text-[#88796C]">
                  {t.success}
                </p>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="mt-6 cursor-pointer rounded-full bg-[#34231D] px-8 py-3 text-sm font-semibold text-white transition hover:bg-[#80563D]"
                >
                  {t.close}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold tracking-wide text-[#49372D]">
                    {t.name}
                  </label>

                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.namePlaceholder}
                    className="w-full rounded-xl border border-[#E5D9CD] bg-white px-4 py-3 text-[13px] text-[#34231D] outline-none transition placeholder:text-[#B5A69A] focus:border-[#A47753] focus:ring-2 focus:ring-[#A47753]/10"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold tracking-wide text-[#49372D]">
                    {t.email}
                  </label>

                  <input
                    required
                    type="email"
                    maxLength={254}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@email.com"
                    className="w-full rounded-xl border border-[#E5D9CD] bg-white px-4 py-3 text-[13px] text-[#34231D] outline-none transition placeholder:text-[#B5A69A] focus:border-[#A47753] focus:ring-2 focus:ring-[#A47753]/10"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold tracking-wide text-[#49372D]">
                    {t.subject}
                  </label>

                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-xl border border-[#E5D9CD] bg-white px-4 py-3 text-[13px] text-[#34231D] outline-none transition focus:border-[#A47753]"
                  >
                    <option value="Təklif">{t.suggestion}</option>
                    <option value="Şikayət">{t.complaint}</option>
                    <option value="Texniki problem">{t.technical}</option>
                    <option value="Təşəkkür">{t.appreciation}</option>
                    <option value="Digər">{t.other}</option>
                  </select>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-[11px] font-semibold tracking-wide text-[#49372D]">
                      {t.message}
                    </label>

                    <span className="text-[10px] text-[#A99A8D]">
                      {message.length}/2000
                    </span>
                  </div>

                  <textarea
                    required
                    minLength={5}
                    maxLength={2000}
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.messagePlaceholder}
                    className="w-full resize-none rounded-xl border border-[#E5D9CD] bg-white px-4 py-3 text-[13px] leading-5 text-[#34231D] outline-none transition placeholder:text-[#B5A69A] focus:border-[#A47753] focus:ring-2 focus:ring-[#A47753]/10"
                  />
                </div>

                {error && (
                  <p className="rounded-xl border border-red-100 bg-red-50 p-3 text-xs text-red-600">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#34231D] py-3.5 text-[13px] font-semibold text-white shadow-md shadow-[#34231D]/10 transition duration-300 hover:bg-[#80563D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send
                    size={15}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />

                  {loading ? t.sending : t.send}
                </button>

                <p className="pb-1 text-center text-[10px] text-[#A99A8D]">
                  {t.footer}
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}