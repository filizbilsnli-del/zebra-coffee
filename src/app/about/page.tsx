"use client";

import { useLanguage } from "@/context/LanguageContext";
import Link from "next/link";
import {
  Coffee,
  Heart,
  Leaf,
  Sparkles,
  MapPin,
  Clock,
  ArrowRight,
  Star,
  Store,
  Phone,
Mail,

} from "lucide-react";

export default function AboutPage() {
  const { language: lang } = useLanguage();
  const isAZ = lang === "AZ";

  const content = {
    EN: {
      label: "OUR STORY",
      title: "More than just coffee.",
      subtitle:
        "A little place for great coffee, good moments, and everyday comfort.",
      introLabel: "WELCOME TO ZEBRA",
      introTitle: "A place to enjoy every moment.",
      intro:
        "We believe that a good cup of coffee can make an ordinary day special. Zebra Coffee brings together carefully prepared drinks, delicious treats, and a welcoming atmosphere. Whether you are meeting friends or enjoying a quiet moment, we are happy to have you here.",
      valuesLabel: "WHAT MAKES US SPECIAL",
      valuesTitle: "The Zebra experience",
      features: [
        {
          icon: Coffee,
          title: "Quality coffee",
          text: "Behind every cup are taste, quality, and attention to detail.",
          image:
            "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1000",
        },
        {
          icon: Heart,
          title: "A welcoming atmosphere",
          text: "A comfortable place to meet friends or enjoy some time for yourself.",
          image:
            "https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=1000",
        },
        {
          icon: Leaf,
          title: "Little pleasures",
          text: "Drinks and treats that bring a little happiness to everyday life.",
          image:
            "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1000",
        },
      ],
      philosophyLabel: "THE ZEBRA COFFEE PHILOSOPHY",
      missionTitle:
        "“Life is not meant to be rushed. Sometimes, you just need to pause, feel the coffee, and enjoy the moment.”",
      mission: "One cup. One moment. One Zebra.",
      branchesLabel: "FIND YOUR ZEBRA",
      branchesTitle: "Visit our branches",
      branchesSubtitle:
        "Two locations in Baku, one place for your favourite coffee.",
      branchHoursLabel: "Opening hours",
      branchHours: "Every day · 09:00–23:00",
      branchOne: "28 May Branch",
      branchTwo: "Gənclik Branch",
      mapButton: "Find on map",
      visitLabel: "WE ARE WAITING FOR YOU",
      visitTitle: "Your next coffee moment belongs at Zebra.",
      visitText:
        "Explore our menu, choose your favourite drink, and share your happy moments with us.",
      menuButton: "Explore our menu",
      footer: "Coffee, taste and comfort.",
    },
    AZ: {
      label: "BİZİ TANIYIN",
      title: "Sadəcə qəhvədən daha artığı.",
      subtitle:
        "Dadlı qəhvə, xoş anlar və gündəlik rahatlıq üçün kiçik bir məkan.",
      introLabel: "ZEBRA COFFEE-YƏ XOŞ GƏLMİSİNİZ",
      introTitle: "Hər anın dadını çıxaracağınız məkan.",
      intro:
        "İnanırıq ki, yaxşı bir fincan qəhvə adi günü xüsusi edə bilər. Zebra Coffee diqqətlə hazırlanan içkiləri, dadlı təamları və rahat atmosferi bir araya gətirir. İstər dostlarınızla görüşün, istər sakit bir an keçirin — sizi burada görməkdən məmnunuq.",
      valuesLabel: "BİZİ FƏRQLƏNDİRƏN",
      valuesTitle: "Zebra təcrübəsi",
      features: [
        {
          icon: Coffee,
          title: "Keyfiyyətli qəhvə",
          text: "Hər fincanın arxasında dad, keyfiyyət və diqqət dayanır.",
          image:
            "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1000",
        },
        {
          icon: Heart,
          title: "Xoş atmosfer",
          text: "Dostlarla görüşmək və ya özünüzə vaxt ayırmaq üçün rahat məkan.",
          image:
            "https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=1000",
        },
        {
          icon: Leaf,
          title: "Kiçik zövqlər",
          text: "Gündəlik həyatınıza xoş anlar qatan içkilər və təamlar.",
          image:
            "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1000",
        },
      ],
      philosophyLabel: "ZEBRA COFFEE FƏLSƏFƏSİ",
      missionTitle:
        "“Həyat tələsmək üçün deyil. Bəzən dayanmaq, qəhvəni hiss etmək və anın dadını çıxarmaq lazımdır.”",
      mission: "Bir fincan. Bir an. Bir Zebra.",
      branchesLabel: "SİZƏ YAXIN ZEBRA",
      branchesTitle: "Filiallarımız",
      branchesSubtitle:
        "Bakıda iki məkan, sevimli qəhvəniz üçün eyni ünvan.",
      branchHoursLabel: "İş saatları",
      branchHours: "Hər gün · 09:00–23:00",
      branchOne: "28 May filialı",
      branchTwo: "Gənclik filialı",
      mapButton: "Xəritədə göstər",
      visitLabel: "SİZİ GÖZLƏYİRİK",
      visitTitle: "Növbəti qəhvə anınız Zebra-da olsun.",
      visitText:
        "Menyumuzla tanış olun, sevimli içkinizi seçin və xoş anlarınızı bizimlə bölüşün.",
      menuButton: "Menyunu kəşf et",
      footer: "Qəhvə, dad və rahatlıq.",
    },
  };

  const t = content[lang];

  const branches = [
    {
      name: t.branchOne,
      image:
        "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1000",
      map: "https://www.google.com/maps/search/?api=1&query=28+May+Baku+Azerbaijan",
      number: "01",
    },
    {
      name: t.branchTwo,
      image:
        "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1000",
      map: "https://www.google.com/maps/search/?api=1&query=Ganjlik+Baku+Azerbaijan",
      number: "02",
    },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#faf7f1] pb-28 text-[#493629]">
{/* HERO */}
<section className="relative overflow-hidden bg-[#F1EAE1]">
  <div className="mx-auto grid w-full max-w-[1320px] items-center gap-10 px-6 py-12 sm:px-8 md:grid-cols-2 md:gap-14 md:px-12 md:py-16 lg:px-16">

    {/* TEXT */}
    <div className="relative z-10 max-w-xl">
      <div className="mb-6 flex items-center gap-3">
        <span className="h-px w-10 bg-[#9B7257]" />
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#80563D]">
          {t.label}
        </span>
      </div>

      <h1 className="font-serif text-4xl leading-[1.15] tracking-tight text-[#34231D] sm:text-5xl lg:text-[58px]">
        {t.title}
      </h1>

      <p className="mt-6 max-w-md text-base leading-8 text-[#59463A] md:text-[17px]">
        {t.subtitle}
      </p>

      <div className="mt-8 flex items-center gap-4">
        <span className="h-px w-10 bg-[#A17B60]" />
        <span className="font-serif text-base italic text-[#80563D] sm:text-lg">
          {lang === "AZ"
            ? "Hər fincanda kiçik bir xoşbəxtlik."
            : "A little happiness in every cup."}
        </span>
      </div>
    </div>

    {/* IMAGE */}
    <div className="relative mx-auto w-full max-w-[570px]">
      <div className="absolute -right-3 -top-3 h-full w-full rounded-[24px] border border-[#C8B29F] sm:-right-4 sm:-top-4" />

      <div className="relative h-[350px] overflow-hidden rounded-[22px] shadow-xl sm:h-[430px] md:h-[490px]">
        <img
          src="https://images.pexels.com/photos/30218904/pexels-photo-30218904.jpeg?auto=compress&cs=tinysrgb&w=1600"
          alt="Barista preparing coffee in a warm coffee shop"
          className="h-full w-full object-cover object-center"
        />
      </div>
    </div>

  </div>
</section>
      {/* INTRODUCTION */}
      <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 py-12 md:grid-cols-2 md:px-8 md:py-16">
        <div className="group relative">
          <div className="absolute -bottom-3 -right-3 h-full w-full rounded-[2rem] bg-[#e9ddce]" />

          <div className="relative overflow-hidden rounded-[2rem]">
            <img
              src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1100"
              alt="Coffee being prepared"
              className="h-[350px] w-full object-cover transition duration-700 group-hover:scale-105 md:h-[440px]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

            <div className="absolute bottom-7 left-7 text-white">
              <p className="text-3xl font-bold tracking-[0.15em]">
                ZEBRA.
              </p>
              <p className="mt-1 text-xs tracking-[0.3em]">
                COFFEE & MOMENTS
              </p>
            </div>
          </div>
        </div>

        <div className="md:pl-5">
          <p className="mb-4 text-xs font-bold tracking-[0.2em] text-[#b78355]">
            {t.introLabel}
          </p>

          <h2 className="text-3xl font-semibold leading-tight md:text-5xl">
            {t.introTitle}
          </h2>

          <p className="mt-6 text-base leading-8 text-[#806b5b]">
            {t.intro}
          </p>

          <div className="mt-8 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e9ddce] text-[#76523c]">
              <Star size={20} />
            </div>
            <p className="text-sm font-semibold tracking-wide">
              ZEBRA COFFEE
            </p>
          </div>
        </div>
      </section>

      {/* VALUES WITH IMAGES */}
      <section className="bg-[#f1e9df] px-5 py-16 md:px-10 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <p className="mb-3 text-xs font-bold tracking-[0.25em] text-[#b78355]">
              {t.valuesLabel}
            </p>

            <h2 className="text-3xl font-semibold md:text-5xl">
              {t.valuesTitle}
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {t.features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <article
                  key={index}
                  className="group relative min-h-[360px] overflow-hidden rounded-[2rem] shadow-lg"
                >
                  <img
                    src={feature.image}
                    alt={feature.title}
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#21150f]/90 via-[#21150f]/30 to-transparent" />

                  <div className="absolute left-7 top-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-white backdrop-blur-md">
                    <Icon size={27} strokeWidth={1.7} />
                  </div>

                  <div className="absolute bottom-0 p-7 text-white">
                    <span className="mb-3 block text-xs font-bold tracking-[0.25em] text-[#e7bd91]">
                      0{index + 1}
                    </span>

                    <h3 className="text-2xl font-semibold">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-white/80">
                      {feature.text}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* PHILOSOPHY */}
      <section className="relative isolate flex min-h-[440px] items-center justify-center overflow-hidden px-5 py-24 text-center">
        <img
          src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1800"
          alt="A warm coffee moment"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />

        <div className="absolute inset-0 -z-10 bg-[#24180f]/65" />

        <div className="mx-auto max-w-4xl text-white">
          <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-white/10 text-[#e6bd91] backdrop-blur-sm">
            <Heart size={28} />
          </div>

          <p className="mb-6 text-xs font-bold tracking-[0.3em] text-[#e6bd91]">
            {t.philosophyLabel}
          </p>

          <h2 className="text-3xl font-semibold leading-relaxed md:text-5xl md:leading-[1.4]">
            {t.missionTitle}
          </h2>

          <div className="mx-auto my-8 h-px w-20 bg-[#d4a77a]" />

          <p className="text-lg font-semibold tracking-[0.12em] text-[#f0d4b5]">
            {t.mission}
          </p>
        </div>
      </section>

      {/* BRANCHES */}
      <section className="bg-[#f1e9df] px-5 py-16 md:px-10 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 text-center">
            <p className="mb-3 text-xs font-bold tracking-[0.25em] text-[#b78355]">
              {t.branchesLabel}
            </p>

            <h2 className="text-3xl font-semibold md:text-5xl">
              {t.branchesTitle}
            </h2>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#8e7461]">
              {t.branchesSubtitle}
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {branches.map((branch) => (
              <article
                key={branch.number}
                className="group overflow-hidden rounded-[2rem] border border-[#e6d9ca] bg-[#faf7f1] shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={branch.image}
                    alt={branch.name}
                    className="h-72 w-full object-cover transition duration-700 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                  <span className="absolute left-6 top-6 rounded-full bg-white/90 px-4 py-2 text-xs font-bold tracking-widest text-[#76523c]">
                    {branch.number}
                  </span>

                  <h3 className="absolute bottom-6 left-7 text-3xl font-semibold text-white">
                    {branch.name}
                  </h3>
                </div>

                <div className="p-7">
                  <div className="mb-6 flex items-center gap-3 text-[#8e7461]">
                    <Clock size={21} className="text-[#b78355]" />
                    <div>
                      <p className="text-xs font-semibold text-[#b78355]">
                        {t.branchHoursLabel}
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {t.branchHours}
                      </p>
                    </div>
                  </div>

                  <a
                    href={branch.map}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 rounded-full bg-[#553b2c] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#76533c]"
                  >
                    <MapPin size={17} />
                    {t.mapButton}
                    <ArrowRight size={17} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
{/* CONTACT SECTION */}
<section className="bg-[#faf7f1] px-5 py-16 md:px-10 md:py-20">
  <div className="mx-auto max-w-6xl">
    <div className="mb-12 text-center">
      <p className="mb-3 text-xs font-bold tracking-[0.25em] text-[#b78355]">
        {isAZ ? "ƏLAQƏ SAXLAYIN" : "GET IN TOUCH"}
      </p>

      <h2 className="text-3xl font-semibold md:text-5xl">
        {isAZ ? "Sizinlə əlaqə saxlamağa şad olarıq." : "We would love to hear from you."}
      </h2>

      <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#8e7461]">
        {isAZ
          ? "Suallarınız və təklifləriniz üçün bizimlə əlaqə saxlayın."
          : "Contact us for your questions, suggestions or feedback."}
      </p>
    </div>

    <div className="mx-auto grid max-w-3xl gap-6 sm:grid-cols-2">
      <a
        href="tel:+994519271448"
        className="group rounded-[2rem] border border-[#e6d9ca] bg-white p-8 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
      >
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f1e9df] text-[#80563D] transition group-hover:bg-[#80563D] group-hover:text-white">
          <Phone size={27} />
        </div>
        <h3 className="text-lg font-bold">
          {isAZ ? "Telefon" : "Phone"}
        </h3>
        <p className="mt-3 text-sm text-[#8e7461]">+994 51 927 14 48</p>
      </a>

      <a
        href="mailto:shopcoffee@gmail.com"
        className="group rounded-[2rem] border border-[#e6d9ca] bg-white p-8 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
      >
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f1e9df] text-[#80563D] transition group-hover:bg-[#80563D] group-hover:text-white">
          <Mail size={27} />
        </div>
        <h3 className="text-lg font-bold">E-mail</h3>
        <p className="mt-3 break-all text-sm text-[#8e7461]">
          shopcoffee@gmail.com
        </p>
      </a>

      
    </div>
  </div>
</section>
      {/* FINAL VISIT SECTION */}
      <section className="relative isolate mx-auto my-16 flex min-h-[430px] w-[calc(100%-2.5rem)] max-w-7xl items-center justify-center overflow-hidden rounded-[2rem] px-6 py-20 text-center text-white md:my-20 md:px-12">
        <img
          src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1800"
          alt="Freshly prepared coffee"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#21150f]/85 via-[#21150f]/65 to-[#21150f]/50" />

        <div className="mx-auto max-w-3xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-white/10 text-[#e6bd91] backdrop-blur-sm">
            <Store size={29} />
          </div>

          <p className="mt-7 text-xs font-bold tracking-[0.3em] text-[#e6bd91]">
            {t.visitLabel}
          </p>

          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-semibold leading-tight md:text-5xl">
            {t.visitTitle}
          </h2>

          <p className="mx-auto mt-5 max-w-lg text-sm leading-8 text-white/80 md:text-base">
            {t.visitText}
          </p>

          <Link
            href="/menu"
            className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#f3e7d8] px-8 py-4 text-sm font-bold text-[#553b2c] transition hover:-translate-y-1 hover:bg-white"
          >
            {t.menuButton}
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

    
    </main>
  );
}