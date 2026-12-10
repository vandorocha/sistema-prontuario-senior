import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  FilePlus2,
  Minus,
  Plus,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ResidentAvatar } from '../components/residents/ResidentAvatar';
import { RECORD_OPTIONS } from '../config/clinicConfig';
import { useAuth } from '../hooks/useAuth';
import { dataService } from '../services/dataService';
import type { DailyRecord, Resident } from '../types';
import {
  calculateAge,
  formatDateBR,
  formatDateTimeBR,
  getTodayISO,
} from '../utils/formatters';

function getOptionStyle(tone: 'positive' | 'neutral' | 'warning' | 'danger', selected: boolean) {
  if (!selected) {
    return 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50';
  }
  switch (tone) {
    case 'positive':
      return 'bg-emerald-50 border-emerald-600 text-emerald-900 ring-1 ring-emerald-600';
    case 'warning':
      return 'bg-amber-50 border-amber-600 text-amber-900 ring-1 ring-amber-600';
    case 'danger':
      return 'bg-red-50 border-red-600 text-red-900 ring-1 ring-red-600';
    default:
      return 'bg-teal-50 border-teal-700 text-teal-950 ring-1 ring-teal-700';
  }
}

export function DailyRecordPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const amendmentTargetId = searchParams.get('adendo');
  const navigate = useNavigate();
  const { user, clinicConfig } = useAuth();

  const [resident, setResident] = useState<Resident | null>(null);
  const [allResidents, setAllResidents] = useState<Resident[]>([]);
  const [recentRecords, setRecentRecords] = useState<DailyRecord[]>([]);
  const [todayRecordIds, setTodayRecordIds] = useState<Set<string>>(new Set());
  // Chave da carga atual; loading é derivado comparando com a última chave carregada.
  const contextKey = `${id ?? ''}|${amendmentTargetId ?? ''}`;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const loading = Boolean(id) && loadedKey !== contextKey;

  const [generalState, setGeneralState] = useState<string>(RECORD_OPTIONS.generalState[0].label);
  const [feedingStatus, setFeedingStatus] = useState<string>(RECORD_OPTIONS.feedingStatus[0].label);
  const [hydrationStatus, setHydrationStatus] = useState<string>(RECORD_OPTIONS.hydrationStatus[0].label);
  const [hygieneStatus, setHygieneStatus] = useState<string>(RECORD_OPTIONS.hygieneStatus[0].label);
  const [diapersUsed, setDiapersUsed] = useState<number>(0);
  const [intercurrences, setIntercurrences] = useState<string>('');

  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const amendmentBannerRef = useRef<HTMLDivElement>(null);

  const todayISO = getTodayISO();

  useEffect(() => {
    if (!id) return;
    let isMounted = true;

    async function loadContext(residentId: string) {
      try {
        const [currentRes, residentsList, allRecords] = await Promise.all([
          dataService.getResidentById(residentId),
          dataService.getResidents(),
          dataService.getDailyRecords(),
        ]);
        if (!isMounted) return;

        setResident(currentRes);
        setAllResidents(residentsList);

        const residentHistory = allRecords.filter((r) => r.residentId === residentId);
        setRecentRecords(residentHistory.slice(0, 5));

        const completedToday = new Set(
          allRecords
            .filter((r) => r.recordDate === todayISO)
            .map((r) => r.residentId)
        );
        setTodayRecordIds(completedToday);

        const parentRecord = amendmentTargetId
          ? residentHistory.find((r) => r.id === amendmentTargetId)
          : undefined;

        if (parentRecord) {
          setGeneralState(parentRecord.generalState);
          setFeedingStatus(parentRecord.feedingStatus);
          setHydrationStatus(parentRecord.hydrationStatus);
          setHygieneStatus(parentRecord.hygieneStatus);
          setDiapersUsed(parentRecord.diapersUsed);
          setIntercurrences('');
        } else {
          setGeneralState(RECORD_OPTIONS.generalState[0].label);
          setFeedingStatus(RECORD_OPTIONS.feedingStatus[0].label);
          setHydrationStatus(RECORD_OPTIONS.hydrationStatus[0].label);
          setHygieneStatus(RECORD_OPTIONS.hygieneStatus[0].label);
          setDiapersUsed(0);
          setIntercurrences('');
        }
      } finally {
        if (isMounted) setLoadedKey(contextKey);
    }
    }

    loadContext(id);
    return () => {
      isMounted = false;
    };
  }, [id, amendmentTargetId, todayISO, contextKey]);

  const parentRecord = amendmentTargetId
    ? recentRecords.find((r) => r.id === amendmentTargetId)
    : undefined;

  useEffect(() => {
    if (parentRecord && !loading) {
      amendmentBannerRef.current?.focus();
    }
  }, [parentRecord, loading]);

  const nextPendingResident = allResidents.find(
    (r) => r.id !== id && !todayRecordIds.has(r.id)
  );

  const handleStartAmendment = (recordId: string) => {
    setSearchParams({ adendo: recordId });
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const handleCancelAmendment = () => {
    setSearchParams({});
  };

  const persistRecord = async (goToNext: boolean) => {
    if (!resident || !user || savingRef.current) return;
    // Trava síncrona contra duplo toque/clique antes do re-render.
    savingRef.current = true;
    setSaving(true);
    setFeedback(null);
    setSaveError(null);

    try {
      await dataService.createDailyRecord(
        {
          residentId: resident.id,
          authorId: user.id,
          recordDate: parentRecord ? parentRecord.recordDate : todayISO,
          generalState,
          feedingStatus,
          hydrationStatus,
          hygieneStatus,
          diapersUsed,
          intercurrences: intercurrences.trim() || undefined,
          isAmendment: Boolean(parentRecord),
          parentRecordId: parentRecord?.id,
        },
        user
      );

      if (goToNext && nextPendingResident) {
        setFeedback(`Registro de ${resident.fullName} salvo. Agora: ${nextPendingResident.fullName}.`);
        navigate(`/dashboard/registrar/${nextPendingResident.id}`);
        window.scrollTo({ top: 0 });
        return;
      }

      navigate('/dashboard', {
        state: {
          flash: parentRecord
            ? `Adendo registrado para ${resident.fullName}. O registro original foi preservado.`
            : `Registro de ${resident.fullName} salvo com sucesso.`,
        },
      });
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? `Não foi possível salvar: ${err.message}`
          : 'Não foi possível salvar o registro. Tente novamente.'
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    persistRecord(false);
  };

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Carregando prontuário">
        <div className="h-24 bg-white border border-slate-200 rounded-2xl animate-pulse" />
        <div className="h-96 bg-white border border-slate-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!resident) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
        <p className="font-semibold text-slate-900">Residente não encontrado.</p>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 min-h-11 px-2 text-sm font-semibold text-teal-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para a ronda diária</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 min-h-11 -ml-2 px-2 rounded-lg text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar à ronda</span>
        </Link>

        <span className="text-sm font-medium text-slate-600">
          Data do registro: <strong className="text-slate-800">{formatDateBR(parentRecord ? parentRecord.recordDate : todayISO)}</strong>
        </span>
      </div>

      {saveError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 font-medium flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-3.5">
          <ResidentAvatar
            fullName={resident.fullName}
            photoUrl={resident.photoUrl}
            size="lg"
          />

          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold leading-snug text-slate-900 break-words">
              {resident.fullName}
            </h1>
            <p className="text-sm text-slate-600">
              {calculateAge(resident.birthDate)} anos • {resident.roomBed} • {resident.dependencyLevel}
            </p>
          </div>
        </div>

        {resident.medicalAlerts && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-900">
            <span className="sr-only">Alerta clínico:</span>
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span className="font-semibold">{resident.medicalAlerts}</span>
          </div>
        )}
      </div>

      {parentRecord && (
        <div
          ref={amendmentBannerRef}
          tabIndex={-1}
          role="region"
          aria-label="Modo Adendo / Retificação Auditável"
          className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-2">
            <p className="text-sm font-bold text-amber-950 flex items-center gap-2">
              <FilePlus2 className="w-4 h-4 text-amber-700" />
              <span>Modo Adendo / Retificação Auditável</span>
            </p>
            <button
              type="button"
              onClick={handleCancelAmendment}
              className="min-h-11 -mr-2 px-2 rounded-lg text-sm font-semibold text-amber-900 underline hover:bg-amber-100 cursor-pointer"
            >
              Cancelar adendo
            </button>
          </div>
          <p className="text-sm text-amber-900">
            Vinculado ao registro de {formatDateTimeBR(parentRecord.createdAt)} ({parentRecord.authorName}). O registro original permanece intacto no histórico.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-6">
        <fieldset className="space-y-2.5">
          <legend className="block mb-2.5 text-sm font-bold text-slate-900">
            1. Estado Geral / Humor
          </legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {RECORD_OPTIONS.generalState.map((opt) => {
              const selected = generalState === opt.label;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setGeneralState(opt.label)}
                  aria-pressed={selected}
                  className={`min-h-12 px-3 py-2.5 rounded-xl border text-sm font-semibold text-left transition-all cursor-pointer ${getOptionStyle(
                    opt.tone,
                    selected
                  )}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-2.5">
          <legend className="block mb-2.5 text-sm font-bold text-slate-900">
            2. Aceitação Alimentar
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {RECORD_OPTIONS.feedingStatus.map((opt) => {
              const selected = feedingStatus === opt.label;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setFeedingStatus(opt.label)}
                  aria-pressed={selected}
                  className={`min-h-12 px-3.5 py-2.5 rounded-xl border text-sm font-semibold text-left transition-all cursor-pointer ${getOptionStyle(
                    opt.tone,
                    selected
                  )}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-2.5">
          <legend className="block mb-2.5 text-sm font-bold text-slate-900">
            3. Hidratação
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {RECORD_OPTIONS.hydrationStatus.map((opt) => {
              const selected = hydrationStatus === opt.label;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setHydrationStatus(opt.label)}
                  aria-pressed={selected}
                  className={`min-h-12 px-3.5 py-2.5 rounded-xl border text-sm font-semibold text-left transition-all cursor-pointer ${getOptionStyle(
                    opt.tone,
                    selected
                  )}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-2.5">
          <legend className="block mb-2.5 text-sm font-bold text-slate-900">
            4. Higiene e Banho
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {RECORD_OPTIONS.hygieneStatus.map((opt) => {
              const selected = hygieneStatus === opt.label;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setHygieneStatus(opt.label)}
                  aria-pressed={selected}
                  className={`min-h-12 px-3.5 py-2.5 rounded-xl border text-sm font-semibold text-left transition-all cursor-pointer ${getOptionStyle(
                    opt.tone,
                    selected
                  )}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-2.5">
          <legend className="block mb-2.5 text-sm font-bold text-slate-900">
            5. Controle de Fraldas (Quantidade utilizada)
          </legend>
          <div className="inline-flex items-center gap-4 bg-slate-50 border border-slate-200 rounded-2xl p-2">
            <button
              type="button"
              onClick={() => setDiapersUsed((prev) => Math.max(0, prev - 1))}
              className="w-12 h-12 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
              aria-label="Diminuir quantidade de fraldas"
            >
              <Minus className="w-5 h-5" />
            </button>

            <span
              aria-live="polite"
              aria-atomic="true"
              className="w-12 text-center text-2xl font-bold text-slate-900 tabular-nums"
            >
              {diapersUsed}
            </span>

            <button
              type="button"
              onClick={() => setDiapersUsed((prev) => prev + 1)}
              className="w-12 h-12 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
              aria-label="Aumentar quantidade de fraldas"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </fieldset>

        <div className="space-y-2">
          <label htmlFor="intercurrences" className="block text-sm font-bold text-slate-900">
            6. Intercorrências e Observações Clínicas {parentRecord ? '(Descreva o adendo *)' : '(Opcional)'}
          </label>
          <textarea
            id="intercurrences"
            rows={3}
            required={Boolean(parentRecord)}
            value={intercurrences}
            onChange={(e) => setIntercurrences(e.target.value)}
            placeholder={
              parentRecord
                ? 'Descreva a retificação ou complemento clínico...'
                : 'Sinais vitais, visitas familiares, medicamentos administrados ou observações do turno...'
            }
            className="w-full p-3.5 rounded-xl border border-slate-300 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        {user && (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
            <span>
              Assinatura eletrônica: <strong className="text-slate-800">{user.fullName}</strong> ({user.professionalRegistry})
            </span>
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          {!parentRecord && nextPendingResident && (
            <button
              type="button"
              disabled={saving}
              onClick={() => persistRecord(true)}
              aria-busy={saving}
              className="w-full sm:flex-1 min-h-12 px-5 py-3 rounded-xl text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: clinicConfig.primaryColor }}
            >
              <span>Salvar e Ir para Próximo Pendente</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}

          <button
            type="submit"
            disabled={saving}
            aria-busy={saving}
            className={`w-full min-h-12 px-5 py-3 rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 ${
              !parentRecord && nextPendingResident
                ? 'sm:w-auto bg-slate-900 hover:bg-slate-800 text-white'
                : 'sm:flex-1 text-white shadow-sm hover:opacity-95'
            }`}
            style={
              parentRecord || !nextPendingResident
                ? { backgroundColor: clinicConfig.primaryColor }
                : undefined
            }
          >
            <Save className="w-4 h-4" />
            <span>
              {saving
                ? 'Salvando...'
                : parentRecord
                  ? 'Registrar Adendo Oficial'
                  : 'Salvar e Voltar ao Painel'}
            </span>
          </button>
        </div>
      </form>

      {recentRecords.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-x-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
              Últimos Registros deste Residente
            </h2>
            <Link
              to={`/dashboard/historico?residente=${resident.id}`}
              className="inline-flex items-center min-h-11 -mr-2 px-2 rounded-lg text-sm font-semibold text-teal-700 hover:underline"
            >
              Ver histórico completo
            </Link>
          </div>

          <div className="space-y-3">
            {recentRecords.map((rec) => (
              <div
                key={rec.id}
                className={`p-3.5 rounded-xl border text-sm space-y-1.5 ${
                  rec.isAmendment
                    ? 'bg-amber-50/60 border-amber-200'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">
                      {formatDateBR(rec.recordDate)}
                    </span>
                    {rec.isAmendment && (
                      <span className="px-2 py-0.5 rounded bg-amber-200 text-amber-950 font-semibold text-xs">
                        Adendo
                      </span>
                    )}
                  </div>

                  {!rec.isAmendment && (
                    <button
                      type="button"
                      onClick={() => handleStartAmendment(rec.id)}
                      aria-label={`Adicionar adendo ao registro de ${formatDateTimeBR(rec.createdAt)}`}
                      className="inline-flex items-center gap-1.5 min-h-11 -my-2 -mr-2 px-2.5 rounded-lg text-teal-700 hover:text-teal-900 hover:bg-teal-50 font-semibold cursor-pointer"
                    >
                      <FilePlus2 className="w-3.5 h-3.5" />
                      <span>Adicionar Adendo</span>
                    </button>
                  )}
                </div>

                <p className="text-slate-700">
                  <strong>Estado:</strong> {rec.generalState} • <strong>Alimentação:</strong>{' '}
                  {rec.feedingStatus} • <strong>Hidratação:</strong> {rec.hydrationStatus} •{' '}
                  <strong>Fraldas:</strong> {rec.diapersUsed}
                </p>

                {rec.intercurrences && (
                  <p className="text-slate-600 italic">"{rec.intercurrences}"</p>
                )}

                <p className="text-xs text-slate-600">
                  Registrado em {formatDateTimeBR(rec.createdAt)} por {rec.authorName} ({rec.authorRole})
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}