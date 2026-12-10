import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  HeartPulse,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Utensils,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { formatWhatsAppUrl } from '../utils/formatters';

function DifferentialIcon({ name }: { name: string }) {
  switch (name) {
    case 'HeartPulse':
      return <HeartPulse className="w-6 h-6" />;
    case 'ClipboardCheck':
      return <ClipboardCheck className="w-6 h-6" />;
    case 'Utensils':
      return <Utensils className="w-6 h-6" />;
    default:
      return <ShieldCheck className="w-6 h-6" />;
  }
}

/** Atraso escalonado para animações de entrada em listas. */
function delay(index: number, step = 90): CSSProperties {
  return { '--reveal-delay': `${index * step}ms` } as CSSProperties;
}

export function LandingPage() {
  const { clinicConfig, user } = useAuth();
  const { landing } = clinicConfig;
  useScrollReveal();

  const whatsappLink = formatWhatsAppUrl(
    clinicConfig.whatsapp,
    `Olá! Gostaria de agendar uma visita para conhecer o ${clinicConfig.clinicName}.`
  );
  const phoneHref = `tel:${clinicConfig.phone.replace(/\D/g, '')}`;
  const initials = clinicConfig.clinicName.slice(0, 2).toUpperCase();
  const brand = clinicConfig.primaryColor;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-3 focus:rounded-lg focus:bg-white focus:text-sm focus:font-semibold focus:text-teal-800 focus:shadow-lg"
      >
        Pular para o conteúdo
      </a>

      {/* ---------- Header ---------- */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <a href="#inicio" className="flex items-center gap-3 min-w-0 min-h-11">
            {clinicConfig.logoUrl ? (
              <img
                src={clinicConfig.logoUrl}
                alt={clinicConfig.clinicName}
                className="h-9 w-auto object-contain"
              />
            ) : (
              <span
                aria-hidden="true"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-sm"
                style={{ backgroundColor: brand }}
              >
                {initials}
              </span>
            )}
            <span className="font-semibold text-base text-slate-900 truncate">
              {clinicConfig.clinicName}
            </span>
          </a>

          <nav aria-label="Seções da página" className="hidden lg:flex items-center gap-1 text-sm font-medium">
            {[
              ['#diferenciais', 'Diferenciais'],
              ['#rotina', 'Rotina'],
              ['#estrutura', 'Estrutura'],
              ['#visita', 'Agendar visita'],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="inline-flex items-center min-h-11 px-3 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                {label}
              </a>
            ))}
          </nav>

          <Link
            to={user ? '/dashboard' : '/login'}
            className="inline-flex items-center gap-2 min-h-11 px-3.5 rounded-lg text-sm font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
          >
            <Lock className="w-4 h-4 text-slate-500" />
            <span>{user ? 'Acessar Painel' : 'Área da Equipe'}</span>
          </Link>
        </div>
      </header>

      <main id="conteudo" className="flex-1">
        {/* ---------- Hero ---------- */}
        <section
          id="inicio"
          className="relative overflow-hidden bg-gradient-to-b from-teal-50/80 via-white to-white"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -right-24 w-[28rem] h-[28rem] rounded-full bg-teal-200/40 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -left-40 w-[24rem] h-[24rem] rounded-full bg-emerald-100/60 blur-3xl"
          />

          <div className="relative max-w-6xl mx-auto px-4 pt-10 pb-16 sm:pt-16 lg:pt-20 lg:pb-24 grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-6 animate-fade-up">
              <span
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase bg-white/80 border border-teal-200 shadow-sm"
                style={{ color: brand }}
              >
                <ShieldCheck className="w-4 h-4" />
                Instituição de Longa Permanência para Idosos
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-slate-900 leading-[1.08] text-balance">
                {clinicConfig.clinicName}
              </h1>

              <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-xl">
                {clinicConfig.tagline}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-1">
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2 min-h-14 px-6 rounded-xl whitespace-nowrap text-white font-semibold text-base shadow-lg shadow-teal-900/15 hover:shadow-xl hover:-translate-y-0.5 transition-all"
                  style={{ backgroundColor: brand }}
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Agendar Visita pelo WhatsApp</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  <span className="sr-only">(abre em nova aba)</span>
                </a>

                <a
                  href={phoneHref}
                  aria-label={`Ligar para ${clinicConfig.phone}`}
                  className="inline-flex items-center justify-center gap-2 min-h-14 px-6 rounded-xl whitespace-nowrap bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-800 font-semibold text-base transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>{clinicConfig.phone}</span>
                </a>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-slate-200/80 max-w-xl">
                <span className="mt-0.5 w-9 h-9 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center shrink-0">
                  <HeartPulse className="w-4 h-4" />
                </span>
                <p className="text-sm text-slate-600 leading-relaxed">
                  <span className="block font-semibold text-slate-900">Responsabilidade Técnica</span>
                  {clinicConfig.technicalManager}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 relative animate-fade-up [animation-delay:150ms]">
              <div
                aria-hidden="true"
                className="absolute -inset-3 sm:-inset-4 rounded-[2.25rem] rotate-2 opacity-90"
                style={{ background: `linear-gradient(135deg, ${brand}33, #99f6e4 60%, transparent)` }}
              />
              <img
                src={landing.heroImage.src}
                alt={landing.heroImage.alt}
                width={1600}
                height={1067}
                fetchPriority="high"
                className="relative w-full aspect-[4/3] object-cover rounded-[2rem] shadow-2xl shadow-slate-900/15"
              />

              <div className="absolute -bottom-6 left-4 sm:-left-6 max-w-[15rem] bg-white rounded-2xl shadow-xl shadow-slate-900/10 border border-slate-100 p-3.5 flex items-center gap-3 animate-float-soft">
                <span
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: brand }}
                >
                  <HeartPulse className="w-5 h-5" />
                </span>
                <span className="text-sm leading-tight">
                  <strong className="block text-slate-900">Enfermagem 24h</strong>
                  <span className="text-slate-600">Sinais vitais monitorados</span>
                </span>
              </div>

              <div className="hidden sm:flex absolute -top-5 right-4 sm:-right-5 bg-white rounded-2xl shadow-xl shadow-slate-900/10 border border-slate-100 p-3.5 items-center gap-3 animate-float-soft [animation-delay:1.5s]">
                <span className="w-11 h-11 rounded-xl flex items-center justify-center bg-emerald-50 text-emerald-700 shrink-0">
                  <ClipboardCheck className="w-5 h-5" />
                </span>
                <span className="text-sm leading-tight">
                  <strong className="block text-slate-900">Prontuário digital</strong>
                  <span className="text-slate-600">Boletim diário à família</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Destaques ---------- */}
        <section aria-label="Destaques" className="max-w-6xl mx-auto px-4 -mt-2 sm:mt-0">
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px rounded-3xl border border-slate-200 bg-slate-200 shadow-sm overflow-hidden">
            {landing.highlights.map((item, index) => (
              <div
                key={item.label}
                data-reveal
                style={delay(index)}
                className="bg-white p-5 sm:p-7 flex flex-col-reverse gap-1"
              >
                <dt className="text-sm text-slate-600 leading-snug">{item.label}</dt>
                <dd className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: brand }}>
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ---------- Diferenciais ---------- */}
        <section id="diferenciais" className="scroll-mt-20 max-w-6xl mx-auto px-4 py-20 sm:py-24 space-y-12">
          <div data-reveal className="max-w-2xl space-y-3">
            <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: brand }}>
              Por que nos escolher
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Protocolos Assistenciais e Cuidado Contínuo
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Estrutura preparada para oferecer conforto, acompanhamento clínico rigoroso e
              tranquilidade aos familiares.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {clinicConfig.differentials.map((item, index) => (
              <article
                key={item.title}
                data-reveal
                style={delay(index)}
                className="group relative bg-white border border-slate-200 rounded-3xl p-6 space-y-4 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5 hover:border-teal-200 transition-all duration-300"
              >
                <span
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md shadow-teal-900/10"
                  style={{ background: `linear-gradient(135deg, ${brand}, ${clinicConfig.secondaryColor})` }}
                >
                  <DifferentialIcon name={item.icon} />
                </span>
                <h3 className="font-semibold text-lg text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-6 bottom-0 h-0.5 rounded-full scale-x-0 group-hover:scale-x-100 transition-transform origin-left"
                  style={{ backgroundColor: brand }}
                />
              </article>
            ))}
          </div>
        </section>

        {/* ---------- Rotina (galeria) ---------- */}
        <section id="rotina" className="scroll-mt-20 bg-slate-50 border-y border-slate-200/80">
          <div className="max-w-6xl mx-auto px-4 py-20 sm:py-24 space-y-12">
            <div data-reveal className="max-w-2xl space-y-3">
              <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: brand }}>
                O dia a dia
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
                Uma rotina cheia de vida, afeto e estímulo
              </h2>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                Cada dia é planejado para manter autonomia, bem-estar emocional e o prazer de
                estar em boa companhia.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {landing.gallery.map((item, index) => (
                <figure
                  key={item.src}
                  data-reveal
                  style={delay(index, 120)}
                  className={`group relative overflow-hidden rounded-3xl bg-slate-200 shadow-sm ${
                    index === 0 ? 'md:col-span-2 lg:col-span-1' : ''
                  }`}
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    width={1600}
                    height={1100}
                    className={`w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                      index === 0 ? 'aspect-[4/3] md:aspect-[16/9] lg:aspect-[4/5]' : 'aspect-[4/3] lg:aspect-[4/5]'
                    }`}
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 p-5 pt-16 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent text-white">
                    <strong className="block text-lg font-semibold">{item.title}</strong>
                    <span className="block text-sm text-white/90 leading-snug">{item.description}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Estrutura ---------- */}
        <section id="estrutura" className="scroll-mt-20 max-w-6xl mx-auto px-4 py-20 sm:py-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div data-reveal className="lg:col-span-5 space-y-4 lg:sticky lg:top-28">
              <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: brand }}>
                Estrutura
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
                Infraestrutura e Bem-Estar
              </h2>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                Ambientes planejados conforme as diretrizes sanitárias para mobilidade segura e
                convivência.
              </p>
              <div className="flex items-center gap-3 pt-2 text-sm text-slate-700">
                <MapPin className="w-5 h-5 shrink-0" style={{ color: brand }} />
                <span>
                  {clinicConfig.address} — {clinicConfig.cityState}
                </span>
              </div>
            </div>

            <ul className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
              {clinicConfig.infrastructure.map((feature, index) => (
                <li
                  key={feature}
                  data-reveal
                  style={delay(index, 70)}
                  className="flex items-start gap-3 p-5 rounded-2xl border border-slate-200 bg-white sm:last:odd:col-span-2 hover:border-teal-200 hover:bg-teal-50/40 transition-colors"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: brand }} />
                  <span className="text-sm sm:text-base text-slate-700 leading-snug">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- Como funciona a visita ---------- */}
        <section id="visita" className="scroll-mt-20 max-w-6xl mx-auto px-4 pb-20 sm:pb-24 space-y-12">
          <div data-reveal className="max-w-2xl space-y-3">
            <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: brand }}>
              Primeiro passo
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Como funciona a visita
            </h2>
          </div>

          <ol className="grid md:grid-cols-3 gap-5">
            {landing.visitSteps.map((step, index) => (
              <li
                key={step.title}
                data-reveal
                style={delay(index, 120)}
                className="relative p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-teal-50 to-white border border-teal-100"
              >
                <span
                  aria-hidden="true"
                  className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-lg mb-5 shadow-md shadow-teal-900/15"
                  style={{ backgroundColor: brand }}
                >
                  {index + 1}
                </span>
                <h3 className="font-semibold text-lg text-slate-900">
                  <span className="sr-only">Passo {index + 1}: </span>
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{step.description}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- CTA final ---------- */}
        <section className="px-4 pb-20 sm:pb-24">
          <div
            data-reveal
            className="relative max-w-6xl mx-auto overflow-hidden rounded-[2rem] px-6 py-14 sm:px-12 sm:py-16 text-white"
            style={{ backgroundColor: '#134e4a' }}
          >
            <img
              src={landing.ctaImage.src}
              alt={landing.ctaImage.alt}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-luminosity"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-teal-950/95 via-teal-900/85 to-teal-900/40"
            />

            <div className="relative max-w-2xl space-y-5">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-balance">
                Venha conhecer o {clinicConfig.clinicName}
              </h2>
              <p className="text-base sm:text-lg text-teal-50/90 leading-relaxed">
                Agende uma visita sem compromisso e veja de perto o cuidado que seu familiar
                merece.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2 min-h-14 px-6 rounded-xl bg-white text-teal-900 font-semibold text-base shadow-lg hover:-translate-y-0.5 transition-transform"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Falar no WhatsApp</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  <span className="sr-only">(abre em nova aba)</span>
                </a>
                <a
                  href={phoneHref}
                  aria-label={`Ligar para ${clinicConfig.phone}`}
                  className="inline-flex items-center justify-center gap-2 min-h-14 px-6 rounded-xl border border-white/40 text-white font-semibold text-base hover:bg-white/10 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>{clinicConfig.phone}</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ---------- Rodapé ---------- */}
      <footer className="bg-slate-950 text-slate-300">
        <div className="max-w-6xl mx-auto px-4 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr] text-sm">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                style={{ backgroundColor: brand }}
              >
                {initials}
              </span>
              <span className="font-semibold text-white">{clinicConfig.clinicName}</span>
            </div>
            <p className="max-w-sm leading-relaxed text-slate-400">{clinicConfig.tagline}</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Contato</h2>
            <ul className="space-y-1">
              <li>
                <a href={phoneHref} className="inline-flex items-center gap-2 min-h-11 hover:text-white">
                  <Phone className="w-4 h-4" />
                  {clinicConfig.phone}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${clinicConfig.email}`}
                  className="inline-flex items-center gap-2 min-h-11 hover:text-white [overflow-wrap:anywhere]"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  {clinicConfig.email}
                </a>
              </li>
              <li className="flex items-start gap-2 pt-2 text-slate-400">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                <span>
                  {clinicConfig.address}
                  <br />
                  {clinicConfig.cityState}
                </span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Institucional</h2>
            <p className="text-slate-400 leading-relaxed">
              Resp. Técnica: <span className="text-slate-200">{clinicConfig.technicalManager}</span>
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 min-h-11 px-4 rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <Lock className="w-4 h-4" />
              Acesso Restrito — Enfermagem & Gestão
            </Link>
          </div>
        </div>

        <div className="border-t border-slate-800">
          <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row gap-2 justify-between text-xs text-slate-400">
            <p>
              {clinicConfig.legalName} • CNPJ: {clinicConfig.cnpj}
            </p>
            <p>Conformidade sanitária ANVISA RDC nº 502/2021 e proteção de dados LGPD.</p>
          </div>
        </div>
      </footer>

      {/* ---------- WhatsApp flutuante (mobile) ---------- */}
      <a
        href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Agendar visita pelo WhatsApp (abre em nova aba)"
        className="sm:hidden fixed z-40 right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] w-14 h-14 rounded-full flex items-center justify-center text-white shadow-xl shadow-teal-900/30"
        style={{ backgroundColor: brand }}
      >
        <MessageCircle className="w-6 h-6" />
      </a>
    </div>
  );
}
