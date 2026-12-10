import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Phone,
  Plus,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ResidentAvatar } from '../components/residents/ResidentAvatar';
import { ResidentFormModal } from '../components/residents/ResidentFormModal';
import { useAuth } from '../hooks/useAuth';
import { dataService } from '../services/dataService';
import type { DailyRecord, Resident } from '../types';
import {
  calculateAge,
  formatDateBR,
  formatTimeBR,
  getTodayISO,
} from '../utils/formatters';

type StatusFilter = 'all' | 'pending' | 'completed';

export function DashboardPage() {
  const { clinicConfig } = useAuth();
  const [residents, setResidents] = useState<Resident[]>([]);
  const [records, setRecords] = useState<DailyRecord[]>([]);
  // Incrementar reloadToken dispara nova carga; loading é derivado (sem setState síncrono no efeito).
  const [reloadToken, setReloadToken] = useState(0);
  const [loadedToken, setLoadedToken] = useState<number | null>(null);
  const loading = loadedToken !== reloadToken;
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Mensagem de confirmação vinda de outra tela (ex.: após salvar registro).
  const location = useLocation();
  const navigate = useNavigate();
  const [flash, setFlash] = useState<string | null>(
    (location.state as { flash?: string } | null)?.flash ?? null
  );

  useEffect(() => {
    if ((location.state as { flash?: string } | null)?.flash) {
      // Limpa o state do histórico para a mensagem não reaparecer em reload/voltar.
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  const todayISO = getTodayISO();

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const [residentList, recordList] = await Promise.all([
          dataService.getResidents(),
          dataService.getDailyRecords(),
        ]);
        if (!isMounted) return;
        setResidents(residentList);
        setRecords(recordList);
      } finally {
        if (isMounted) setLoadedToken(reloadToken);
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, [reloadToken]);

  const todayRecordsByResident = useMemo(() => {
    const map = new Map<string, DailyRecord[]>();
    records
      .filter((rec) => rec.recordDate === todayISO)
      .forEach((rec) => {
        const list = map.get(rec.residentId) || [];
        list.push(rec);
        map.set(rec.residentId, list);
      });
    return map;
  }, [records, todayISO]);

  const stats = useMemo(() => {
    const total = residents.length;
    const completed = residents.filter((r) => todayRecordsByResident.has(r.id)).length;
    const pending = total - completed;
    const diapersToday = records
      .filter((rec) => rec.recordDate === todayISO && !rec.isAmendment)
      .reduce((sum, rec) => sum + rec.diapersUsed, 0);

    return { total, completed, pending, diapersToday };
  }, [residents, todayRecordsByResident, records, todayISO]);

  const filteredResidents = useMemo(() => {
    return residents.filter((resident) => {
      const hasTodayRecord = todayRecordsByResident.has(resident.id);

      if (statusFilter === 'pending' && hasTodayRecord) return false;
      if (statusFilter === 'completed' && !hasTodayRecord) return false;

      if (search.trim()) {
        const query = search.toLowerCase();
        const matchName = resident.fullName.toLowerCase().includes(query);
        const matchRoom = resident.roomBed.toLowerCase().includes(query);
        return matchName || matchRoom;
      }

      return true;
    });
  }, [residents, todayRecordsByResident, statusFilter, search]);

  const nextPendingResident = useMemo(() => {
    return residents.find((r) => !todayRecordsByResident.has(r.id)) || null;
  }, [residents, todayRecordsByResident]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Ronda Diária • {formatDateBR(todayISO)}
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Acompanhamento de Residentes
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {nextPendingResident && (
            <Link
              to={`/dashboard/registrar/${nextPendingResident.id}`}
              className="h-12 px-4 rounded-xl text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition-opacity"
              style={{ backgroundColor: clinicConfig.primaryColor }}
            >
              <span>Iniciar Ronda ({stats.pending} pendentes)</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          )}

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="h-12 px-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Novo Residente</span>
          </button>
        </div>
      </div>

      {flash && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 font-medium flex items-center justify-between gap-3"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>{flash}</span>
          </span>
          <button
            type="button"
            onClick={() => setFlash(null)}
            aria-label="Fechar mensagem"
            className="w-11 h-11 -my-2 -mr-2 rounded-lg flex items-center justify-center text-emerald-800 hover:bg-emerald-100 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Total de Residentes</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.total}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center justify-between text-amber-700 text-xs font-medium">
            <span>Pendentes Hoje</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-600">{stats.pending}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center justify-between text-emerald-700 text-xs font-medium">
            <span>Registrados Hoje</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-600">{stats.completed}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Fraldas Utilizadas Hoje</span>
            <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
              UNID.
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.diapersToday}</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row gap-3 justify-between">
        <div className="relative flex-1">
          <label htmlFor="resident-search" className="sr-only">
            Buscar residente por nome ou quarto
          </label>
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="resident-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome do residente ou quarto..."
            className="w-full h-12 pl-10 pr-4 rounded-xl border border-slate-300 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <div
          role="group"
          aria-label="Filtrar residentes por status do registro de hoje"
          className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl shrink-0"
        >
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            aria-pressed={statusFilter === 'all'}
            className={`min-h-11 py-1 leading-tight px-2 sm:px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Todos ({stats.total})
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('pending')}
            aria-pressed={statusFilter === 'pending'}
            className={`min-h-11 py-1 leading-tight px-2 sm:px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              statusFilter === 'pending'
                ? 'bg-white text-amber-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pendentes ({stats.pending})
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('completed')}
            aria-pressed={statusFilter === 'completed'}
            className={`min-h-11 py-1 leading-tight px-2 sm:px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              statusFilter === 'completed'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Concluídos ({stats.completed})
          </button>
        </div>
      </div>

      {loading ? (
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          aria-busy="true"
          aria-label="Carregando residentes"
        >
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-56 bg-white border border-slate-200 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      ) : filteredResidents.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
          <p className="font-semibold text-slate-800">Nenhum residente encontrado</p>
          <p className="text-sm text-slate-600">
            Ajuste o filtro de status ou limpe o campo de busca.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('all');
            }}
            className="mt-2 inline-flex items-center justify-center min-h-11 px-4 rounded-xl border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredResidents.map((resident) => {
            const todayList = todayRecordsByResident.get(resident.id) || [];
            const latestToday = todayList[0];
            const isCompleted = Boolean(latestToday);

            return (
              <article
                key={resident.id}
                aria-label={resident.fullName}
                className="min-w-0 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <ResidentAvatar
                        fullName={resident.fullName}
                        photoUrl={resident.photoUrl}
                      />

                      <div className="min-w-0">
                        <h2 className="font-bold text-base leading-snug text-slate-900 line-clamp-2 break-words">
                          {resident.fullName}
                        </h2>
                        <p className="text-xs text-slate-600">
                          {calculateAge(resident.birthDate)} anos • {resident.roomBed}
                        </p>
                      </div>
                    </div>

                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Registrado</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Pendente</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
                      {resident.dependencyLevel}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-600">
                      <span className="sr-only">Familiar responsável:</span>
                      <Phone className="w-3.5 h-3.5" />
                      <span>{resident.emergencyContactName}</span>
                    </span>
                  </div>

                  {resident.medicalAlerts && (
                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-800">
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span className="font-medium leading-snug">
                        {resident.medicalAlerts}
                      </span>
                    </div>
                  )}

                  {latestToday && (
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-0.5">
                      <p className="font-medium text-slate-800">
                        {latestToday.generalState} • {latestToday.feedingStatus} •{' '}
                        {latestToday.diapersUsed} fralda(s)
                      </p>
                      <p className="text-xs text-slate-600">
                        Registrado às {formatTimeBR(latestToday.createdAt)} por{' '}
                        {latestToday.authorName}
                      </p>
                    </div>
                  )}
                </div>

                <Link
                  to={`/dashboard/registrar/${resident.id}`}
                  className={`w-full h-12 rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors ${
                    isCompleted
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                      : 'text-white shadow-xs hover:opacity-95'
                  }`}
                  style={!isCompleted ? { backgroundColor: clinicConfig.primaryColor } : undefined}
                >
                  {isCompleted ? (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Novo Registro / Adendo</span>
                    </>
                  ) : (
                    <>
                      <span>Registrar Prontuário</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </Link>
              </article>
            );
          })}
        </div>
      )}

      <ResidentFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={(created) => {
          setFlash(`Residente ${created.fullName} cadastrado com sucesso.`);
          setReloadToken((token) => token + 1);
        }}
      />
    </div>
  );
}