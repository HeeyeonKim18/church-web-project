import { useState, useEffect, useCallback } from "react";
import { collection, query, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "../firebaseConfig";
import { useLanguage } from "../i18n/LanguageContext";
import SEO from "./SEO";

function formatDate(ts, lang) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString(lang === "ko" ? "ko-KR" : "de-DE", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl bg-gray-100">
      <div className="aspect-square w-full bg-gray-200" />
      <div className="space-y-2 p-3">
        <div className="h-3.5 w-3/4 rounded bg-gray-200" />
        <div className="h-3 w-1/2 rounded bg-gray-200" />
      </div>
    </div>
  );
}

function Lightbox({ photos, index, onClose, onPrev, onNext, lang }) {
  const photo = photos[index];
  const hasPrev = index > 0;
  const hasNext = index < photos.length - 1;

  const handleKey = useCallback(
    (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && hasPrev) onPrev();
      if (e.key === "ArrowRight" && hasNext) onNext();
    },
    [onClose, onPrev, onNext, hasPrev, hasNext],
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [handleKey]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/90 backdrop-blur-sm">
      {/* Top bar: counter + close */}
      <div className="flex shrink-0 items-center justify-between px-4 py-3 sm:px-6">
        <span className="text-xs font-medium text-white/50">
          {index + 1} / {photos.length}
        </span>
        <button
          onClick={onClose}
          className="rounded-full bg-white/10 p-2 text-white transition hover:bg-white/25"
          aria-label="Close"
        >
          <XIcon />
        </button>
      </div>

      {/* Image area: clicking backdrop closes */}
      <div
        className="relative min-h-0 flex-1 overflow-hidden"
        onClick={onClose}
      >
        <div className="flex h-full items-center justify-center px-14">
          <img
            src={photo.downloadURL}
            alt={photo.title}
            className="max-h-full max-w-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
        {hasPrev && (
          <button
            onClick={(e) => { e.stopPropagation(); onPrev(); }}
            className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/25 sm:left-4"
            aria-label="Previous"
          >
            <ChevronIcon dir="left" />
          </button>
        )}
        {hasNext && (
          <button
            onClick={(e) => { e.stopPropagation(); onNext(); }}
            className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/25 sm:right-4"
            aria-label="Next"
          >
            <ChevronIcon dir="right" />
          </button>
        )}
      </div>

      {/* Bottom bar: title + date */}
      <div className="shrink-0 px-6 pb-8 pt-3 text-center">
        <p className="truncate text-sm font-semibold text-white">
          {photo.albumTitle || photo.title}
        </p>
        <p className="mt-0.5 text-xs text-white/50">
          {formatDate(photo.timestamp, lang)}
        </p>
      </div>
    </div>
  );
}

function groupPhotos(photos) {
  const albumMap = new Map();
  const solo = [];

  for (const photo of photos) {
    if (photo.albumId) {
      if (!albumMap.has(photo.albumId)) {
        albumMap.set(photo.albumId, {
          albumId: photo.albumId,
          albumTitle: photo.albumTitle || photo.title,
          timestamp: photo.timestamp,
          photos: [],
        });
      }
      albumMap.get(photo.albumId).photos.push(photo);
    } else {
      solo.push({
        albumId: null,
        albumTitle: photo.title,
        timestamp: photo.timestamp,
        photos: [photo],
      });
    }
  }

  const albums = Array.from(albumMap.values());
  const all = [...albums, ...solo];
  all.sort((a, b) => {
    const ta = a.timestamp?.toDate?.() ?? new Date(a.timestamp ?? 0);
    const tb = b.timestamp?.toDate?.() ?? new Date(b.timestamp ?? 0);
    return tb - ta;
  });
  return all;
}

export default function PhotoGallery() {
  const { lang, t } = useLanguage();
  const g = (key) => t(`gallery.${key}`);

  const [photos, setPhotos] = useState([]);
  const [status, setStatus] = useState("loading");
  const [lightbox, setLightbox] = useState(null); // { photos, index }

  useEffect(() => {
    const fetch = async () => {
      try {
        const q = query(
          collection(db, "gallery"),
          orderBy("timestamp", "desc"),
          limit(200),
        );
        const snap = await getDocs(q);
        setPhotos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setStatus("success");
      } catch {
        setStatus("error");
      }
    };
    fetch();
  }, []);

  const groups = groupPhotos(photos);
  const totalPhotos = photos.length;

  const openAlbum = (group, startIndex = 0) =>
    setLightbox({ photos: group.photos, index: startIndex });

  const closeLightbox = () => setLightbox(null);
  const goPrev = () =>
    setLightbox((lb) => ({ ...lb, index: Math.max(0, lb.index - 1) }));
  const goNext = () =>
    setLightbox((lb) => ({
      ...lb,
      index: Math.min(lb.photos.length - 1, lb.index + 1),
    }));

  return (
    <main>
      <SEO
        lang={lang}
        titleKo="갤러리 | 라이프치히 한인교회"
        titleDe="Galerie | Koreanische Gemeinde Leipzig"
        descKo="라이프치히 한인교회의 소중한 순간들을 사진으로 만나보세요."
        descDe="Fotos und Erinnerungen aus dem Leben der Koreanischen Gnadengemeinde."
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-indigo-600 px-4 py-16 sm:py-24">
        <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-indigo-500/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-52 w-52 rounded-full bg-purple-500/30 blur-3xl" />
        <div className="relative mx-auto max-w-2xl text-center">
          <span className="mb-4 inline-block rounded-full bg-white/15 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-white">
            {g("eyebrow")}
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {g("title")}
          </h1>
          <p className="mt-4 px-4 text-base leading-relaxed text-indigo-100 break-keep sm:text-lg">
            {g("subtitle")}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">

      {status === "loading" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {status === "error" && (
        <div className="rounded-xl bg-red-50 px-5 py-8 text-center text-sm text-red-600 ring-1 ring-red-100">
          {g("error")}
        </div>
      )}

      {status === "success" && groups.length === 0 && (
        <div className="rounded-xl bg-gray-50 px-5 py-20 text-center ring-1 ring-gray-100">
          <PhotoIcon />
          <p className="mt-3 text-sm font-medium text-gray-600">{g("empty")}</p>
          <p className="mt-1 text-xs text-gray-400">{g("emptyNote")}</p>
        </div>
      )}

      {status === "success" && groups.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {groups.map((group) => {
              const cover = group.photos[0];
              const isAlbum = group.photos.length > 1;
              return (
                <button
                  key={group.albumId ?? cover.id}
                  onClick={() => openAlbum(group, 0)}
                  className="group overflow-hidden rounded-xl bg-white text-left shadow-xs ring-1 ring-gray-100 transition hover:shadow-md hover:ring-indigo-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <div className="relative aspect-square overflow-hidden bg-gray-100">
                    <img
                      src={cover.downloadURL}
                      alt={group.albumTitle}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/20">
                      {!isAlbum && <ZoomIcon />}
                    </div>
                    {isAlbum && (
                      <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                        <GridIcon />
                        {group.photos.length}
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="truncate text-sm font-medium text-gray-800">
                      {group.albumTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-400">
                      {formatDate(group.timestamp, lang)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
          <div className="pt-10 pb-20 text-center sm:pt-12 sm:pb-28">
            <p className="text-xs font-medium text-gray-400">
              {t("gallery.photoCount")(totalPhotos)}
            </p>
          </div>
        </>
      )}

      {lightbox && (
        <Lightbox
          photos={lightbox.photos}
          index={lightbox.index}
          onClose={closeLightbox}
          onPrev={goPrev}
          onNext={goNext}
          lang={lang}
        />
      )}
    </div>
    </main>
  );
}

function ZoomIcon() {
  return (
    <svg
      className="h-7 w-7 text-white opacity-0 drop-shadow-lg transition group-hover:opacity-100"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6"
      />
    </svg>
  );
}
function GridIcon() {
  return (
    <svg
      className="h-3 w-3"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
      />
    </svg>
  );
}
function PhotoIcon() {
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
        d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
      />
    </svg>
  );
}
function XIcon() {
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
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );
}
function ChevronIcon({ dir }) {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d={
          dir === "left"
            ? "M15.75 19.5L8.25 12l7.5-7.5"
            : "M8.25 4.5l7.5 7.5-7.5 7.5"
        }
      />
    </svg>
  );
}
