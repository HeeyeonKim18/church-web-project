import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebaseConfig";

const BLANK_SESSION = () => ({
  name_ko: "",
  name_de: "",
  time: "",
  location_ko: "",
  location_de: "",
});
const BLANK_SERVICE = () => ({
  day_ko: "",
  day_de: "",
  sessions: [BLANK_SESSION()],
});
const BLANK_VALUE = () => ({
  title_ko: "",
  title_de: "",
  body_ko: "",
  body_de: "",
});

const DEFAULT = {
  motto_ko:
    "믿음과 소망과 사랑이 있는 곳 — 모든 사람이 환영받고, 모든 이야기가 소중하며, 모든 마음이 쉴 수 있는 곳입니다.",
  motto_de:
    "Ein Ort des Glaubens, der Hoffnung und der Liebe — wo jeder willkommen ist.",
  intro_ko: "",
  intro_de: "",
  about_subtitle_ko: "독일 속의 한인 공동체 — 믿음과 사랑으로 함께합니다.",
  about_subtitle_de:
    "Eine koreanische Gemeinschaft in Deutschland — zusammen im Glauben und in der Liebe.",
  story_title_ko: "함께 시작한 작은 공동체",
  story_title_de: "Eine kleine Gemeinschaft, gemeinsam begonnen",
  story_body_ko:
    "라이프치히 한인교회는 독일에서 살아가는 한인 성도들과 교회에 관심 있는 독일 이웃들이 함께 모여 세운 작은 공동체입니다. 낯선 땅에서 고향의 언어로 하나님을 예배하고, 서로의 삶을 나누며 위로와 격려를 주고받습니다.",
  story_body_de:
    "Die Koreanische Gemeinde Leipzig ist eine kleine Gemeinschaft, gegründet von koreanischen Gläubigen und deutschen Nachbarn. In einem fremden Land beten wir in unserer Muttersprache zu Gott und teilen unser Leben miteinander.",
  vision_title_ko: "함께 꿈꾸는 미래",
  vision_title_de: "Eine Zukunft, die wir gemeinsam träumen",
  vision_body_ko:
    "우리는 독일 사회 속에서 한인 공동체와 지역 이웃이 함께 어우러지는 다문화 교회를 꿈꿉니다. 언어와 문화의 벽을 넘어, 그리스도 안에서 하나 되는 공동체를 세워가겠습니다.",
  vision_body_de:
    "Wir träumen von einer multikulturellen Gemeinde, in der koreanische und deutsche Gemeindemitglieder miteinander leben. Über Sprach- und Kulturgrenzen hinweg wollen wir in Christus eins werden.",
  pastor_name: "홍길동 목사",
  pastor_role_ko: "담임목사",
  pastor_role_de: "Hauptpastor",
  pastor_bio_ko:
    "신학대학원을 졸업한 후 10년간 한인 디아스포라 사역에 헌신해 왔습니다. 독일 한인 공동체를 섬기며 믿음과 문화가 조화를 이루는 교회를 세우기 위해 노력하고 있습니다.",
  pastor_bio_de:
    "Nach seinem Theologiestudium hat er sich 10 Jahre lang dem koreanischen Diaspora-Dienst gewidmet. Er bemüht sich, eine Gemeinde aufzubauen, in der Glaube und Kultur in Harmonie stehen.",
  values: [
    {
      title_ko: "하나님을 사랑하라",
      title_de: "Gott lieben",
      body_ko:
        "예배, 기도, 성경 말씀을 통해 하나님과 진실한 관계를 추구합니다.",
      body_de:
        "Durch Gottesdienst, Gebet und das Wort Gottes suchen wir eine echte Beziehung zu Gott.",
    },
    {
      title_ko: "사람을 사랑하라",
      title_de: "Menschen lieben",
      body_ko:
        "모든 사람은 하나님의 형상으로 지음받았습니다. 열린 마음과 진심 어린 사랑으로 모든 이를 환영합니다.",
      body_de:
        "Jeder Mensch ist nach Gottes Ebenbild geschaffen. Wir heißen jeden mit offenem Herzen willkommen.",
    },
    {
      title_ko: "세상을 섬겨라",
      title_de: "Der Welt dienen",
      body_ko:
        "지역 사회 봉사와 세계 선교를 통해 하나님의 사랑을 우리 울타리 밖으로 전합니다.",
      body_de:
        "Durch lokales Engagement und Weltmission tragen wir Gottes Liebe über unsere Grenzen hinaus.",
    },
  ],
  services: [
    {
      day_ko: "주일",
      day_de: "Sonntag",
      sessions: [
        {
          name_ko: "주일 예배",
          name_de: "Gottesdienst",
          time: "10:00",
          location_ko: "본당 예배실",
          location_de: "Hauptsaal",
        },
        {
          name_ko: "온라인 예배",
          name_de: "Online-Gottesdienst",
          time: "11:00",
          location_ko: "온라인",
          location_de: "Online",
        },
        {
          name_ko: "주일학교 (어린이)",
          name_de: "Sonntagsschule (Kinder)",
          time: "11:00",
          location_ko: "성가대실",
          location_de: "Choraum",
        },
        {
          name_ko: "주일학교 (청소년)",
          name_de: "Sonntagsschule (Jugend)",
          time: "13:00",
          location_ko: "두더지 예배실",
          location_de: "Dudi-Raum",
        },
      ],
    },
    {
      day_ko: "토요일",
      day_de: "Samstag",
      sessions: [
        {
          name_ko: "청년예배",
          name_de: "Jugendgottesdienst",
          time: "15:00",
          location_ko: "본당 예배실",
          location_de: "Hauptsaal",
        },
        {
          name_ko: "자녀와 함께 새벽기도 (첫째 주)",
          name_de: "Familienfrühgebet (1. Samstag)",
          time: "06:00",
          location_ko: "본당 예배실",
          location_de: "Hauptsaal",
        },
      ],
    },
    {
      day_ko: "수요일",
      day_de: "Mittwoch",
      sessions: [
        {
          name_ko: "수요 말씀/기도",
          name_de: "Bibelstunde / Gebet",
          time: "19:00",
          location_ko: "본당 예배실",
          location_de: "Hauptsaal",
        },
        {
          name_ko: "새벽기도회 (월~토)",
          name_de: "Frühgebet (Mo–Sa)",
          time: "06:00",
          location_ko: "본당 예배실",
          location_de: "Hauptsaal",
        },
      ],
    },
  ],
  address: "Eisenbahnstraße 17, 04315 Leipzig",
  phone: "",
  email: "",
  sns_instagram: "https://www.instagram.com/leipzig_hanin/",
  sns_facebook: "https://www.facebook.com/LeipzigK/?locale=ko_KR",
  sns_youtube:
    "https://www.youtube.com/@%EB%9D%BC%EC%9D%B4%ED%94%84%EC%B9%98%ED%9E%88%ED%95%9C%EC%9D%B8%EA%B5%90%ED%9A%8C",
};

export default function ChurchInfoAdmin() {
  const [form, setForm] = useState(DEFAULT);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    getDoc(doc(db, "church_info", "main")).then((snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setForm({
          ...DEFAULT,
          ...data,
          sns_instagram: data.sns_instagram || DEFAULT.sns_instagram,
          sns_facebook: data.sns_facebook || DEFAULT.sns_facebook,
          sns_youtube: data.sns_youtube || DEFAULT.sns_youtube,
          address: data.address || DEFAULT.address,
          services: data.services?.length ? data.services : DEFAULT.services,
          values: data.values?.length ? data.values : DEFAULT.values,
        });
      }
    });
  }, []);

  // ── immutable helpers ────────────────────────────────────────────────────────

  const setTop = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const setService = (si, key) => (e) =>
    setForm((f) => ({
      ...f,
      services: f.services.map((s, i) =>
        i === si ? { ...s, [key]: e.target.value } : s,
      ),
    }));

  const setSession = (si, ssi, key) => (e) =>
    setForm((f) => ({
      ...f,
      services: f.services.map((s, i) =>
        i !== si
          ? s
          : {
              ...s,
              sessions: s.sessions.map((ss, j) =>
                j === ssi ? { ...ss, [key]: e.target.value } : ss,
              ),
            },
      ),
    }));

  const addSession = (si) =>
    setForm((f) => ({
      ...f,
      services: f.services.map((s, i) =>
        i === si ? { ...s, sessions: [...s.sessions, BLANK_SESSION()] } : s,
      ),
    }));

  const removeSession = (si, ssi) =>
    setForm((f) => ({
      ...f,
      services: f.services.map((s, i) =>
        i === si
          ? { ...s, sessions: s.sessions.filter((_, j) => j !== ssi) }
          : s,
      ),
    }));

  const addService = () =>
    setForm((f) => ({ ...f, services: [...f.services, BLANK_SERVICE()] }));

  const removeService = (si) =>
    setForm((f) => ({ ...f, services: f.services.filter((_, i) => i !== si) }));

  const setValue = (vi, key) => (e) =>
    setForm((f) => ({
      ...f,
      values: f.values.map((v, i) =>
        i === vi ? { ...v, [key]: e.target.value } : v,
      ),
    }));

  const addValue = () =>
    setForm((f) => ({ ...f, values: [...f.values, BLANK_VALUE()] }));

  const removeValue = (vi) =>
    setForm((f) => ({ ...f, values: f.values.filter((_, i) => i !== vi) }));

  // ── save ────────────────────────────────────────────────────────────────────

  const handleSave = async () => {
    setStatus("saving");
    try {
      await setDoc(doc(db, "church_info", "main"), form);
      setStatus("saved");
      setTimeout(() => setStatus("idle"), 3000);
    } catch {
      setStatus("error");
    }
  };

  // ── render ──────────────────────────────────────────────────────────────────

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* ── 홈 표어 ── */}
      <Card title="홈 표어" subtitle="Hauptseite · Motto / Tagline">
        <BiField
          label="한국어"
          value={form.motto_ko}
          onChange={setTop("motto_ko")}
          placeholder="믿음과 소망과 사랑이 있는 곳…"
          rows={2}
        />
        <BiField
          label="Deutsch"
          value={form.motto_de}
          onChange={setTop("motto_de")}
          placeholder="Ein Ort des Glaubens…"
          rows={2}
        />
      </Card>

      {/* ── 교회 소개 페이지 ── */}
      <Card title="교회 소개 페이지" subtitle="Über uns · Seiteninhalte">
        <SectionDivider label="부제목 / Untertitel" />
        <BiField
          label="한국어"
          value={form.about_subtitle_ko}
          onChange={setTop("about_subtitle_ko")}
          rows={2}
        />
        <BiField
          label="Deutsch"
          value={form.about_subtitle_de}
          onChange={setTop("about_subtitle_de")}
          rows={2}
        />

        <SectionDivider label="우리의 이야기 / Unsere Geschichte" />
        <Field label="제목 (한국어)">
          <input
            value={form.story_title_ko}
            onChange={setTop("story_title_ko")}
            className={inputCls}
            placeholder="함께 시작한 작은 공동체"
          />
        </Field>
        <Field label="Titel (Deutsch)">
          <input
            value={form.story_title_de}
            onChange={setTop("story_title_de")}
            className={inputCls}
            placeholder="Eine kleine Gemeinschaft…"
          />
        </Field>
        <BiField
          label="본문 (한국어)"
          value={form.story_body_ko}
          onChange={setTop("story_body_ko")}
          rows={4}
        />
        <BiField
          label="Text (Deutsch)"
          value={form.story_body_de}
          onChange={setTop("story_body_de")}
          rows={4}
        />

        <SectionDivider label="비전 / Vision" />
        <Field label="제목 (한국어)">
          <input
            value={form.vision_title_ko}
            onChange={setTop("vision_title_ko")}
            className={inputCls}
            placeholder="함께 꿈꾸는 미래"
          />
        </Field>
        <Field label="Titel (Deutsch)">
          <input
            value={form.vision_title_de}
            onChange={setTop("vision_title_de")}
            className={inputCls}
            placeholder="Eine Zukunft…"
          />
        </Field>
        <BiField
          label="본문 (한국어)"
          value={form.vision_body_ko}
          onChange={setTop("vision_body_ko")}
          rows={3}
        />
        <BiField
          label="Text (Deutsch)"
          value={form.vision_body_de}
          onChange={setTop("vision_body_de")}
          rows={3}
        />

        <SectionDivider label="목사 소개 / Pastor" />
        <Field label="이름 (Name)">
          <input
            value={form.pastor_name}
            onChange={setTop("pastor_name")}
            className={inputCls}
            placeholder="홍길동 목사"
          />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="직함 (한국어)">
            <input
              value={form.pastor_role_ko}
              onChange={setTop("pastor_role_ko")}
              className={inputCls}
              placeholder="담임목사"
            />
          </Field>
          <Field label="Titel (Deutsch)">
            <input
              value={form.pastor_role_de}
              onChange={setTop("pastor_role_de")}
              className={inputCls}
              placeholder="Hauptpastor"
            />
          </Field>
        </div>
        <BiField
          label="소개글 (한국어)"
          value={form.pastor_bio_ko}
          onChange={setTop("pastor_bio_ko")}
          rows={3}
        />
        <BiField
          label="Biografie (Deutsch)"
          value={form.pastor_bio_de}
          onChange={setTop("pastor_bio_de")}
          rows={3}
        />

        <SectionDivider label="핵심 가치 카드 / Kernwerte" />
        <div className="space-y-4">
          {form.values.map((v, vi) => (
            <div
              key={vi}
              className="rounded-xl bg-gray-50 p-4 ring-1 ring-gray-200"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                  가치 {vi + 1}
                </span>
                {form.values.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeValue(vi)}
                    className="text-xs text-red-400 hover:text-red-600"
                  >
                    삭제
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="제목 (한국어)">
                  <input
                    value={v.title_ko}
                    onChange={setValue(vi, "title_ko")}
                    className={inputCls}
                    placeholder="하나님을 사랑하라"
                  />
                </Field>
                <Field label="Titel (Deutsch)">
                  <input
                    value={v.title_de}
                    onChange={setValue(vi, "title_de")}
                    className={inputCls}
                    placeholder="Gott lieben"
                  />
                </Field>
                <Field label="내용 (한국어)">
                  <textarea
                    rows={2}
                    value={v.body_ko}
                    onChange={setValue(vi, "body_ko")}
                    className={`${inputCls} resize-none`}
                  />
                </Field>
                <Field label="Text (Deutsch)">
                  <textarea
                    rows={2}
                    value={v.body_de}
                    onChange={setValue(vi, "body_de")}
                    className={`${inputCls} resize-none`}
                  />
                </Field>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={addValue}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-gray-300 py-3 text-sm font-medium text-gray-500 transition hover:border-indigo-400 hover:text-indigo-600"
          >
            + 가치 카드 추가
          </button>
        </div>
      </Card>

      {/* ── 예배 시간 ── */}
      <Card title="예배 시간" subtitle="Gottesdienstzeiten">
        <div className="space-y-4">
          {form.services.map((svc, si) => (
            <div
              key={si}
              className="rounded-xl bg-gray-50 p-4 ring-1 ring-gray-200"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                  예배 {si + 1}
                </span>
                {form.services.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeService(si)}
                    className="text-xs text-red-400 hover:text-red-600"
                  >
                    삭제
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="요일 (한국어)">
                  <input
                    value={svc.day_ko}
                    onChange={setService(si, "day_ko")}
                    className={inputCls}
                    placeholder="주일 예배"
                  />
                </Field>
                <Field label="Tag (Deutsch)">
                  <input
                    value={svc.day_de}
                    onChange={setService(si, "day_de")}
                    className={inputCls}
                    placeholder="Sonntagsgottesdienst"
                  />
                </Field>
              </div>
              <div className="mt-3 space-y-2">
                {svc.sessions.map((ss, ssi) => (
                  <div key={ssi} className="space-y-2">
                    <div className="flex items-end gap-2">
                      <Field label="이름 (KO)" className="flex-1">
                        <input
                          value={ss.name_ko}
                          onChange={setSession(si, ssi, "name_ko")}
                          className={inputCls}
                          placeholder="한국어 예배"
                        />
                      </Field>
                      <Field label="Name (DE)" className="flex-1">
                        <input
                          value={ss.name_de}
                          onChange={setSession(si, ssi, "name_de")}
                          className={inputCls}
                          placeholder="Kor. Gottesdienst"
                        />
                      </Field>
                      <Field label="시간" className="w-24 shrink-0">
                        <input
                          value={ss.time}
                          onChange={setSession(si, ssi, "time")}
                          className={inputCls}
                          placeholder="11:00"
                        />
                      </Field>
                    </div>
                    <div className="flex items-end gap-2">
                      <Field label="장소 (KO)" className="flex-1">
                        <input
                          value={ss.location_ko || ""}
                          onChange={setSession(si, ssi, "location_ko")}
                          className={inputCls}
                          placeholder="본당 예배실"
                        />
                      </Field>
                      <Field label="Ort (DE)" className="flex-1">
                        <input
                          value={ss.location_de || ""}
                          onChange={setSession(si, ssi, "location_de")}
                          className={inputCls}
                          placeholder="Hauptsaal"
                        />
                      </Field>
                    </div>
                    {svc.sessions.length > 1 && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeSession(si, ssi)}
                          className="text-xs text-gray-400 transition hover:text-red-500"
                        >
                          세션 삭제
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => addSession(si)}
                className="mt-3 text-xs font-medium text-indigo-500 hover:text-indigo-700"
              >
                + 예배 세션 추가
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addService}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-gray-300 py-3 text-sm font-medium text-gray-500 transition hover:border-indigo-400 hover:text-indigo-600"
          >
            + 예배 일정 추가
          </button>
        </div>
      </Card>

      {/* ── 연락처 + SNS ── */}
      <Card title="연락처 및 SNS" subtitle="Kontakt & Social Media">
        <SectionDivider label="연락처 / Kontakt" />
        <Field label="주소 / Adresse">
          <input
            value={form.address}
            onChange={setTop("address")}
            className={inputCls}
            placeholder="123 Kirchstraße, 10115 Berlin"
          />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="전화 / Telefon">
            <input
              value={form.phone}
              onChange={setTop("phone")}
              className={inputCls}
              placeholder="+49 30 12345678"
            />
          </Field>
          <Field label="이메일 / E-Mail">
            <input
              value={form.email}
              onChange={setTop("email")}
              className={inputCls}
              placeholder="hallo@gnadengemeinde.de"
            />
          </Field>
        </div>

        <SectionDivider label="소셜 미디어 / Social Media" />
        <p className="text-xs text-gray-400">
          사용하지 않는 항목은 비워두세요. 비워두면 아이콘이 숨겨집니다.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Instagram URL">
            <div className="flex items-center gap-2">
              <InstagramIcon />
              <input
                value={form.sns_instagram}
                onChange={setTop("sns_instagram")}
                className={inputCls}
                placeholder="https://instagram.com/…"
              />
            </div>
          </Field>
          <Field label="Facebook URL">
            <div className="flex items-center gap-2">
              <FacebookIcon />
              <input
                value={form.sns_facebook}
                onChange={setTop("sns_facebook")}
                className={inputCls}
                placeholder="https://facebook.com/…"
              />
            </div>
          </Field>
          <Field label="YouTube URL">
            <div className="flex items-center gap-2">
              <YoutubeIcon />
              <input
                value={form.sns_youtube}
                onChange={setTop("sns_youtube")}
                className={inputCls}
                placeholder="https://youtube.com/…"
              />
            </div>
          </Field>
        </div>
      </Card>

      {/* Save */}
      <div className="flex items-center justify-end gap-3 pb-8">
        {status === "saved" && (
          <span className="text-sm font-medium text-green-600">
            ✓ 저장되었습니다
          </span>
        )}
        {status === "error" && (
          <span className="text-sm text-red-500">
            저장 실패. 다시 시도해 주세요.
          </span>
        )}
        <button
          onClick={handleSave}
          disabled={status === "saving"}
          className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          {status === "saving" ? "저장 중…" : "저장"}
        </button>
      </div>
    </div>
  );
}

// ── sub-components ─────────────────────────────────────────────────────────────

function Card({ title, subtitle, children }) {
  return (
    <div className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
      <div className="border-b border-gray-100 px-6 py-4">
        <h2 className="text-sm font-bold text-gray-900">{title}</h2>
        {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
      </div>
      <div className="space-y-4 px-6 py-5">{children}</div>
    </div>
  );
}

function SectionDivider({ label }) {
  return (
    <div className="flex items-center gap-3 pt-1">
      <span className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
        {label}
      </span>
      <div className="flex-1 border-t border-gray-100" />
    </div>
  );
}

function Field({ label, children, className }) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-xs font-medium text-gray-600">
        {label}
      </label>
      {children}
    </div>
  );
}

function BiField({ label, value, onChange, placeholder, rows = 2 }) {
  return (
    <Field label={label}>
      <textarea
        rows={rows}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`${inputCls} resize-y`}
      />
    </Field>
  );
}

function TrashIcon() {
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
        d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
      />
    </svg>
  );
}
function InstagramIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0 text-pink-500"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  );
}
function FacebookIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0 text-blue-600"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}
function YoutubeIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0 text-red-600"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M23.495 6.205a3.007 3.007 0 00-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 00.527 6.205a31.247 31.247 0 00-.522 5.805 31.247 31.247 0 00.522 5.783 3.007 3.007 0 002.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 002.088-2.088 31.247 31.247 0 00.5-5.783 31.247 31.247 0 00-.5-5.805zM9.609 15.601V8.408l6.264 3.602z" />
    </svg>
  );
}

const inputCls =
  "w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";
