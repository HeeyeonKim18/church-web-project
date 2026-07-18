import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";
import NoticesPreview from "../components/NoticesPreview";
import { useSiteSettings } from "../contexts/SiteSettingsContext";
import { useChurchInfo } from "../contexts/ChurchInfoContext";
import SEO from "../components/SEO";

const SERVICE_ICONS = [<SunIcon />, <BookIcon />, <HandsIcon />];
const SERVICE_STYLES = [
  { card: "bg-amber-50 ring-amber-100", icon: "text-amber-500" },
  { card: "bg-indigo-50 ring-indigo-100", icon: "text-indigo-500" },
  { card: "bg-green-50 ring-green-100", icon: "text-green-500" },
];
const VALUE_ICONS = [<HeartIcon />, <UsersIcon />, <GlobeIcon />];
const VALUE_STYLES = [
  "bg-rose-50 text-rose-500",
  "bg-sky-50 text-sky-500",
  "bg-emerald-50 text-emerald-500",
];

export default function HomePage() {
  const { t, lang } = useLanguage();
  const { settings } = useSiteSettings();
  const info = useChurchInfo();
  const h = (key) => t(`home.${key}`);

  const ko = lang === "ko";

  // Dynamic values from Firestore, falling back to translations
  const motto = (ko ? info.motto_ko : info.motto_de) || h("tagline");
  const intro = ko ? info.intro_ko : info.intro_de;
  const address = info.address || "Eisenbahnstraße 17, 04315 Leipzig";
  const phone = info.phone || "+49 30 12345678";
  const email = info.email || "hallo@gnadengemeinde.de";

  const services = info.services?.length
    ? info.services.map((svc) => ({
        day: ko ? svc.day_ko : svc.day_de,
        sessions: (svc.sessions ?? []).map((s) => ({
          name: ko ? s.name_ko : s.name_de,
          time: s.time,
          location: ko ? s.location_ko : s.location_de,
        })),
      }))
    : h("services");

  const values = info.values?.length
    ? info.values.map((v) => ({
        title: ko ? v.title_ko : v.title_de,
        body: ko ? v.body_ko : v.body_de,
      }))
    : h("values");

  const snsList = [
    {
      key: "instagram",
      url: info.sns_instagram,
      icon: <InstagramIcon />,
      label: "Instagram",
    },
    {
      key: "facebook",
      url: info.sns_facebook,
      icon: <FacebookIcon />,
      label: "Facebook",
    },
    {
      key: "youtube",
      url: info.sns_youtube,
      icon: <YoutubeIcon />,
      label: "YouTube",
    },
    {
      key: "kakao",
      url: info.sns_kakao,
      icon: <KakaoIcon />,
      label: "KakaoTalk",
    },
  ].filter((s) => s.url);

  const year = new Date().getFullYear();

  return (
    <main>
      <SEO
        lang={lang}
        titleKo="라이프치히 한인교회 | 독일 한인 공동체"
        titleDe="Koreanische Gemeinde Leipzig | Koreanische Gemeinde in Deutschland"
        descKo="믿음과 소망과 사랑이 있는 곳 — 독일 속 한인 교회 공동체입니다. 모든 분들을 환영합니다."
        descDe="Ein Ort des Glaubens, der Hoffnung und der Liebe. Willkommen in unserer koreanischen Gemeinde in Deutschland."
      />

      {/* ── Hero ── */}
      <section
        className="relative overflow-hidden bg-indigo-600 px-4 py-20 sm:py-28"
        style={
          settings.heroImageURL
            ? {
                backgroundImage: `url(${settings.heroImageURL})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : {}
        }
      >
        {/* Dark overlay when a custom photo is set, for text readability */}
        {settings.heroImageURL && (
          <div className="absolute inset-0 bg-indigo-900/55" />
        )}
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-500/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-purple-500/30 blur-3xl" />
        <div className="relative mx-auto max-w-2xl text-center">
          <span className="mb-4 inline-block rounded-full bg-white/15 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-white">
            {h("heroEyebrow")}
          </span>
          <h1
            className="whitespace-pre-line text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl"
            style={{ textShadow: '0 2px 12px rgba(30,27,75,0.55)' }}
          >
            {h("churchName")}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-indigo-100 sm:text-lg">
            {motto}
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link
              to="/bulletins"
              className="w-full rounded-xl bg-white px-6 py-3 text-sm font-semibold text-indigo-800 shadow-md transition hover:bg-indigo-50 sm:w-auto"
            >
              {h("ctaBulletins")}
            </Link>
            <Link
              to="/gallery"
              className="w-full rounded-xl border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20 sm:w-auto"
            >
              {h("ctaGallery")}
            </Link>
          </div>
        </div>
        {/* Soft wave transition into white content below */}
        <div className="absolute bottom-0 left-0 right-0 leading-none">
          <svg
            viewBox="0 0 1440 52"
            className="block w-full"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0,28 C240,52 480,8 720,32 C960,52 1200,16 1440,28 L1440,52 L0,52 Z"
              fill="white"
            />
          </svg>
        </div>
      </section>

      <NoticesPreview />

      {/* ── About ── */}
      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <SectionHeader eyebrow={h("aboutEyebrow")} title={h("aboutTitle")} />
          {intro && (
            <p className="mx-auto mt-4 max-w-2xl text-center text-base leading-relaxed text-gray-600">
              {intro}
            </p>
          )}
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
          <div className="mt-8 text-center">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-2.5 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-100"
            >
              {h("aboutCta")}
              <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Worship Times ── */}
      <section className="bg-gray-50 px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <SectionHeader
            eyebrow={h("worshipEyebrow")}
            title={h("worshipTitle")}
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {services.map((svc, i) => (
              <div
                key={i}
                className={`rounded-2xl p-6 ring-1 ${SERVICE_STYLES[i].card}`}
              >
                <div className={`mb-3 ${SERVICE_STYLES[i].icon}`}>
                  {SERVICE_ICONS[i]}
                </div>
                <h3 className="text-base font-bold text-gray-900">{svc.day}</h3>
                <ul className="mt-3 space-y-2">
                  {svc.sessions.map((s) => (
                    <li
                      key={s.name}
                      className="flex items-start justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm text-gray-600">{s.name}</p>
                        {s.location && (
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-400">
                            <PinIcon /> {s.location}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 tabular-nums text-sm font-bold text-gray-900">
                        {s.time}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white px-5 py-4">
            <div className="flex items-center gap-3">
              <LocationIcon />
              <p className="text-sm text-gray-600">
                <span className="font-semibold text-gray-900">{address}</span> —{" "}
                {h("addressNote")}
              </p>
            </div>
            <a
              href="https://www.google.com/maps/dir/?api=1&destination=Eisenbahnstra%C3%9Fe+17,+04315+Leipzig,+Germany"
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              {lang === "ko" ? "길 찾기" : "Route planen"}
            </a>
          </div>
          <div className="mt-6 text-center">
            <Link
              to="/worship"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-2.5 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-100"
            >
              {h("worshipCta")}
              <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Map ── */}
      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <SectionHeader eyebrow={h("mapEyebrow")} title={h("mapTitle")} />
          <div className="mt-10 isolate overflow-hidden rounded-2xl shadow-sm ring-1 ring-gray-200">
            <iframe
              title="Church Location"
              src="https://maps.google.com/maps?q=Eisenbahnstra%C3%9Fe+17,+04315+Leipzig,+Germany&output=embed"
              width="100%"
              height="360"
              style={{ border: 0, display: "block" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />

            <div className="grid divide-y divide-gray-100 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {[
                { label: h("contactAddress"), value: address },
                { label: h("contactPhone"), value: phone },
                { label: h("contactEmail"), value: email },
              ].map((item) => (
                <div key={item.label} className="px-5 py-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
            {snsList.length > 0 && (
              <div className="flex items-center gap-3 border-t border-gray-100 bg-white px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  SNS
                </p>
                <div className="flex items-center gap-2">
                  {snsList.map((s) => (
                    <a
                      key={s.key}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-50 text-gray-500 ring-1 ring-gray-200 transition hover:bg-gray-100 hover:text-gray-800"
                    >
                      {s.icon}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-100 bg-white px-4 py-8 text-center">
        <p className="text-xs text-gray-400">
          {h("footer").replace("{year}", year)}
        </p>
        <div className="mt-3 flex items-center justify-center gap-3 text-xs text-gray-400">
          <Link to="/offering" className="transition hover:text-amber-600">
            {t("nav.offering")}
          </Link>
          <span>·</span>
          <Link
            to="/admin"
            className="text-gray-300 transition hover:text-gray-400"
          >
            {t("nav.admin")}
          </Link>
        </div>
      </footer>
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

function SunIcon() {
  return (
    <svg
      className="h-7 w-7"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
      />
    </svg>
  );
}
function BookIcon() {
  return (
    <svg
      className="h-7 w-7"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
      />
    </svg>
  );
}
function HandsIcon() {
  return (
    <svg
      className="h-7 w-7"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7.5 15h2.25m8.024-9.75c.011.05.028.1.052.148.591 1.2.924 2.55.924 3.977a8.96 8.96 0 01-.999 4.125m.023-8.25c-.076-.365.183-.75.575-.75h.908c.889 0 1.713.518 1.972 1.368.339 1.11.521 2.287.521 3.507 0 1.553-.295 3.036-.831 4.398-.306.774-1.086 1.227-1.918 1.227h-1.016a4.5 4.5 0 01-1.423-.23l-.294-.097a4.5 4.5 0 00-1.423-.23H6.504c-.618 0-1.217-.247-1.605-.729A11.95 11.95 0 013 12c0-1.553.295-3.036.831-4.398C4.137 6.77 4.917 6.317 5.75 6.317H6.75c.35 0 .686.07.998.2l.442.177A4.5 4.5 0 009.614 6.75h.386"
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
function PinIcon() {
  return (
    <svg
      className="h-3 w-3 shrink-0"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
      />
    </svg>
  );
}
function LocationIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0 text-indigo-500"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
      />
    </svg>
  );
}
function MapPinIcon() {
  return (
    <svg
      className="h-6 w-6 text-indigo-500"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
      />
    </svg>
  );
}
function ArrowRightIcon() {
  return (
    <svg
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
      />
    </svg>
  );
}
function InstagramIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  );
}
function FacebookIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}
function YoutubeIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.495 6.205a3.007 3.007 0 00-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 00.527 6.205a31.247 31.247 0 00-.522 5.805 31.247 31.247 0 00.522 5.783 3.007 3.007 0 002.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 002.088-2.088 31.247 31.247 0 00.5-5.783 31.247 31.247 0 00-.5-5.805zM9.609 15.601V8.408l6.264 3.602z" />
    </svg>
  );
}
function KakaoIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 3C6.477 3 2 6.477 2 10.5c0 2.63 1.524 4.944 3.84 6.32l-.98 3.64 4.2-2.77c.9.16 1.92.31 2.94.31 5.523 0 10-3.477 10-7.5S17.523 3 12 3z" />
    </svg>
  );
}
