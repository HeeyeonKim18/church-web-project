import { useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { useToast } from "../contexts/ToastContext";
import SEO from "../components/SEO";

const ACCOUNT_DE = {
  holder: "Koreanisch Evangelische Gem.",
  bank: "Commerzbank",
  iban: "DE24 8604 0000 0376 6771 00",
  bic: "COBADEFFXXX",
};

const ACCOUNT_KR = {
  holder: "정선인",
  bank: "우리은행",
  accountNumber: "414-327220-02-001",
  accountNumberRaw: "41432722002001",
};

const PAYPAL_URL = "https://paypal.me/yourchurch";
const WISE_URL = "https://wise.com/pay/me/yourchurch";

export default function OfferingPage() {
  const { t, lang } = useLanguage();
  const o = (key) => t(`offering.${key}`);

  return (
    <main className="min-h-screen bg-gray-50">
      <SEO
        lang={lang}
        titleKo="헌금 안내 | 라이프치히 한인교회"
        titleDe="Spende | Koreanische Gemeinde Leipzig"
        descKo="헌금 계좌 정보 및 PayPal, Wise를 통한 온라인 헌금 방법을 안내합니다."
        descDe="Informationen zur Spende per Banküberweisung, PayPal oder Wise."
      />
      {/* Hero */}
      <section className="relative overflow-hidden bg-indigo-600 px-4 py-16 sm:py-24">
        <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-indigo-500/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-52 w-52 rounded-full bg-purple-500/30 blur-3xl" />
        <div className="relative mx-auto max-w-2xl text-center">
          <span className="mb-4 inline-block rounded-full bg-white/15 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-white">
            {o("eyebrow")}
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {o("title")}
          </h1>
          <p className="mt-4 px-4 text-base leading-relaxed text-indigo-100 break-keep sm:text-lg">
            {o("subtitle")}
          </p>
          <blockquote className="mx-auto mt-8 max-w-lg rounded-2xl bg-white/10 px-6 py-5 text-center text-sm leading-relaxed italic text-white/90 ring-1 ring-white/20 sm:px-10 sm:py-6 sm:text-base">
            {o("verse")}
          </blockquote>
        </div>
      </section>

      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12 sm:px-6 sm:py-14">
        {/* ── Bank Transfer ── */}
        <section>
          <SectionHeader
            title={o("bankTitle")}
            subtitle={o("bankSubtitle")}
            icon={<BankIcon />}
          />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {/* Germany */}
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
              <div className="flex items-center gap-2 bg-gray-50 px-5 py-2.5 sm:px-6">
                <span className="text-base">🇩🇪</span>
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                  {lang === "ko" ? "독일 계좌" : "Deutsches Konto"}
                </p>
              </div>
              <div className="divide-y divide-gray-100">
                <AccountRow
                  label={o("accountHolder")}
                  value={ACCOUNT_DE.holder}
                  copyable={false}
                />
                <AccountRow
                  label={o("bank")}
                  value={ACCOUNT_DE.bank}
                  copyable={false}
                />
                <AccountRow label="IBAN" value={ACCOUNT_DE.iban} copyable />
                <AccountRow
                  label="BIC / SWIFT"
                  value={ACCOUNT_DE.bic}
                  copyable
                />
              </div>
            </div>
            {/* Korea */}
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
              <div className="flex items-center gap-2 bg-gray-50 px-5 py-2.5 sm:px-6">
                <span className="text-base">🇰🇷</span>
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                  {lang === "ko" ? "한국 계좌" : "Koreanisches Konto"}
                </p>
              </div>
              <div className="divide-y divide-gray-100">
                <AccountRow
                  label={o("accountHolder")}
                  value={ACCOUNT_KR.holder}
                  copyable={false}
                />
                <AccountRow
                  label={o("bank")}
                  value={ACCOUNT_KR.bank}
                  copyable={false}
                />
                <AccountRow
                  label={o("accountNumber")}
                  value={ACCOUNT_KR.accountNumber}
                  copyable
                />
                <AccountRow
                  label={o("reference")}
                  value={o("referencePlaceholder")}
                  copyable={false}
                  note
                />
              </div>
              <div className="px-5 py-3 sm:px-6">
                <TossButton
                  bank={ACCOUNT_KR.bank}
                  accountNumberRaw={ACCOUNT_KR.accountNumberRaw}
                  accountNumberDisplay={ACCOUNT_KR.accountNumber}
                  label={o("tossBtn")}
                  fallbackAlert={o("tossFallbackAlert")}
                />
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-gray-400">
            {o("accountNote")}
          </p>
        </section>

        {/* ── Online Payments ── */}
        <section>
          <SectionHeader
            title={o("onlineTitle")}
            subtitle={o("onlineSubtitle")}
            icon={<GlobeIcon />}
          />
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <PaymentCard
              icon={<PaypalIcon />}
              title={o("paypalTitle")}
              desc={o("paypalDesc")}
              btnLabel={o("paypalBtn")}
              href={PAYPAL_URL}
              color="from-blue-50 to-blue-100/60"
              btnColor="bg-blue-600 hover:bg-blue-700"
            />
            <PaymentCard
              icon={<WiseIcon />}
              title={o("wiseTitle")}
              desc={o("wiseDesc")}
              btnLabel={o("wiseBtn")}
              href={WISE_URL}
              color="from-emerald-50 to-emerald-100/60"
              btnColor="bg-emerald-600 hover:bg-emerald-700"
            />
            <PaymentCard
              icon={<GooglePayIcon />}
              title={o("googlePayTitle")}
              desc={o("googlePayDesc")}
              btnLabel={null}
              color="from-gray-50 to-gray-100/60"
            />
          </div>
        </section>

        {/* ── Usage ── */}
        <section>
          <SectionHeader title={o("usageTitle")} icon={<HeartIcon />} />
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {o("usageItems").map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-gray-200 sm:px-6"
              >
                <p className="font-semibold text-gray-900">{item.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Tax note ── */}
        <div className="rounded-xl bg-indigo-50 px-5 py-4 text-sm leading-relaxed text-indigo-900 ring-1 ring-indigo-100 sm:px-6 sm:py-5">
          <span className="mr-1.5 font-bold">💡</span>
          {o("taxNote")}
        </div>
      </div>
    </main>
  );
}

// ─── sub-components ───────────────────────────────────────────────────────────

function SectionHeader({ title, subtitle, icon }) {
  return (
    <div className="flex items-start gap-3 text-left">
      {icon && (
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
          <span className="h-5 w-5">{icon}</span>
        </div>
      )}
      <div className="min-w-0">
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        {subtitle && (
          <p className="mt-1.5 text-sm leading-relaxed text-gray-500">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

function AccountRow({ label, value, copyable, note }) {
  const { t } = useLanguage();
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast(t("offering.copiedLabel"));
    }).catch(() => {
      toast(value, 'info');
    });
  };

  return (
    <div className="flex items-center gap-3 px-5 py-3 sm:px-6">
      <p className="w-[88px] shrink-0 text-left text-xs font-medium text-gray-400">
        {label}
      </p>
      <p
        className={`min-w-0 flex-1 text-left text-sm font-semibold leading-snug ${note ? "italic text-gray-400" : "text-gray-800"}`}
      >
        {value}
      </p>
      {copyable && (
        <button
          onClick={handleCopy}
          className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            copied
              ? "bg-green-100 text-green-700"
              : "bg-gray-100 text-gray-600 hover:bg-indigo-50 hover:text-indigo-700"
          }`}
        >
          {copied ? `✓ ${t("offering.copiedLabel")}` : t("offering.copyLabel")}
        </button>
      )}
    </div>
  );
}

function TossButton({ bank, accountNumberRaw, accountNumberDisplay, label, fallbackAlert }) {
  const toast = useToast();
  const [status, setStatus] = useState(null); // null | 'launching' | 'fallback'

  const handleToss = async () => {
    setStatus('launching');
    const tossUrl = `supertoss://send?bank=${encodeURIComponent(bank)}&accountNo=${accountNumberRaw}`;

    let fallbackTimer = setTimeout(async () => {
      setStatus('fallback');
      try {
        await navigator.clipboard.writeText(accountNumberDisplay);
      } catch {
        // clipboard unavailable — toast still shows the message
      }
      toast(fallbackAlert, 'info', 5000);
      setStatus(null);
    }, 1500);

    const clearOnHide = () => {
      clearTimeout(fallbackTimer);
      setStatus(null);
      document.removeEventListener('visibilitychange', clearOnHide);
    };
    document.addEventListener('visibilitychange', clearOnHide);

    window.location.href = tossUrl;
  };

  return (
    <button
      onClick={handleToss}
      disabled={status === 'launching'}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600 active:scale-95 disabled:opacity-60"
    >
      <TossIcon />
      {status === 'launching' ? '…' : label}
    </button>
  );
}

function TossIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor">
      <path d="M12 2C8.5 2 6 4 6 7c0 2.5 1.5 4.5 3.5 5.5L8 22h8l-1.5-9.5C16.5 11.5 18 9.5 18 7c0-3-2.5-5-6-5zm0 2c2.5 0 4 1.5 4 3 0 2-1.5 3.5-4 4.5C9.5 10.5 8 9 8 7c0-1.5 1.5-3 4-3z" />
    </svg>
  );
}

function PaymentCard({ icon, title, desc, btnLabel, href, color, btnColor }) {
  return (
    <div
      className={`flex flex-col gap-3 rounded-2xl bg-gradient-to-br px-5 py-5 ring-1 ring-gray-200 sm:px-5 sm:py-6 ${color}`}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
          {icon}
        </div>
        <p className="font-bold text-gray-900">{title}</p>
      </div>
      <p className="flex-1 text-sm leading-relaxed text-gray-600">{desc}</p>
      {btnLabel && href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-1 block rounded-xl px-4 py-3 text-center text-sm font-semibold text-white transition ${btnColor}`}
        >
          {btnLabel}
        </a>
      ) : (
        <p className="mt-1 rounded-xl bg-white/70 px-4 py-3 text-center text-xs leading-relaxed text-gray-400 ring-1 ring-gray-200">
          PayPal 또는 Wise 연동 후 사용 가능
        </p>
      )}
    </div>
  );
}

// ─── icons ────────────────────────────────────────────────────────────────────

function BankIcon() {
  return (
    <svg
      className="h-full w-full"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75z"
      />
    </svg>
  );
}
function GlobeIcon() {
  return (
    <svg
      className="h-full w-full"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253M3 12a8.96 8.96 0 00.284 2.253m0 0A8.955 8.955 0 003 12"
      />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg
      className="h-full w-full"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
      />
    </svg>
  );
}

function PaypalIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
      <path
        d="M19.5 8.5C19.5 12.09 16.59 15 13 15H9.5l-1.5 6H5L8 3h7c2.485 0 4.5 2.015 4.5 4.5v1z"
        fill="#009CDE"
      />
      <path
        d="M17 6C17 9.314 14.314 12 11 12H7.5L6 18H3L6 3h7c2.209 0 4 1.791 4 3z"
        fill="#003087"
      />
    </svg>
  );
}
function WiseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
      <circle cx="12" cy="12" r="12" fill="#9FE870" />
      <path
        d="M7 9l3 6 2-4 2 4 3-6"
        stroke="#163300"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function GooglePayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
      <path
        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"
        fill="#fff"
        stroke="#e0e0e0"
        strokeWidth="1"
      />
      <text
        x="3.5"
        y="15.5"
        fontSize="6.5"
        fontWeight="700"
        fontFamily="sans-serif"
        fill="#4285F4"
      >
        G
      </text>
      <text
        x="9"
        y="15.5"
        fontSize="6.5"
        fontWeight="700"
        fontFamily="sans-serif"
        fill="#EA4335"
      >
        P
      </text>
      <text
        x="14"
        y="15.5"
        fontSize="6.5"
        fontWeight="700"
        fontFamily="sans-serif"
        fill="#FBBC05"
      >
        a
      </text>
      <text
        x="18"
        y="15.5"
        fontSize="6.5"
        fontWeight="700"
        fontFamily="sans-serif"
        fill="#34A853"
      >
        y
      </text>
    </svg>
  );
}
