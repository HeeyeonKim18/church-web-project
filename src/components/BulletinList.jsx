import { useState, useEffect } from "react";
import { collection, query, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "../firebaseConfig";
import { useLanguage } from "../i18n/LanguageContext";
import SEO from "./SEO";

const CATEGORY_COLORS = {
  Announcement: "bg-blue-100 text-blue-700",
  Event: "bg-purple-100 text-purple-700",
  News: "bg-amber-100 text-amber-700",
  Policy: "bg-red-100 text-red-700",
  Other: "bg-gray-100 text-gray-600",
};

const FILE_ICONS = {
  "application/pdf": {
    label: "PDF",
    color: "bg-red-50 text-red-500 ring-red-100",
  },
  "application/msword": {
    label: "DOC",
    color: "bg-blue-50 text-blue-500 ring-blue-100",
  },
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
    label: "DOC",
    color: "bg-blue-50 text-blue-500 ring-blue-100",
  },
};

function getFileIcon(fileType) {
  if (FILE_ICONS[fileType]) return FILE_ICONS[fileType];
  if (fileType?.startsWith("image/"))
    return { label: "IMG", color: "bg-green-50 text-green-600 ring-green-100" };
  return { label: "FILE", color: "bg-gray-50 text-gray-500 ring-gray-100" };
}

function formatDate(ts, lang) {
  if (!ts) return "—";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString(lang === "ko" ? "ko-KR" : "de-DE", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function SkeletonCard() {
  return (
    <div className="flex animate-pulse items-start gap-4 rounded-xl border border-gray-100 bg-white p-4 shadow-xs">
      <div className="h-12 w-12 shrink-0 rounded-lg bg-gray-100" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-2/3 rounded bg-gray-100" />
        <div className="h-3 w-1/3 rounded bg-gray-100" />
      </div>
      <div className="h-8 w-24 rounded-lg bg-gray-100" />
    </div>
  );
}

export default function BulletinList() {
  const { lang, t, tCat } = useLanguage();
  const b = (key) => t(`bulletins.${key}`);

  const [bulletins, setBulletins] = useState([]);
  const [status, setStatus] = useState("loading");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const fetch = async () => {
      try {
        const q = query(
          collection(db, "bulletins"),
          orderBy("timestamp", "desc"),
          limit(50),
        );
        const snap = await getDocs(q);
        setBulletins(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setStatus("success");
      } catch {
        setStatus("error");
      }
    };
    fetch();
  }, []);

  // Reset filter when language changes so the label "전체" / "Alle" stays correct
  useEffect(() => {
    setActiveCategory("All");
  }, [lang]);

  const uniqueCategories = Array.from(
    new Set(bulletins.map((b) => b.category).filter(Boolean)),
  );
  const filtered =
    activeCategory === "All"
      ? bulletins
      : bulletins.filter((b) => b.category === activeCategory);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <SEO
        lang={lang}
        titleKo="주보 | 교회"
        titleDe="Gemeindeblatt | Koreanische Gemeinde Leipzig"
        descKo="라이프치히 한인교회 주보를 확인하세요. 매주 업데이트됩니다."
        descDe="Aktuelle Gemeindeblätter der Koreanischen Gnadengemeinde — wöchentlich aktualisiert."
      />
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-gray-900">
          {b("title")}
        </h2>
        <p className="mt-1 text-sm text-gray-500">{b("subtitle")}</p>
      </div>

      {/* Category filter */}
      {status === "success" && uniqueCategories.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory("All")}
            className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
              activeCategory === "All"
                ? "bg-indigo-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {b("all")}
          </button>
          {uniqueCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                activeCategory === cat
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {tCat("bulletins", cat)}
            </button>
          ))}
        </div>
      )}

      {status === "loading" && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {status === "error" && (
        <div className="rounded-xl bg-red-50 px-5 py-8 text-center text-sm text-red-600 ring-1 ring-red-100">
          {b("error")}
        </div>
      )}

      {status === "success" && filtered.length === 0 && (
        <div className="rounded-xl bg-gray-50 px-5 py-16 text-center ring-1 ring-gray-100">
          <InboxIcon />
          <p className="mt-3 text-sm font-medium text-gray-600">{b("empty")}</p>
          <p className="mt-1 text-xs text-gray-400">{b("emptyNote")}</p>
        </div>
      )}

      {status === "success" && filtered.length > 0 && (
        <ul className="space-y-3">
          {filtered.map((item) => {
            const icon = getFileIcon(item.fileType);
            const isImage = item.fileType?.startsWith("image/");
            return (
              <li key={item.id}>
                <a
                  href={item.downloadURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-4 rounded-xl border border-gray-100 bg-white p-4 shadow-xs transition hover:border-indigo-200 hover:shadow-md"
                >
                  {isImage ? (
                    <img
                      src={item.downloadURL}
                      alt={item.title}
                      className="h-12 w-12 shrink-0 rounded-lg object-cover ring-1 ring-gray-100"
                    />
                  ) : (
                    <span
                      className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-xs font-bold ring-1 ${icon.color}`}
                    >
                      {icon.label}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900 group-hover:text-indigo-600">
                      {item.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      {item.category && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${CATEGORY_COLORS[item.category] ?? "bg-gray-100 text-gray-600"}`}
                        >
                          {tCat("bulletins", item.category)}
                        </span>
                      )}
                      <span className="text-xs text-gray-400">
                        {formatDate(item.timestamp, lang)}
                      </span>
                    </div>
                  </div>
                  <ArrowIcon />
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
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
function ArrowIcon() {
  return (
    <svg
      className="mt-0.5 h-4 w-4 shrink-0 text-gray-300 transition group-hover:text-indigo-400"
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
