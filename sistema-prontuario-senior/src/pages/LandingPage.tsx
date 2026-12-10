import {
  CheckCircle2,
  ClipboardCheck,
  HeartPulse,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Utensils,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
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

export function LandingPage() {
  const { clinicConfig, user } = useAuth();
  const whatsappLink = formatWhatsAppUrl(
    clinicConfig.whatsapp,
    `Olá! Gostaria de agendar uma visita para conhecer o ${clinicConfig.clinicName}.`
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {clinicConfig.logoUrl ? (
              <img
                src={clinicConfig.logoUrl}
                alt={clinicConfig.clinicName}
                className="h-9 w-auto object-contain"
              />
            ) : (
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
                style={{ backgroundColor: clinicConfig.primaryColor }}
              >
                {clinicConfig.clinicName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <span className="font-semibold text-base text-slate-900 truncate">
              {clinicConfig.clinicName}
            </span>
          </div>

          <Link
            to={user ? '/dashboard' : '/login'}
            className="inline-flex items-center gap-2 min-h-11 px-3.5 rounded-lg text-sm font-medium border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
          >
            <Lock className="w-4 h-4 text-slate-500" />
            <span>{user ? 'Acessar Painel' : 'Área da Equipe'}</span>
          </Link>
        </div>
      </header>

      <main id="conteudo" className="flex-1">
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 py-14 sm:py-20 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase"
                style={{
                  backgroundColor: `${clinicConfig.primaryColor}14`,
                  color: clinicConfig.primaryColor,
                }}
              >
                <ShieldCheck className="w-4 h-4" />
                Instituição de Longa Permanência para Idosos
              </span>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                {clinicConfig.clinicName}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                {clinicConfig.tagline}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-white font-semibold text-sm shadow-sm hover:opacity-95 transition-opacity"
                  style={{ backgroundColor: clinicConfig.primaryColor }}
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Agendar Visita pelo WhatsApp</span>
                  <span className="sr-only">(abre em nova aba)</span>
                </a>

                <a
                  href={`tel:${clinicConfig.phone.replace(/\D/g, '')}`}
                  aria-label={`Ligar para ${clinicConfig.phone}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>{clinicConfig.phone}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Responsabilidade Técnica
                  </p>
                  <p className="text-base font-semibold text-slate-900">
                    {clinicConfig.technicalManager}
                  </p>
                </div>

                <div className="h-px bg-slate-200" />

                <div className="space-y-3 text-sm text-slate-600">
                  <div className="flex items-start gap-3">
                    <MapPin
                      className="w-5 h-5 shrink-0 mt-0.5"
                      style={{ color: clinicConfig.primaryColor }}
                    />
                    <div>
                      <p className="font-medium text-slate-900">{clinicConfig.address}</p>
                      <p>{clinicConfig.cityState}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone
                      className="w-5 h-5 shrink-0"
                      style={{ color: clinicConfig.primaryColor }}
                    />
                    <span>{clinicConfig.phone}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    to="/login"
                    className="w-full inline-flex items-center justify-center gap-2 min-h-12 py-3 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Acesso Restrito — Enfermagem & Gestão</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 py-14 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl font-bold text-slate-900">
              Protocolos Assistenciais e Cuidado Contínuo
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Estrutura preparada para oferecer conforto, acompanhamento clínico rigoroso e tranquilidade aos familiares.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {clinicConfig.differentials.map((item) => (
              <div
                key={item.title}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3"
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center"
                  style={{
                    backgroundColor: `${clinicConfig.primaryColor}14`,
                    color: clinicConfig.primaryColor,
                  }}
                >
                  <DifferentialIcon name={item.icon} />
                </div>
                <h3 className="font-semibold text-base text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 pb-16">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Infraestrutura e Bem-Estar
              </h2>
              <p className="text-sm text-slate-600">
                Ambientes planejados conforme as diretrizes sanitárias para mobilidade segura e convivência.
              </p>
            </div>

            <ul className="grid sm:grid-cols-2 gap-3.5">
              {clinicConfig.infrastructure.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm text-slate-700">
                  <CheckCircle2
                    className="w-5 h-5 shrink-0 mt-0.5"
                    style={{ color: clinicConfig.primaryColor }}
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

      </main>

      <footer className="mt-auto bg-white border-t border-slate-200 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4 text-xs text-slate-600 text-center sm:text-left">
          <div>
            <p className="font-semibold text-slate-700">{clinicConfig.legalName}</p>
            <p>CNPJ: {clinicConfig.cnpj} • {clinicConfig.address} — {clinicConfig.cityState}</p>
          </div>
          <p>Conformidade sanitária ANVISA RDC nº 502/2021 e proteção de dados LGPD.</p>
        </div>
      </footer>
    </div>
  );
}