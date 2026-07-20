import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";
import { useChurchInfo } from "../contexts/ChurchInfoContext";
import SEO from "../components/SEO";

const VALUE_ICONS = [<HeartIcon />, <UsersIcon />, <GlobeIcon />];
const VALUE_STYLES = [
  "bg-rose-50 text-rose-500",
  "bg-sky-50 text-sky-500",
  "bg-emerald-50 text-emerald-500",
];

export default function AboutPage() {
  const { t, lang } = useLanguage();
  const info = useChurchInfo();
  const a = (key) => t(`about.${key}`);
  const ko = lang === "ko";

  const subtitle =
    (ko ? info.about_subtitle_ko : info.about_subtitle_de) || a("subtitle");
  const storyTitle =
    (ko ? info.story_title_ko : info.story_title_de) || a("storyTitle");
  const storyBody =
    (ko ? info.story_body_ko : info.story_body_de) || a("storyBody");
  const visionTitle =
    (ko ? info.vision_title_ko : info.vision_title_de) || a("visionTitle");
  const visionBody =
    (ko ? info.vision_body_ko : info.vision_body_de) || a("visionBody");

  const values = info.values?.length
    ? info.values.map((v) => ({
        title: ko ? v.title_ko : v.title_de,
        body: ko ? v.body_ko : v.body_de,
      }))
    : t("home.values");

  return (
    <main>
      <SEO
        lang={lang}
        titleKo="교회 소개 | 라이프치히 한인교회"
        titleDe="Über uns | Koreanische Gemeinde Leipzig"
        descKo="라이프치히 한인교회는 독일에서 살아가는 한인 성도들과 독일 이웃들이 함께 모여 세운 공동체입니다."
        descDe="Die Koreanische Gemeinde Leipzig ist eine Gemeinschaft koreanischer Gläubiger und ihrer deutschen Nachbarn in Deutschland."
      />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-indigo-600 px-4 py-16 sm:py-24">
        <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-indigo-500/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-52 w-52 rounded-full bg-purple-500/30 blur-3xl" />
        <div className="relative mx-auto max-w-2xl text-center">
          <span className="mb-4 inline-block rounded-full bg-white/15 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-white">
            {a("eyebrow")}
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {a("title")}
          </h1>
          <p className="mx-auto mt-4 max-w-lg px-6 text-center text-sm leading-relaxed text-white/90 sm:text-base">
            {subtitle}
          </p>
        </div>
      </section>

      {/* ── Our Story ── */}
      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
                {a("storyEyebrow")}
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                {storyTitle}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-gray-500">
                {storyBody}
              </p>
            </div>
            {/* Decorative card */}
            <div className="relative">
              <div className="overflow-hidden rounded-2xl bg-indigo-50 p-8 ring-1 ring-indigo-100">
                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-indigo-600">
                  <CrossLargeIcon />
                </div>
                <blockquote className="mt-6">
                  <p className="text-lg font-semibold leading-snug text-indigo-900">
                    "서로 사랑하라, 내가 너희를 사랑한 것 같이"
                  </p>
                  <p className="mt-2 text-sm text-indigo-600 italic">
                    "Liebt einander, wie ich euch geliebt habe."
                  </p>
                  <footer className="mt-3 text-xs text-indigo-400">
                    요한복음 / Johannes 13:34
                  </footer>
                </blockquote>
              </div>
              <div className="pointer-events-none absolute -bottom-4 -right-4 h-24 w-24 rounded-2xl bg-indigo-100 -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* ── Mission / Values ── */}
      <section className="bg-gray-50 px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <SectionHeader
            eyebrow={a("missionEyebrow")}
            title={a("missionTitle")}
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {values.map((card, i) => (
              <div
                key={i}
                className="flex flex-col justify-between rounded-2xl bg-white p-6 shadow-xs ring-1 ring-gray-100"
              >
                <div>
                  <div
                    className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl ${VALUE_STYLES[i]}`}
                  >
                    {VALUE_ICONS[i]}
                  </div>
                  <h3 className="text-base font-semibold text-gray-900">
                    {card.title}
                  </h3>
                </div>
                <p className="mt-4 break-keep text-sm leading-relaxed text-gray-500">
                  {card.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Vision ── */}
      <section className="px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-2xl bg-indigo-600 px-8 py-12 text-center sm:px-16">
            <span className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
              {a("visionEyebrow")}
            </span>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              {visionTitle}
            </h2>
            <p className="mx-auto mt-4 max-w-md px-6 text-center text-base leading-relaxed text-indigo-100 sm:px-0">
              {visionBody}
            </p>
          </div>
        </div>
      </section>

      {/* ── Staff ── */}
      <section className="bg-gray-50 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl">
          <SectionHeader
            eyebrow={a("pastorEyebrow")}
            title={a("pastorTitle")}
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {t("about.staff").map((member, i) => (
              <StaffCard key={i} member={member} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
            {a("ctaEyebrow")}
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            {a("ctaTitle")}
          </h2>
          <p className="mt-4 text-base text-gray-500">{a("ctaBody")}</p>
          <Link
            to="/worship"
            className="mt-8 inline-block rounded-xl bg-indigo-600 px-8 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            {a("ctaButton")}
          </Link>
        </div>
      </section>
    </main>
  );
}

function SectionHeader({ eyebrow, title }) {
  return (
    <div className="text-center">
      <span className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
        {eyebrow}
      </span>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
        {title}
      </h2>
    </div>
  );
}

const STAFF_COLORS = [
  {
    bg: "bg-indigo-100",
    text: "text-indigo-600",
    ring: "ring-indigo-200",
    badge: "bg-indigo-100 text-indigo-700",
  },
  {
    bg: "bg-emerald-100",
    text: "text-emerald-600",
    ring: "ring-emerald-200",
    badge: "bg-emerald-100 text-emerald-700",
  },
  {
    bg: "bg-amber-100",
    text: "text-amber-600",
    ring: "ring-amber-200",
    badge: "bg-amber-100 text-amber-700",
  },
];

function StaffCard({ member, index }) {
  const c = STAFF_COLORS[index] ?? STAFF_COLORS[0];
  return (
    <div className="flex flex-col items-center rounded-2xl bg-white px-6 py-8 shadow-xs ring-1 ring-gray-100 text-center">
      <div
        className={`flex h-20 w-20 items-center justify-center rounded-full ${c.bg} ring-2 ${c.ring}`}
      >
        <PersonIcon className={`h-10 w-10 ${c.text}`} />
      </div>
      <span
        className={`mt-4 rounded-full px-3 py-0.5 text-xs font-semibold ${c.badge}`}
      >
        {member.role}
      </span>
      <h3 className="mt-2 text-lg font-bold text-gray-900">{member.name}</h3>
      {member.nameEn ? (
        <p className="mt-0.5 text-xs text-gray-400">{member.nameEn}</p>
      ) : null}
    </div>
  );
}

function CrossLargeIcon() {
  return (
    <svg className="h-8 w-8 text-white" viewBox="0 0 24 24" fill="currentColor">
      <path d="M11 2h2v8h8v2h-8v10h-2V12H3v-2h8V2z" />
    </svg>
  );
}
function PersonIcon({ className }) {
  return (
    <svg
      className={className ?? "h-14 w-14 text-indigo-300"}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
      />
    </svg>
  );
}
function HeartIcon() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
      />
    </svg>
  );
}
function UsersIcon() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
      />
    </svg>
  );
}
function GlobeIcon() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253M3 12a8.959 8.959 0 01.284-2.253m0 0A11.952 11.952 0 0012 12.75c2.998 0 5.74-1.1 7.843-2.918"
      />
    </svg>
  );
}
