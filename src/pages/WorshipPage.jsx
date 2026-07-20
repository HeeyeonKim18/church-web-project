import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";
import SEO from "../components/SEO";

const DAY_ICONS = {
  sun: <SunIcon />,
  book: <BookIcon />,
  hands: <HandsIcon />,
};
const DAY_STYLES = [
  {
    card: "bg-amber-50 ring-amber-100",
    icon: "text-amber-500",
    tag: "bg-amber-100 text-amber-700",
  },
  {
    card: "bg-indigo-50 ring-indigo-100",
    icon: "text-indigo-500",
    tag: "bg-indigo-100 text-indigo-700",
  },
  {
    card: "bg-green-50 ring-green-100",
    icon: "text-green-500",
    tag: "bg-green-100 text-green-700",
  },
];

export default function WorshipPage() {
  const { t, lang } = useLanguage();
  const w = (key) => t(`worship.${key}`);

  const services = w("services");
  const tips = w("firstTimeTips");

  return (
    <main>
      <SEO
        lang={lang}
        titleKo="예배 안내 | 라이프치히 한인교회"
        titleDe="Gottesdienste | Koreanische Gemeinde Leipzig"
        descKo="주일예배, 수요예배, 새벽기도 등 모든 예배 일정을 확인하세요. 모든 분들을 사전 등록 없이 환영합니다."
        descDe="Alle Gottesdienstzeiten auf einen Blick — Sonntags, mittwochs und freitagsmorgens. Keine Anmeldung erforderlich."
      />
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-indigo-600 px-4 py-16 sm:py-24">
        <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-indigo-500/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-52 w-52 rounded-full bg-purple-500/30 blur-3xl" />
        <div className="relative mx-auto max-w-2xl text-center">
          <span className="mb-4 inline-block rounded-full bg-white/15 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-white">
            {w("eyebrow")}
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {w("title")}
          </h1>
          <p className="mt-4 px-4 text-base leading-relaxed text-indigo-100 break-keep sm:text-lg">
            {w("subtitle")}
          </p>
        </div>
      </section>

      {/* ── First-timer tips ── */}
      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <SectionHeader
            eyebrow={w("firstTimeEyebrow")}
            title={w("firstTimeTitle")}
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tips.map((tip, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-gray-100"
              >
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-500">
                  {TIP_ICONS[i]}
                </div>
                <h3 className="text-sm font-semibold text-gray-900">
                  {tip.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-gray-500">
                  {tip.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Schedule ── */}
      <section className="bg-gray-50 px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <SectionHeader
            eyebrow={w("scheduleEyebrow")}
            title={w("scheduleTitle")}
          />
          <div className="mt-10 space-y-6">
            {services.map((svc, di) => (
              <div
                key={di}
                className={`rounded-2xl p-6 ring-1 sm:p-8 ${DAY_STYLES[di].card}`}
              >
                {/* Day header */}
                <div className="mb-5 flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-xs ring-1 ring-white/80 ${DAY_STYLES[di].icon}`}
                  >
                    {DAY_ICONS[svc.icon]}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">{svc.day}</h3>
                </div>

                {/* Service items */}
                <div className="grid gap-4 sm:grid-cols-2">
                  {svc.items.map((item, ii) => (
                    <div
                      key={ii}
                      className="rounded-xl bg-white/70 p-4 ring-1 ring-white backdrop-blur-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="text-sm font-semibold text-gray-900">
                          {item.name}
                        </h4>
                        <span className="shrink-0 text-sm font-bold text-gray-900">
                          {item.time}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-3">
                        <p className="text-xs text-gray-500">{item.duration}</p>
                        {item.location && (
                          <p className="flex items-center gap-1 text-xs text-gray-500">
                            <MapPinIcon className="h-3 w-3" /> {item.location}
                          </p>
                        )}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-gray-600">
                        {item.desc}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${DAY_STYLES[di].tag}`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Offering CTA ── */}
      <section className="px-4 py-10 sm:py-14">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-col items-center rounded-2xl bg-indigo-50 px-8 py-10 text-center ring-1 ring-indigo-100 sm:px-12 sm:py-12">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100">
              <HeartOfferingIcon />
            </div>
            <h2 className="mb-3 text-xl font-bold text-gray-900 sm:text-2xl">
              {lang === "ko" ? "온라인 헌금 안내" : "Online-Spende"}
            </h2>
            <p className="text-sm leading-relaxed text-gray-500 break-keep">
              {lang === "ko"
                ? "마음과 정성을 담아 하나님께 드리는 헌금 안내 및 계좌 정보를 확인하실 수 있습니다."
                : "Informationen zur Banküberweisung, PayPal oder Wise finden Sie auf unserer Spendenseite."}
            </p>
            <Link
              to="/offering"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              {lang === "ko" ? "헌금 안내 보기" : "Zur Spendenseite"}
              <ArrowRightOfferingIcon />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Location & Map ── */}
      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <SectionHeader
            eyebrow={w("locationEyebrow")}
            title={w("locationTitle")}
          />
          <div className="mt-10 overflow-hidden rounded-2xl shadow-sm ring-1 ring-gray-200">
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
            <div className="flex items-center justify-between gap-4 bg-white px-5 py-4">
              <div className="flex items-center gap-2.5">
                <MapPinIcon />
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Eisenbahnstraße 17
                  </p>
                  <p className="text-xs text-gray-500">
                    04315 Leipzig, Germany
                  </p>
                </div>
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
          </div>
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

const TIP_ICONS = [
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
      d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
    />
  </svg>,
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
      d="M10.5 21l5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 016-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 01-3.827-5.802"
    />
  </svg>,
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
      d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"
    />
  </svg>,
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
      d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z"
    />
  </svg>,
];

function SunIcon() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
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
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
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
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7.5 15h2.25m8.024-9.75c.011.05.028.1.052.148.591 1.2.924 2.55.924 3.977a8.96 8.96 0 01-.999 4.125m.023-8.25c-.076-.365.183-.75.575-.75h.908c.889 0 1.713.518 1.972 1.368.339 1.11.521 2.287.521 3.507 0 1.553-.295 3.036-.831 4.398-.306.774-1.086 1.227-1.918 1.227h-1.016a4.5 4.5 0 01-1.423-.23l-.294-.097a4.5 4.5 0 00-1.423-.23H6.504c-.618 0-1.217-.247-1.605-.729A11.95 11.95 0 013 12c0-1.553.295-3.036.831-4.398C4.137 6.77 4.917 6.317 5.75 6.317H6.75c.35 0 .686.07.998.2l.442.177A4.5 4.5 0 009.614 6.75h.386"
      />
    </svg>
  );
}
function HeartOfferingIcon() {
  return (
    <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
    </svg>
  );
}
function ArrowRightOfferingIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
  );
}
function MapPinIcon({ className }) {
  return (
    <svg
      className={className ?? "h-6 w-6 text-indigo-500"}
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
