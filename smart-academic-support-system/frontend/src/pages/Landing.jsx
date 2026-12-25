import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Compass,
  LibraryBig,
  MessageSquareHeart,
  Repeat2,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";

const ArrowBadge = () => (
  <span
    aria-hidden="true"
    className="ml-2 sm:ml-3 flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full border-[1.75px] border-[#2A2A28] text-[#2A2A28] transition-transform duration-150 group-hover:translate-x-0.5"
  >
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
      <path
        d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
        stroke="#2A2A28"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </span>
);

const SparkBurst = () => (
  <svg
    aria-hidden="true"
    width="36"
    height="32"
    viewBox="0 0 36 32"
    fill="none"
    className="absolute right-6 top-6 text-charcoal transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
  >
    <path
      d="M8 14L14 4M18 18L28 10M22 26L33 24"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
  </svg>
);

const HeroIllustration = () => (
  <svg
    viewBox="0 0 640 420"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full max-w-[340px] sm:max-w-[520px] lg:max-w-[600px] h-auto select-none"
    aria-hidden="true"
  >
    {/* Grounded shadow */}
    <ellipse cx="330" cy="392" rx="255" ry="18" fill="#6BB63F" />

    {/* Floating paper plane */}
    <g transform="translate(80, 56) rotate(-14)">
      <path
        d="M0 24L58 0L40 48L26 30L0 24Z"
        fill="#FFFFFF"
        stroke="#2A2A28"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M58 0L26 30L28 46L40 34" fill="#F5E01A" stroke="#2A2A28" strokeWidth="3" strokeLinejoin="round" />
    </g>
    <path
      d="M28 124C52 108 66 98 84 86"
      stroke="#2A2A28"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeDasharray="6 8"
      opacity="0.55"
    />

    {/* Floating lightbulb idea */}
    <g transform="translate(476, 30)">
      <circle cx="34" cy="34" r="30" fill="#F5E01A" opacity="0.45" />
      <path
        d="M34 10C21 10 12 20 12 32C12 40 17 46 23 50V57H45V50C51 46 56 40 56 32C56 20 47 10 34 10Z"
        fill="#F5E01A"
        stroke="#2A2A28"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <rect x="24" y="57" width="20" height="8" rx="3" fill="#FFFFFF" stroke="#2A2A28" strokeWidth="3" />
      <path d="M29 36C31 32 37 32 39 36M34 36V48" stroke="#2A2A28" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M34 0V-5M62 12L67 8M6 12L1 8M67 34H73" stroke="#2A2A28" strokeWidth="3" strokeLinecap="round" />
    </g>

    {/* Lilac sparkle star */}
    <path
      d="M242 40L248 56L264 62L248 68L242 84L236 68L220 62L236 56L242 40Z"
      fill="#E8C4FF"
      stroke="#2A2A28"
      strokeWidth="3"
      strokeLinejoin="round"
    />

    {/* Stack of books on left */}
    <g transform="translate(68, 250)">
      <rect x="0" y="96" width="168" height="36" rx="10" fill="#6EC1FF" stroke="#2A2A28" strokeWidth="3.5" />
      <path d="M18 106H142" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      <rect x="14" y="120" width="52" height="5" rx="2.5" fill="#2A2A28" opacity="0.25" />

      <rect x="16" y="60" width="150" height="36" rx="10" fill="#FF7A5C" stroke="#2A2A28" strokeWidth="3.5" />
      <path d="M34 72H144" stroke="#F5E01A" strokeWidth="4" strokeLinecap="round" />
      <rect x="128" y="84" width="22" height="14" fill="#FFFFFF" stroke="#2A2A28" strokeWidth="2.5" />

      <rect x="8" y="24" width="144" height="36" rx="10" fill="#E8C4FF" stroke="#2A2A28" strokeWidth="3.5" />
      <path d="M26 36H128" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      <circle cx="122" cy="48" r="4" fill="#2A2A28" opacity="0.3" />

      <path
        d="M52 24V-4L64 6L76 -4V24"
        fill="#F5E01A"
        stroke="#2A2A28"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </g>

    {/* Main Laptop / Study Hub preview */}
    <g transform="translate(186, 128)">
      <rect x="24" y="0" width="320" height="216" rx="20" fill="#FFFFFF" stroke="#2A2A28" strokeWidth="4" />
      <rect x="24" y="0" width="320" height="36" rx="20" fill="#F5F1E6" stroke="#2A2A28" strokeWidth="4" />
      <rect x="24" y="20" width="320" height="16" fill="#F5F1E6" />
      <line x1="24" y1="36" x2="344" y2="36" stroke="#2A2A28" strokeWidth="3.5" />
      <circle cx="48" cy="18" r="5" fill="#FF7A5C" stroke="#2A2A28" strokeWidth="2" />
      <circle cx="68" cy="18" r="5" fill="#F5E01A" stroke="#2A2A28" strokeWidth="2" />
      <circle cx="88" cy="18" r="5" fill="#8BD35F" stroke="#2A2A28" strokeWidth="2" />

      <rect x="44" y="54" width="128" height="72" rx="14" fill="#E8C4FF" stroke="#2A2A28" strokeWidth="3" />
      <rect x="58" y="68" width="60" height="8" rx="4" fill="#2A2A28" />
      <rect x="58" y="84" width="94" height="7" rx="3.5" fill="#2A2A28" opacity="0.28" />
      <rect x="58" y="99" width="76" height="14" rx="7" fill="#FFFFFF" stroke="#2A2A28" strokeWidth="2.5" />
      <rect x="62" y="103" width="46" height="6" rx="3" fill="#8BD35F" />

      <rect x="186" y="54" width="138" height="140" rx="14" fill="#F5E01A" stroke="#2A2A28" strokeWidth="3" />
      <rect x="200" y="68" width="84" height="8" rx="4" fill="#2A2A28" />

      <rect x="200" y="88" width="18" height="18" rx="5" fill="#8BD35F" stroke="#2A2A28" strokeWidth="2.5" />
      <path d="M204.5 97L208 100.5L214 93.5" stroke="#2A2A28" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="226" y="93" width="82" height="8" rx="4" fill="#2A2A28" opacity="0.8" />

      <rect x="200" y="116" width="18" height="18" rx="5" fill="#8BD35F" stroke="#2A2A28" strokeWidth="2.5" />
      <path d="M204.5 125L208 128.5L214 121.5" stroke="#2A2A28" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="226" y="121" width="70" height="8" rx="4" fill="#2A2A28" opacity="0.8" />

      <rect x="200" y="144" width="18" height="18" rx="5" fill="#FFFFFF" stroke="#2A2A28" strokeWidth="2.5" />
      <rect x="226" y="149" width="80" height="8" rx="4" fill="#2A2A28" opacity="0.4" />

      <rect x="44" y="138" width="128" height="56" rx="14" fill="#6EC1FF" stroke="#2A2A28" strokeWidth="3" />
      <circle cx="66" cy="166" r="11" fill="#FFFFFF" stroke="#2A2A28" strokeWidth="2.5" />
      <circle cx="66" cy="164" r="2.2" fill="#2A2A28" />
      <rect x="86" y="156" width="72" height="7" rx="3.5" fill="#2A2A28" />
      <rect x="86" y="170" width="52" height="7" rx="3.5" fill="#2A2A28" opacity="0.45" />

      <path
        d="M0 216H368L348 242C344 247 338 250 330 250H38C30 250 24 247 20 242L0 216Z"
        fill="#E8C4FF"
        stroke="#2A2A28"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <rect x="148" y="216" width="72" height="10" rx="5" fill="#2A2A28" />
    </g>

    {/* Coffee mug on right */}
    <g transform="translate(520, 306)">
      <path
        d="M52 24C64 24 68 32 68 40C68 48 64 56 52 56"
        stroke="#2A2A28"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="0" y="14" width="54" height="58" rx="12" fill="#FF7A5C" stroke="#2A2A28" strokeWidth="3.5" />
      <rect x="0" y="14" width="54" height="14" rx="7" fill="#FFFFFF" stroke="#2A2A28" strokeWidth="3" />
      <path d="M18 4C18 -2 23 -6 23 -12M34 4C34 -2 39 -6 39 -12" stroke="#2A2A28" strokeWidth="2.8" strokeLinecap="round" />
    </g>

    {/* Graduation cap badge */}
    <g transform="translate(120, 140) rotate(-10)">
      <circle cx="38" cy="38" r="34" fill="#FFFFFF" stroke="#2A2A28" strokeWidth="3.5" />
      <path d="M16 36L38 25L60 36L38 47L16 36Z" fill="#6EC1FF" stroke="#2A2A28" strokeWidth="3" strokeLinejoin="round" />
      <path d="M25 41V50C25 50 31 55 38 55C45 55 51 50 51 50V41" fill="#F5E01A" stroke="#2A2A28" strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M58 37V51" stroke="#2A2A28" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="58" cy="53" r="3" fill="#FF7A5C" stroke="#2A2A28" strokeWidth="2" />
    </g>
  </svg>
);

const FooterIllustration = () => (
  <svg
    viewBox="0 0 320 230"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="h-44 w-auto sm:h-52 md:h-60 select-none"
    aria-hidden="true"
  >
    <ellipse cx="160" cy="212" rx="126" ry="11" fill="#DFC90E" />
    <path
      d="M52 44L56 56L68 60L56 64L52 76L48 64L36 60L48 56L52 44Z"
      fill="#FFFFFF"
      stroke="#2A2A28"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <g transform="translate(86, 40) rotate(5)">
      <path
        d="M80 24C58 10 30 8 8 22V104C30 92 58 94 80 108V24Z"
        fill="#FFFFFF"
        stroke="#2A2A28"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M80 24C102 10 130 8 152 22V104C130 92 102 94 80 108V24Z"
        fill="#E8C4FF"
        stroke="#2A2A28"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M24 42H64M24 58H62M24 74H54" stroke="#2A2A28" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      <path d="M96 42H136M96 58H134M96 74H122" stroke="#2A2A28" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      <path d="M114 14V44L122 36L130 44V14" fill="#FF7A5C" stroke="#2A2A28" strokeWidth="2.8" strokeLinejoin="round" />
    </g>
    <g transform="translate(56, 152)">
      <rect x="0" y="28" width="208" height="30" rx="9" fill="#8BD35F" stroke="#2A2A28" strokeWidth="3.5" />
      <path d="M20 42H154" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      <rect x="22" y="0" width="168" height="28" rx="9" fill="#6EC1FF" stroke="#2A2A28" strokeWidth="3.5" />
      <path d="M40 14H136" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
    </g>
    <g transform="translate(244, 52) rotate(-18)">
      <path
        d="M0 18L46 0L32 38L20 24L0 18Z"
        fill="#FFFFFF"
        stroke="#2A2A28"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </g>
  </svg>
);

const FEATURES = [
  {
    title: "Smart Library",
    bg: "bg-[#E8C4FF]",
    icon: LibraryBig,
    description:
      "Search the catalog by topic, author, or category. Check availability, request issues, renew loans, join waitlists, and get overdue fine alerts.",
    quote: "“Every book you need, right when you need it.”",
  },
  {
    title: "Skill Roadmaps",
    bg: "bg-[#F5E01A]",
    icon: Target,
    description:
      "Turn any subject into a structured Beginner, Intermediate, and Advanced plan with curated courses, playlists, docs, practice sites, and projects.",
    quote: "“One small milestone at a time beats cramming.”",
  },
  {
    title: "AI Study Coach",
    bg: "bg-[#6EC1FF]",
    icon: Compass,
    description:
      "Get personalized book recommendations shaped by your reading history, interests, ratings, favorite authors, and topics — plus instant study help.",
    quote: "“A smart nudge toward the exact resource that clicks.”",
  },
  {
    title: "Study Circles",
    bg: "bg-[#98E8A8]",
    icon: Users,
    description:
      "Join groups around the subjects you are learning, discuss concepts in circle chat, and upvote the most helpful study links together.",
    quote: "“Studying feels lighter when you don’t go it alone.”",
  },
  {
    title: "Peer Book Sharing",
    bg: "bg-[#FFB899]",
    icon: Repeat2,
    description:
      "List textbooks you have finished, discover copies shared by fellow students across campus, and manage borrow requests in one place.",
    quote: "“Good books shouldn’t collect dust after finals.”",
  },
  {
    title: "Admin & Reports",
    bg: "bg-[#FF9EC6]",
    icon: ShieldCheck,
    description:
      "Manage inventory, approve requests, record returns, track overdue risks and fines, and export visual campus reading reports anytime.",
    quote: "“Clear operations so students stay focused.”",
  },
];

const STEPS = [
  {
    num: "01",
    bg: "bg-[#F5E01A]",
    title: "Discover & borrow",
    copy: "Search books, check live shelf availability, reserve waitlisted titles, or pick from tailored recommendations.",
    icon: BookOpen,
  },
  {
    num: "02",
    bg: "bg-[#8BD35F]",
    title: "Follow a roadmap",
    copy: "Generate a step-by-step learning path for any skill with free resources and tick off milestones as you grow.",
    icon: Sparkles,
  },
  {
    num: "03",
    bg: "bg-[#6EC1FF]",
    title: "Collaborate & stay on track",
    copy: "Get due-date alerts, team up inside study circles, and swap textbooks with classmates across campus.",
    icon: MessageSquareHeart,
  },
];

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen flex flex-col bg-[#F5F1E6] text-[#2A2A28] font-sans overflow-x-clip selection:bg-[#F5E01A] selection:text-[#2A2A28]"
      style={{ backgroundColor: "#F5F1E6" }}
    >
      {/* Floating Pill Navbar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-2.5 sm:px-4 pt-2.5 sm:pt-5 pb-1.5">
        <nav
          aria-label="Primary"
          className="pointer-events-auto relative mx-auto flex h-[56px] sm:h-[76px] max-w-[1200px] items-center justify-between gap-2 rounded-full border-2 border-[#2A2A28] bg-white/95 px-2.5 sm:px-6 md:px-8 shadow-[0_10px_28px_rgba(42,42,40,0.14)] backdrop-blur-md"
        >
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group flex shrink-0 items-center gap-2 sm:gap-3 rounded-full py-1 transition-transform duration-200 hover:scale-[1.03]"
          >
            <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-[#F5E01A] text-[#2A2A28] border-2 border-[#2A2A28] shadow-[2px_2px_0px_#2A2A28] transition-transform duration-200 group-hover:-rotate-6">
              <BookOpen className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.5} />
            </div>
            <span className="font-hand text-[17px] sm:text-[26px] font-extrabold tracking-tight leading-none text-[#2A2A28]">
              Campus
              <span className="relative inline-block ml-0.5 px-1 sm:px-1.5 py-0.5 -rotate-1 rounded-md sm:rounded-lg bg-[#8BD35F] border-2 border-[#2A2A28] shadow-[2px_2px_0px_#2A2A28]">
                Shelf
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => navigate("/login")}
            className="group inline-flex h-9 sm:h-12 md:h-[50px] shrink-0 items-center justify-between rounded-full bg-[#8BD35F] pl-3.5 pr-1.5 sm:pl-6 sm:pr-3 text-xs sm:text-sm md:text-[15px] font-bold text-[#2A2A28] transition-all duration-150 hover:brightness-95 active:scale-[0.98]"
          >
            <span>Log in</span>
            <ArrowBadge />
          </button>
        </nav>
      </header>

      <main className="flex-1">
        {/* HERO — Full-bleed Bright Green */}
        <section
          className="relative flex flex-col justify-between overflow-hidden bg-[#8BD35F] lg:min-h-[100svh]"
          style={{
            backgroundColor: "#8BD35F",
            backgroundImage:
              "radial-gradient(circle at 18% 20%, rgba(245, 224, 26, 0.28) 0%, transparent 42%), radial-gradient(circle at 82% 28%, rgba(232, 196, 255, 0.3) 0%, transparent 40%)",
          }}
        >
          <div aria-hidden="true" className="h-[84px] sm:h-[104px] shrink-0" />

          <div className="relative mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-center px-4 sm:px-6 pt-4 sm:pt-8 pb-4 lg:py-10">
            <div className="relative z-20 max-w-[820px]">
              <h1
                className="font-hand text-[30px] leading-[1.08] font-extrabold tracking-[-0.03em] sm:text-[48px] lg:text-[58px] text-[#2A2A28]"
                style={{ fontFamily: '"Shantell Sans", Inter, cursive, sans-serif' }}
              >
                <span className="sm:whitespace-nowrap">
                  Smart academic{" "}
                  <span className="relative inline-block">
                    support
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 240 18"
                      fill="none"
                      preserveAspectRatio="none"
                      className="absolute -bottom-1.5 sm:-bottom-2 left-0 h-2.5 sm:h-3 w-full"
                    >
                      <path
                        d="M4 12C58 4 148 3 236 11"
                        stroke="#F5E01A"
                        strokeWidth="6.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </span>
                <br />
                in one calm hub
              </h1>

              <p
                className="mt-3.5 sm:mt-6 max-w-[44ch] text-[15px] sm:text-[18px] font-medium leading-[1.5] text-[#2A2A28] [text-wrap:pretty]"
                style={{ fontFamily: "Inter, system-ui, sans-serif" }}
              >
                A smart campus library, personalized book recommendations, guided skill roadmaps, and peer learning built for university students and librarians.
              </p>

              {/* Single clean primary CTA + explore anchor */}
              <div className="mt-5 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => navigate("/login", { state: { prefill: "student" } })}
                  className="group inline-flex h-12 md:h-[52px] items-center justify-between rounded-full bg-[#F5E01A] pl-6 pr-3 text-sm md:text-[15px] font-bold text-[#2A2A28] transition-all duration-150 hover:brightness-95 active:scale-[0.98]"
                  style={{ fontFamily: "Inter, system-ui, sans-serif" }}
                >
                  <span>Explore Student Hub</span>
                  <ArrowBadge />
                </button>

                <a
                  href="#features"
                  className="inline-flex h-12 items-center px-2 text-sm md:text-[15px] font-bold text-[#2A2A28] underline decoration-2 underline-offset-4 hover:opacity-75 transition-opacity"
                  style={{ fontFamily: "Inter, system-ui, sans-serif" }}
                >
                  See what’s inside
                </a>

                <span
                  className="inline-flex items-center gap-1.5 -rotate-3 font-script text-[26px] sm:text-[30px] font-bold leading-none text-[#2A2A28] select-none pl-1"
                  style={{ fontFamily: "Caveat, cursive, sans-serif" }}
                >
                  <svg width="24" height="18" viewBox="0 0 24 18" fill="none" aria-hidden="true">
                    <path
                      d="M22 4C15 2 8 6 3 11M3 11L9 12M3 11L5 5"
                      stroke="#2A2A28"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>zero clutter!</span>
                </span>
              </div>

              {/* White highlight stat cards with blue numbers */}
              <div className="mt-6 sm:mt-8 grid grid-cols-2 sm:flex sm:flex-wrap gap-3" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>
                <div className="rounded-[18px] sm:rounded-[20px] bg-white px-4 sm:px-5 py-3 shadow-[0_8px_24px_rgba(42,42,40,0.08)] transition-transform duration-200 hover:-translate-y-0.5">
                  <div className="text-[24px] sm:text-[32px] leading-none font-extrabold tracking-tight text-[#0369A1] tabular-nums">
                    6-in-1
                  </div>
                  <p className="mt-1 text-[11px] sm:text-xs font-bold text-[#2A2A28]">
                    academic workflows
                  </p>
                </div>

                <div className="rounded-[18px] sm:rounded-[20px] bg-white px-4 sm:px-5 py-3 shadow-[0_8px_24px_rgba(42,42,40,0.08)] transition-transform duration-200 hover:-translate-y-0.5">
                  <div className="text-[24px] sm:text-[32px] leading-none font-extrabold tracking-tight text-[#0369A1] tabular-nums">
                    3 Stages
                  </div>
                  <p className="mt-1 text-[11px] sm:text-xs font-bold text-[#2A2A28]">
                    guided skill roadmaps
                  </p>
                </div>
              </div>
            </div>

            {/* Hero Editorial Illustration */}
            <div className="relative z-10 mt-6 -mb-1 flex justify-center lg:mt-0 lg:mb-0 lg:pointer-events-none lg:absolute lg:right-[-16px] lg:bottom-2 lg:w-[50%] lg:max-w-[560px] lg:justify-end">
              <div className="w-full max-w-[320px] sm:max-w-[460px] lg:max-w-none flex justify-center lg:justify-end">
                <HeroIllustration />
              </div>
            </div>
          </div>

          {/* 3-Layer Animated Waves: Green -> Lilac -> Yellow -> Cream */}
          <div aria-hidden="true" className="relative z-20 mt-auto h-12 sm:h-16 md:h-[72px] w-full shrink-0 overflow-hidden">
            <svg
              viewBox="0 0 2880 72"
              preserveAspectRatio="none"
              className="animate-wave-slower absolute bottom-0 left-0 h-full w-[200%] will-change-transform"
            >
              <path
                d="M0 62C75 34 150 32 225 50C295 26 385 26 455 48C525 22 615 24 685 48C765 20 865 22 940 46C1015 20 1110 22 1185 46C1260 22 1355 24 1440 46C1515 34 1590 32 1665 50C1735 26 1825 26 1895 48C1965 22 2055 24 2125 48C2205 20 2305 22 2380 46C2455 20 2550 22 2625 46C2700 22 2795 24 2880 46V72H0V62Z"
                fill="#E8C4FF"
              />
            </svg>
            <svg
              viewBox="0 0 2880 72"
              preserveAspectRatio="none"
              className="animate-wave-reverse absolute bottom-0 left-0 h-full w-[200%] will-change-transform"
            >
              <path
                d="M90 68C180 40 275 42 360 62C440 42 530 44 610 68H90ZM1530 68C1620 40 1715 42 1800 62C1880 42 1970 44 2050 68H1530Z"
                fill="#F5E01A"
                opacity="0.95"
              />
            </svg>
            <svg
              viewBox="0 0 2880 72"
              preserveAspectRatio="none"
              className="animate-wave-slow absolute bottom-0 left-0 h-full w-[200%] will-change-transform"
            >
              <path
                d="M0 68C85 48 175 48 260 64C345 46 435 46 520 62C605 44 695 44 780 62C865 44 955 44 1040 62C1125 44 1215 44 1300 62C1360 50 1405 52 1440 60C1525 48 1615 48 1700 64C1785 46 1875 46 1960 62C2045 44 2135 44 2220 62C2305 44 2395 44 2480 62C2565 44 2655 44 2740 62C2800 50 2845 52 2880 60V72H0V68Z"
                fill="#F5F1E6"
              />
            </svg>
          </div>
        </section>

        {/* FEATURES — 6 Solid Saturated Pastel Cards on Warm Cream */}
        <section
          id="features"
          className="bg-[#F5F1E6] pt-12 pb-10 md:pt-16 md:pb-12"
          style={{ backgroundColor: "#F5F1E6" }}
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="mb-8 md:mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div>
                <span className="inline-block -rotate-1 font-script text-[27px] font-bold text-charcoal leading-none">
                  everything students &amp; librarians need
                </span>
                <h2 className="mt-1.5 font-hand text-[32px] sm:text-[42px] leading-[1.08] font-extrabold tracking-[-0.025em] text-charcoal">
                  Built for real campus life
                </h2>
              </div>
              <p className="max-w-[38ch] text-sm sm:text-[15px] font-medium text-charcoal-soft leading-relaxed">
                From issuing textbooks to mastering new skills, every workflow connects seamlessly in one platform.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:gap-6 md:grid-cols-3">
              {FEATURES.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className={`group relative flex flex-col justify-between rounded-[28px] border-2 border-charcoal/10 p-6 md:p-7 text-charcoal transition-all duration-250 hover:-translate-y-1 hover:shadow-float ${item.bg}`}
                  >
                    <SparkBurst />

                    <div>
                      <div className="flex items-center gap-4 pr-8">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] bg-white text-charcoal border-2 border-charcoal/15 shadow-float transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:-rotate-3">
                          <Icon className="h-6 w-6" strokeWidth={2.2} />
                        </div>
                        <h3 className="font-hand text-[23px] leading-[1.12] font-extrabold tracking-[-0.02em] text-charcoal [text-wrap:balance]">
                          {item.title}
                        </h3>
                      </div>

                      <p className="mt-4 text-[14.5px] font-medium leading-[1.58] text-charcoal/90 [text-wrap:pretty]">
                        {item.description}
                      </p>
                    </div>

                    <p className="mt-5 border-t border-charcoal/15 pt-4 font-script text-[23px] leading-[1.2] font-bold text-charcoal [text-wrap:pretty]">
                      {item.quote}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS — Seamless Warm Cream Band with Saturated Step Cards */}
        <section
          id="how-it-works"
          className="relative bg-[#F5F1E6] py-10 md:py-14"
          style={{ backgroundColor: "#F5F1E6" }}
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
              <div>
                <span className="inline-block -rotate-1 font-script text-[26px] font-bold text-charcoal leading-none">
                  simple from day one
                </span>
                <h2 className="mt-1.5 font-hand text-[32px] sm:text-[40px] font-extrabold tracking-[-0.025em] text-charcoal leading-[1.08]">
                  How it works
                </h2>
              </div>
              <p className="max-w-[36ch] text-sm sm:text-[15px] font-medium text-charcoal/85 leading-relaxed">
                Three clear stages that turn a crowded semester into steady, visible progress.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:gap-6 md:grid-cols-3">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className={`rounded-[26px] border-2 border-charcoal p-6 shadow-float flex flex-col gap-3.5 transition-transform duration-200 hover:-translate-y-1 ${step.bg}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-charcoal bg-white font-mono text-xs font-bold text-charcoal">
                        {step.num}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/80 text-charcoal">
                        <Icon className="h-5 w-5" strokeWidth={2.2} />
                      </div>
                    </div>
                    <h3 className="font-hand text-[22px] font-extrabold text-charcoal leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-sm font-medium text-charcoal/90 leading-relaxed">
                      {step.copy}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

      </main>

      {/* LAYERED WAVE FOOTER + SUNSHINE YELLOW CTA BAND */}
      <footer className="relative bg-[#F5F1E6] pt-4 md:pt-8" style={{ backgroundColor: "#F5F1E6" }}>
        <div className="relative z-10 h-32 w-full overflow-hidden md:h-40" aria-hidden="true">
          {/* Pink / Lilac moving wave (back) */}
          <svg
            viewBox="0 0 2880 140"
            preserveAspectRatio="none"
            className="animate-wave-slower absolute bottom-0 left-0 h-full w-[200%] will-change-transform"
          >
            <path
              d="M0 48 C180 78 360 18 540 48 C720 78 900 18 1080 48 C1260 78 1350 32 1440 48 C1620 78 1800 18 1980 48 C2160 78 2340 18 2520 48 C2700 78 2790 32 2880 48 L2880 140 L0 140 Z"
              fill="#E8C4FF"
            />
          </svg>

          {/* Green moving wave (middle, reverse direction) */}
          <svg
            viewBox="0 0 2880 140"
            preserveAspectRatio="none"
            className="animate-wave-reverse absolute bottom-0 left-0 h-full w-[200%] will-change-transform"
          >
            <path
              d="M0 68 C180 96 360 40 540 68 C720 96 900 40 1080 68 C1260 96 1350 54 1440 68 C1620 96 1800 40 1980 68 C2160 96 2340 40 2520 68 C2700 96 2790 54 2880 68 L2880 140 L0 140 Z"
              fill="#8BD35F"
            />
          </svg>

          {/* Bobbing little boat */}
          <div style={{ left: "18%" }} className="animate-gentle-bob absolute top-2 sm:top-1 z-10 -translate-x-1/2">
            <svg viewBox="0 0 180 140" fill="none" className="h-14 w-auto sm:h-24 md:h-28" aria-hidden="true">
              <path d="M88 18V94" stroke="#2A2A28" strokeWidth="4.5" strokeLinecap="round" />
              <path
                d="M88 18L114 25L88 33V18Z"
                fill="#8BD35F"
                stroke="#2A2A28"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <path
                d="M84 26C56 44 40 66 36 86H84V26Z"
                fill="#FFFFFF"
                stroke="#2A2A28"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <path
                d="M93 36C116 50 130 68 134 86H93V36Z"
                fill="#2EA0FF"
                stroke="#2A2A28"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <path
                d="M22 92H154L138 118C134 123 128 126 120 126H52C44 126 38 123 34 118L22 92Z"
                fill="#FF7A5C"
                stroke="#2A2A28"
                strokeWidth="3.4"
                strokeLinejoin="round"
              />
              <path d="M29 102H147" stroke="#F5E01A" strokeWidth="4" strokeLinecap="round" />
              <circle cx="64" cy="112" r="4.5" fill="#FFFFFF" stroke="#2A2A28" strokeWidth="2.4" />
              <circle cx="88" cy="112" r="4.5" fill="#FFFFFF" stroke="#2A2A28" strokeWidth="2.4" />
              <circle cx="112" cy="112" r="4.5" fill="#FFFFFF" stroke="#2A2A28" strokeWidth="2.4" />
            </svg>
          </div>

          {/* Yellow moving wave (front) */}
          <svg
            viewBox="0 0 2880 140"
            preserveAspectRatio="none"
            className="animate-wave-slow pointer-events-none absolute bottom-0 left-0 z-20 h-full w-[200%] will-change-transform"
          >
            <path
              d="M0 90 C180 116 360 64 540 90 C720 116 900 64 1080 90 C1260 116 1350 78 1440 90 C1620 116 1800 64 1980 90 C2160 116 2340 64 2520 90 C2700 116 2790 78 2880 90 L2880 140 L0 140 Z"
              fill="#F5E01A"
            />
          </svg>
        </div>

        {/* Sunshine Yellow Footer Body */}
        <div
          className="relative -mt-px bg-[#F5E01A] text-[#2A2A28]"
          style={{ backgroundColor: "#F5E01A" }}
        >
          <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 pb-12 pt-6 md:pb-16 md:pt-10">
            <div className="hidden md:block pointer-events-none absolute right-6 -top-28 lg:right-12 lg:-top-32 z-20">
              <FooterIllustration />
            </div>

            <div className="grid grid-cols-1 items-end gap-8 md:grid-cols-12">
              <div className="relative z-20 md:col-span-7">
                <span className="inline-block -rotate-1 font-script text-[26px] font-bold text-[#2A2A28]">
                  smart library · skill roadmaps · study circles
                </span>
                <h2 className="mt-2 max-w-[16ch] font-hand text-[36px] leading-[1.04] font-extrabold tracking-[-0.03em] md:text-[52px] text-[#2A2A28] [text-wrap:balance]">
                  Ready to make studying feel lighter?
                </h2>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link
                    to="/register"
                    className="group inline-flex h-12 md:h-[52px] items-center justify-between rounded-full bg-[#8BD35F] border-2 border-[#2A2A28] pl-6 pr-3 text-sm md:text-[15px] font-bold text-[#2A2A28] shadow-[0_8px_24px_rgba(42,42,40,0.08)] transition-all duration-150 hover:brightness-95 active:scale-[0.98]"
                  >
                    <span>Get started</span>
                    <ArrowBadge />
                  </Link>
                </div>
              </div>

              <div className="relative z-20 md:col-span-5 md:pt-24">
                <blockquote className="rounded-2xl border-2 border-[#2A2A28]/20 bg-white/55 px-5 py-4 backdrop-blur-[2px]">
                  <p className="font-script text-[24px] leading-[1.2] font-bold text-[#2A2A28] [text-wrap:pretty]">
                    “The right book at the right moment turns a tough semester into real momentum.”
                  </p>
                  <footer className="mt-1.5 font-mono text-xs text-[#2A2A28]/75">
                    — campus note
                  </footer>
                </blockquote>
              </div>
            </div>

            <div className="relative z-20 mt-10 sm:mt-12 flex flex-col items-center text-center gap-3 border-t border-[#2A2A28]/20 pt-6 text-sm font-medium text-[#2A2A28]/85 sm:flex-row sm:items-center sm:justify-between sm:text-left">
              <p>© 2026 CampusShelf</p>
              <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6">
                <a href="#features" className="hover:text-[#2A2A28] font-bold transition-colors">
                  Features
                </a>
                <a href="#how-it-works" className="hover:text-[#2A2A28] font-bold transition-colors">
                  How it works
                </a>
                <Link
                  to="/login"
                  state={{ prefill: "admin" }}
                  className="hover:text-[#2A2A28] font-bold transition-colors"
                >
                  Admin Portal
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
