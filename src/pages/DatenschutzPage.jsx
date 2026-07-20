import { useLanguage } from '../i18n/LanguageContext'
import SEO from '../components/SEO'

export default function DatenschutzPage() {
  const { lang } = useLanguage()
  const ko = lang === 'ko'

  return (
    <div className="bg-white">
      <SEO
        lang={lang}
        titleKo="Datenschutz | 라이프치히 한인교회"
        titleDe="Datenschutzerklärung | Koreanische Gemeinde Leipzig"
        descKo="라이프치히 한인교회 개인정보처리방침 (DSGVO)"
        descDe="Datenschutzerklärung der Koreanisch Evangelischen Gemeinde in Leipzig gemäß DSGVO."
      />

      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 sm:py-20">
        {/* Page title */}
        <div className="mb-10 border-b border-gray-100 pb-6">
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-indigo-500">
            {ko ? '개인정보 보호' : 'Datenschutz'}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
            Datenschutzerklärung
          </h1>
          {ko && (
            <p className="mt-2 text-sm text-gray-400">
              EU 일반 개인정보 보호 규정(DSGVO)에 따른 개인정보처리방침입니다.
            </p>
          )}
        </div>

        <div className="space-y-10 text-sm leading-relaxed text-gray-700">

          <Section title="1. Verantwortlicher">
            <p className="font-semibold text-gray-900">
              Koreanisch Evangelische Gemeinde in Leipzig
            </p>
            <p className="mt-1">
              Eisenbahnstraße 17, 04315 Leipzig<br />
              E-Mail:{' '}
              <a
                href="mailto:info@kkgl.de"
                className="text-indigo-600 underline underline-offset-2 hover:text-indigo-800"
              >
                info@kkgl.de
              </a>
            </p>
          </Section>

          <Section title="2. Grundsatz der Datensparsamkeit">
            <p>
              Diese Website wird von einer Kirchengemeinde betrieben und erhebt von
              regulären Besucherinnen und Besuchern <strong>keine personenbezogenen Daten</strong>.
              Es werden keine Tracking-Tools (z. B. Google Analytics), keine
              Werbe-Cookies und keine Nutzerprofile erstellt.
            </p>
          </Section>

          <Section title="3. Hosting und technische Infrastruktur">
            <p>
              Die Website wird über <strong>Firebase Hosting</strong> (Google LLC,
              1600 Amphitheatre Parkway, Mountain View, CA 94043, USA) gehostet.
              Bei jedem Abruf der Website werden automatisch technische Zugriffsdaten
              (IP-Adresse, Browsertyp, Datum und Uhrzeit) im Server-Log von Google
              erfasst. Diese Daten sind für den Betrieb notwendig und werden nicht
              mit anderen Daten zusammengeführt.
            </p>
            <p className="mt-3">
              Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse
              am sicheren Betrieb der Website).
            </p>
            <p className="mt-3">
              Weitere Informationen:{' '}
              <a
                href="https://firebase.google.com/support/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 underline underline-offset-2 hover:text-indigo-800"
              >
                Firebase Datenschutzrichtlinie
              </a>
            </p>
          </Section>

          <Section title="4. Firebase-Dienste (Datenbank & Speicher)">
            <p>
              Öffentlich zugängliche Inhalte (Gottesdienstzeiten, Ankündigungen,
              Fotos, Gemeindeblätter) werden in <strong>Firebase Firestore</strong>{' '}
              und <strong>Firebase Storage</strong> gespeichert. Diese Dienste
              werden ebenfalls von Google LLC betrieben und sind auf Server in der
              EU oder den USA gehostet.
            </p>
            <p className="mt-3">
              Diese Daten sind rein inhaltlicher Natur und enthalten keine
              personenbezogenen Informationen von Besucherinnen und Besuchern.
            </p>
          </Section>

          <Section title="5. Administratorzugang (Firebase Authentication)">
            <p>
              Der Administrationsbereich dieser Website ist passwortgeschützt.
              Nur autorisierten Personen (Gemeindemitarbeiter) ist der Zugang
              gestattet. Dabei wird <strong>Firebase Authentication</strong>{' '}
              verwendet, welche E-Mail-Adresse und verschlüsseltes Passwort
              speichert.
            </p>
            <p className="mt-3">
              Diese Daten werden ausschließlich zur Authentifizierung verwendet
              und nicht an Dritte weitergegeben.
            </p>
            <p className="mt-3">
              Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO.
            </p>
          </Section>

          <Section title="6. Kontaktaufnahme per E-Mail">
            <p>
              Wenn Sie uns per E-Mail kontaktieren, werden die von Ihnen
              mitgeteilten Daten (Name, E-Mail-Adresse, Nachrichteninhalt)
              ausschließlich zur Bearbeitung Ihrer Anfrage verwendet und nicht
              ohne Ihre Einwilligung an Dritte weitergegeben.
            </p>
            <p className="mt-3">
              Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO.
            </p>
          </Section>

          <Section title="7. Ihre Rechte als betroffene Person (Art. 15–22 DSGVO)">
            <p>Sie haben das Recht auf:</p>
            <ul className="mt-2 space-y-1.5 pl-4">
              {[
                'Auskunft über Ihre gespeicherten Daten (Art. 15 DSGVO)',
                'Berichtigung unrichtiger Daten (Art. 16 DSGVO)',
                'Löschung Ihrer Daten (Art. 17 DSGVO)',
                'Einschränkung der Verarbeitung (Art. 18 DSGVO)',
                'Datenübertragbarkeit (Art. 20 DSGVO)',
                'Widerspruch gegen die Verarbeitung (Art. 21 DSGVO)',
              ].map((r) => (
                <li key={r} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                  {r}
                </li>
              ))}
            </ul>
            <p className="mt-3">
              Zur Ausübung Ihrer Rechte wenden Sie sich bitte per E-Mail an:{' '}
              <a
                href="mailto:info@kkgl.de"
                className="text-indigo-600 underline underline-offset-2 hover:text-indigo-800"
              >
                info@kkgl.de
              </a>
            </p>
          </Section>

          <Section title="8. Beschwerderecht bei der Aufsichtsbehörde">
            <p>
              Sie haben das Recht, sich bei der zuständigen Datenschutzaufsichtsbehörde
              zu beschweren:
            </p>
            <p className="mt-3 font-medium text-gray-900">
              Sächsischer Datenschutzbeauftragter
            </p>
            <p>
              Devrientstraße 5, 01067 Dresden<br />
              Web:{' '}
              <a
                href="https://www.saechsdsb.de"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 underline underline-offset-2 hover:text-indigo-800"
              >
                www.saechsdsb.de
              </a>
            </p>
          </Section>

          <Section title="9. Aktualität dieser Datenschutzerklärung">
            <p>
              Diese Datenschutzerklärung ist aktuell gültig und datiert vom
              Juli 2026. Durch die Weiterentwicklung der Website oder aufgrund
              geänderter gesetzlicher Vorgaben kann eine Anpassung notwendig werden.
            </p>
          </Section>

        </div>
      </div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div>
      <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-400">
        {title}
      </h2>
      <div className="rounded-xl bg-gray-50 px-5 py-4 ring-1 ring-gray-100">
        {children}
      </div>
    </div>
  )
}
