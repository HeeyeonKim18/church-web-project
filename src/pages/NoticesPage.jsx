import { useState, useEffect } from "react";
import { collection, query, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "../firebaseConfig";
import { useLanguage } from "../i18n/LanguageContext";
import SEO from "../components/SEO";

const CAT_STYLES = {
  Urgent: "bg-red-100 text-red-700",
  Event: "bg-amber-100 text-amber-700",
  General: "bg-gray-100 text-gray-600",
};

export default function NoticesPage() {
  const { t, tCat, lang } = useLanguage();
  const n = (key) => t(`notices.${key}`);

  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const fetchNotices = async () => {
      setLoading(true);
      setError("");
      try {
        const q = query(
          collection(db, "notices"),
          orderBy("timestamp", "desc"),
          limit(100),
        );
        const snap = await getDocs(q);
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        // pinned first, then by timestamp (already ordered by timestamp desc)
        docs.sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));
        setNotices(docs);
      } catch {
        setError(n("error"));
      } finally {
        setLoading(false);
      }
    };
    fetchNotices();
  }, []);

  const cats = ["All", ...Array.from(new Set(notices.map((n) => n.category)))];
  const filtered =
    filter === "All"
      ? notices
      : notices.filter((item) => item.category === filter);

  const handleDownload = async (url, fileName) => {
    try {
      const res = await fetch(url)
      const blob = await res.blob()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = fileName
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(a.href)
    } catch {
      window.open(url, '_blank', 'noopener,noreferrer')
    }
  }

  const formatDate = (ts) => {
    if (!ts) return "";
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString(lang === "ko" ? "ko-KR" : "de-DE", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <main>
      <SEO
        lang={lang}
        titleKo="공지사항 | 라이프치히 한인교회"
        titleDe="Ankündigungen | Koreanische Gemeinde Leipzig"
        descKo="라이프치히 한인교회의 최신 공지사항을 확인하세요."
        descDe="Aktuelle Ankündigungen und Neuigkeiten der Koreanischen Gnadengemeinde."
      />
      {/* Hero */}
      <section className="relative overflow-hidden bg-indigo-600 px-4 py-16 sm:py-24">
        <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-indigo-500/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-52 w-52 rounded-full bg-purple-500/30 blur-3xl" />
        <div className="relative mx-auto max-w-2xl text-center">
          <span className="mb-4 inline-block rounded-full bg-white/15 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-white">
            {n("title")}
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {n("title")}
          </h1>
          <p className="mt-4 px-4 text-base leading-relaxed text-indigo-100 break-keep sm:text-lg">
            {n("subtitle")}
          </p>
        </div>
      </section>

      {/* List */}
      <section className="px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          {/* Category filter */}
          {!loading && notices.length > 0 && (
            <div className="mb-8 flex flex-wrap gap-2">
              {cats.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    filter === cat
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {cat === "All" ? n("all") : tCat("notices", cat)}
                </button>
              ))}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="flex justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-xl bg-red-50 px-5 py-4 text-sm text-red-700 ring-1 ring-red-100">
              {error}
            </div>
          )}

          {/* Empty */}
          {!loading && !error && filtered.length === 0 && (
            <div className="py-20 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100">
                <BellIcon className="h-8 w-8 text-gray-300" />
              </div>
              <p className="font-medium text-gray-700">{n("empty")}</p>
              <p className="mt-1 text-sm text-gray-400">{n("emptyNote")}</p>
            </div>
          )}

          {/* Notices list */}
          {!loading && !error && filtered.length > 0 && (
            <ul className="space-y-3">
              {filtered.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => setSelected(item)}
                    className="group w-full rounded-2xl bg-white px-5 py-4 text-left shadow-xs ring-1 ring-gray-100 transition hover:ring-indigo-200 hover:shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      {item.isPinned && (
                        <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${CAT_STYLES[item.category] ?? CAT_STYLES.General}`}
                          >
                            {tCat("notices", item.category)}
                          </span>
                          {item.isPinned && (
                            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-600">
                              {n("pinned")}
                            </span>
                          )}
                          <span className="text-xs text-gray-400">
                            {formatDate(item.timestamp)}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-sm font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
                          {item.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-gray-500">
                          {item.content}
                        </p>
                      </div>
                      <ChevronRightIcon className="mt-1 h-4 w-4 shrink-0 text-gray-300 group-hover:text-indigo-400 transition-colors" />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Detail modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 px-0 pb-0 sm:items-center sm:px-4 sm:pb-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="w-full max-w-lg overflow-hidden rounded-t-3xl bg-white sm:rounded-2xl">
            {/* Modal header */}
            <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-6 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${CAT_STYLES[selected.category] ?? CAT_STYLES.General}`}
                >
                  {tCat("notices", selected.category)}
                </span>
                {selected.isPinned && (
                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-600">
                    {n("pinned")}
                  </span>
                )}
                <span className="text-xs text-gray-400">
                  {formatDate(selected.timestamp)}
                </span>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
              >
                <XIcon />
              </button>
            </div>
            {/* Modal body */}
            <div className="max-h-[70vh] overflow-y-auto px-6 py-5">
              <h2 className="text-lg font-bold text-gray-900">
                {selected.title}
              </h2>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-gray-600">
                {selected.content}
              </p>
              {selected.attachments?.length > 0 && (
                <div className="mt-6 border-t border-gray-100 pt-5">
                  <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    첨부파일
                  </h4>
                  <div className="space-y-2">
                    {selected.attachments.map((att, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleDownload(att.fileUrl, att.fileName)}
                        className="group flex w-full items-center gap-3 rounded-xl bg-gray-50 px-4 py-3 text-left ring-1 ring-gray-100 transition hover:bg-indigo-50 hover:ring-indigo-200"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                          <PaperclipIcon />
                        </div>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-gray-800 group-hover:text-indigo-700">
                          {att.fileName}
                        </span>
                        <DownloadIcon />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {/* Modal footer */}
            <div className="border-t border-gray-100 px-6 py-4">
              <button
                onClick={() => setSelected(null)}
                className="w-full rounded-xl bg-gray-100 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
              >
                {n("close")}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function BellIcon({ className }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
      />
    </svg>
  );
}
function PinIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M11 .5a.5.5 0 01.5-.5h1a.5.5 0 010 1h-.5v7.586l5.146 5.146A.5.5 0 0117 14.5v1a.5.5 0 01-.5.5H12v6.5a.5.5 0 01-1 0V16H7.5a.5.5 0 01-.5-.5v-1a.5.5 0 01.146-.354L12.5 8.586V1h-.5a.5.5 0 01-.5-.5z" />
    </svg>
  );
}
function ChevronRightIcon({ className }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8.25 4.5l7.5 7.5-7.5 7.5"
      />
    </svg>
  );
}
function XIcon() {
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
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );
}
function PaperclipIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.112 2.13" />
    </svg>
  );
}
function DownloadIcon() {
  return (
    <svg className="h-4 w-4 shrink-0 text-gray-400 transition group-hover:text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
  );
}
