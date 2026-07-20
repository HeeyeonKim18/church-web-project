import { useState, useEffect } from "react";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";
import { db } from "../firebaseConfig";
import { useLanguage } from "../i18n/LanguageContext";
import SEO from "./SEO";

function formatDate(ts, lang) {
  if (!ts) return "—";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString(lang === "ko" ? "ko-KR" : "de-DE", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// ── Skeleton card shown during initial load ──────────────────────────────────
function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl bg-white shadow-xs ring-1 ring-gray-100">
      <div className="aspect-[3/4] bg-gray-100" />
      <div className="space-y-2 p-3">
        <div className="h-3.5 w-4/5 rounded bg-gray-100" />
        <div className="h-3 w-2/5 rounded bg-gray-100" />
      </div>
    </div>
  );
}

// ── Placeholder cover for bulletins whose thumbnail hasn't arrived yet ───────
function PdfPlaceholder() {
  return (
    <div className="flex aspect-[3/4] flex-col items-center justify-center bg-gradient-to-br from-red-50 to-rose-100">
      <svg
        className="h-12 w-12 text-red-300"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
        />
      </svg>
      <span className="mt-2 text-xs font-bold uppercase tracking-wider text-red-300">
        PDF
      </span>
    </div>
  );
}

// ── Thumbnail skeleton shown while Cloud Function generates the image ────────
function ThumbnailSkeleton({ lang }) {
  return (
    <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
      <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-gray-100 via-gray-200 to-gray-100" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-gray-200 border-t-indigo-400" />
        <span className="text-[10px] font-medium text-gray-400">
          {lang === "ko" ? "썸네일 생성 중…" : "wird erstellt…"}
        </span>
      </div>
    </div>
  );
}

// ── Single bulletin card ─────────────────────────────────────────────────────
function BulletinCard({ item, lang, tCat }) {
  const [imgError, setImgError] = useState(false);
  const hasThumbnail = Boolean(item.thumbnailUrl) && !imgError;

  const uploadedAt = item.timestamp?.toDate?.() ?? null;
  const isGenerating =
    !item.thumbnailUrl &&
    !imgError &&
    uploadedAt !== null &&
    Date.now() - uploadedAt.getTime() < 5 * 60 * 1000;

  return (
    <a
      href={item.downloadURL}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col overflow-hidden rounded-xl bg-white shadow-xs ring-1 ring-gray-200 transition hover:shadow-md hover:ring-indigo-200"
    >
      {/* ── Cover image ── */}
      <div className="relative overflow-hidden">
        {hasThumbnail ? (
          <img
            src={item.thumbnailUrl}
            alt={item.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : isGenerating ? (
          <ThumbnailSkeleton lang={lang} />
        ) : (
          <PdfPlaceholder />
        )}

        {/* Hover overlay with open label */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-all duration-200 group-hover:bg-black/30">
          <span className="translate-y-1 scale-90 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-gray-900 opacity-0 shadow transition-all duration-200 group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100">
            {lang === "ko" ? "열기" : "Öffnen"}
          </span>
        </div>
      </div>

      {/* ── Meta row ── */}
      <div className="flex flex-1 flex-col p-3">
        <p className="line-clamp-2 text-xs font-semibold leading-snug text-gray-900 transition-colors group-hover:text-indigo-600 sm:text-sm">
          {item.title}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2">
          {item.category && (
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-500">
              {tCat("bulletins", item.category)}
            </span>
          )}
          <span className="text-[10px] text-gray-400">
            {formatDate(item.timestamp, lang)}
          </span>
        </div>
      </div>
    </a>
  );
}

// ── Filter pill ──────────────────────────────────────────────────────────────
function FilterBtn({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
        active
          ? "bg-indigo-600 text-white"
          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
      }`}
    >
      {children}
    </button>
  );
}

// ── Page component ───────────────────────────────────────────────────────────
export default function BulletinList() {
  const { lang, t, tCat } = useLanguage();
  const b = (key) => t(`bulletins.${key}`);

  const [bulletins, setBulletins]       = useState([]);
  const [status, setStatus]             = useState("loading");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const q = query(
      collection(db, "bulletins"),
      orderBy("timestamp", "desc"),
      limit(60),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setBulletins(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setStatus("success");
      },
      () => setStatus("error"),
    );
    return unsub;
  }, []);

  useEffect(() => {
    setActiveCategory("All");
  }, [lang]);

  const uniqueCategories = Array.from(
    new Set(bulletins.map((item) => item.category).filter(Boolean)),
  );
  const filtered =
    activeCategory === "All"
      ? bulletins
      : bulletins.filter((item) => item.category === activeCategory);

  return (
    <main>
      <SEO
        lang={lang}
        titleKo="주보 | 교회"
        titleDe="Gemeindeblatt | Koreanische Gemeinde Leipzig"
        descKo="라이프치히 한인교회 주보를 확인하세요. 매주 업데이트됩니다."
        descDe="Aktuelle Gemeindeblätter der Koreanischen Gnadengemeinde — wöchentlich aktualisiert."
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-indigo-600 px-4 py-16 sm:py-24">
        <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-indigo-500/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-52 w-52 rounded-full bg-purple-500/30 blur-3xl" />
        <div className="relative mx-auto max-w-2xl text-center">
          <span className="mb-4 inline-block rounded-full bg-white/15 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-white">
            {b("eyebrow")}
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {b("title")}
          </h1>
          <p className="mt-4 px-4 text-base leading-relaxed text-indigo-100 break-keep sm:text-lg">
            {b("subtitle")}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">

      {/* Category filter pills */}
      {status === "success" && uniqueCategories.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          <FilterBtn
            active={activeCategory === "All"}
            onClick={() => setActiveCategory("All")}
          >
            {b("all")}
          </FilterBtn>
          {uniqueCategories.map((cat) => (
            <FilterBtn
              key={cat}
              active={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
            >
              {tCat("bulletins", cat)}
            </FilterBtn>
          ))}
        </div>
      )}

      {/* Loading skeleton grid */}
      {status === "loading" && (
        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* Error */}
      {status === "error" && (
        <div className="rounded-xl bg-red-50 px-5 py-8 text-center text-sm text-red-600 ring-1 ring-red-100">
          {b("error")}
        </div>
      )}

      {/* Empty state */}
      {status === "success" && filtered.length === 0 && (
        <div className="rounded-xl bg-gray-50 px-5 py-16 text-center ring-1 ring-gray-100">
          <InboxIcon />
          <p className="mt-3 text-sm font-medium text-gray-600">{b("empty")}</p>
          <p className="mt-1 text-xs text-gray-400">{b("emptyNote")}</p>
        </div>
      )}

      {/* Album grid */}
      {status === "success" && filtered.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item) => (
            <BulletinCard
              key={item.id}
              item={item}
              lang={lang}
              tCat={tCat}
            />
          ))}
        </div>
      )}
    </div>
    </main>
  );
}

function InboxIcon() {
  return (
    <svg
      className="mx-auto h-10 w-10 text-gray-300"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859m-19.5.338V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 00-2.15-1.588H6.911a2.25 2.25 0 00-2.15 1.588L2.35 13.177a2.25 2.25 0 00-.1.661z"
      />
    </svg>
  );
}
