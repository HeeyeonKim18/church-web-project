import { useLanguage } from '../i18n/LanguageContext'
import SEO from '../components/SEO'

export default function ImpressumPage() {
  const { lang } = useLanguage()
  const ko = lang === 'ko'

  return (
    <div className="bg-white">
      <SEO
        lang={lang}
        titleKo="Impressum | 라이프치히 한인교회"
        titleDe="Impressum | Koreanische Gemeinde Leipzig"
        descKo="라이프치히 한인교회 Impressum (법적 고지)"
        descDe="Impressum der Koreanisch Evangelischen Gemeinde in Leipzig gemäß § 5 TMG."
      />

      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 sm:py-20">
        {/* Page title */}
        <div className="mb-10 border-b border-gray-100 pb-6">
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-indigo-500">
            {ko ? '법적 고지' : 'Rechtliches'}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
            Impressum
          </h1>
          {ko && (
            <p className="mt-2 text-sm text-gray-400">
              독일 전기통신미디어법 § 5 TMG에 따른 법적 고지입니다.
            </p>
          )}
        </div>

        <div className="space-y-10 text-sm leading-relaxed text-gray-700">

          {/* Angaben gemäß § 5 TMG */}
          <Section title="Angaben gemäß § 5 TMG">
            <p className="font-semibold text-gray-900">
              Koreanisch Evangelische Gemeinde in Leipzig
            </p>
            <p className="mt-1">
              Eisenbahnstraße 17<br />
              04315 Leipzig<br />
              Deutschland
            </p>
          </Section>

          {/* Vertreten durch */}
          <Section title="Vertreten durch">
            <p>
              Pfarrer / 담임목사<br />
              <span className="text-gray-500 italic">
                (Name des Verantwortlichen bitte hier eintragen)
              </span>
            </p>
          </Section>

          {/* Kontakt */}
          <Section title="Kontakt">
            <p>
              E-Mail:{' '}
              <a
                href="mailto:info@kkgl.de"
                className="text-indigo-600 underline underline-offset-2 hover:text-indigo-800"
              >
                info@kkgl.de
              </a>
            </p>
            <p className="mt-1 text-xs text-gray-400">
              * Bitte ersetzen Sie diese E-Mail-Adresse durch Ihre tatsächliche Kontaktadresse.
            </p>
          </Section>

          {/* Rechtsform */}
          <Section title="Rechtsform und Zweck">
            <p>
              Die Koreanisch Evangelische Gemeinde in Leipzig ist eine christliche
              Religionsgemeinschaft und als nicht eingetragene Körperschaft des
              privaten Rechts tätig. Sie verfolgt ausschließlich religiöse und
              gemeinnützige Zwecke.
            </p>
          </Section>

          {/* Inhaltlich Verantwortlicher */}
          <Section title="Inhaltlich Verantwortlicher gemäß § 55 Abs. 2 RStV">
            <p>
              Pfarrer / 담임목사<br />
              Eisenbahnstraße 17, 04315 Leipzig
            </p>
          </Section>

          {/* Haftung */}
          <Section title="Haftung für Inhalte">
            <p>
              Als Diensteanbieter sind wir gemäß § 7 Abs. 1 TMG für eigene Inhalte
              auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach
              §§ 8 bis 10 TMG sind wir als Diensteanbieter jedoch nicht verpflichtet,
              übermittelte oder gespeicherte fremde Informationen zu überwachen oder
              nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit
              hinweisen.
            </p>
            <p className="mt-3">
              Verpflichtungen zur Entfernung oder Sperrung der Nutzung von
              Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt.
              Eine diesbezügliche Haftung ist jedoch erst ab dem Zeitpunkt der
              Kenntnis einer konkreten Rechtsverletzung möglich. Bei Bekanntwerden
              von entsprechenden Rechtsverletzungen werden wir diese Inhalte
              umgehend entfernen.
            </p>
          </Section>

          {/* Urheberrecht */}
          <Section title="Urheberrecht">
            <p>
              Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen
              Seiten unterliegen dem deutschen Urheberrecht. Die Vervielfältigung,
              Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der
              Grenzen des Urheberrechtes bedürfen der schriftlichen Zustimmung des
              jeweiligen Autors bzw. Erstellers.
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
