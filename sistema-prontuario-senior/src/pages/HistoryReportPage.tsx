import { FilePlus2, Printer, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { dataService } from '../services/dataService';
import type { DailyRecord, Resident } from '../types';
import {
  calculateAge,
  formatDateBR,
  formatDateTimeBR,
  formatMonthYearLabel,
  getCurrentMonthISO,
  getTodayISO,
} from '../utils/formatters';

export function HistoryReportPage() {
  const { clinicConfig } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [residents, setResidents] = useState<Resident[]>([]);
  const [records, setRecords] = useState<DailyRecord[]>([]);
  const [selectedResidentId, setSelectedResidentId] = useState<string>(
    searchParams.get('residente') || ''
  );
  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentMonthISO());
  // loading derivado: compara a seleção atual com a última seleção efetivamente carregada.
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const loading = loadedKey !== `${selectedResidentId}|${selectedMonth}`;

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      let loadedResidentId = selectedResidentId;
      try {
        const residentList = await dataService.getResidents();
        if (!isMounted) return;
        setResidents(residentList);

        const activeResidentId =
          selectedResidentId && residentList.some((r) => r.id === selectedResidentId)
            ? selectedResidentId
            : residentList[0]?.id || '';

        const filtered = activeResidentId
          ? await dataService.getDailyRecords({
              residentId: activeResidentId,
              monthYear: selectedMonth,
            })
          : [];
        if (!isMounted) return;

        setRecords(filtered);
        loadedResidentId = activeResidentId;
        if (activeResidentId !== selectedResidentId) {
          setSelectedResidentId(activeResidentId);
        }
      } finally {
        if (isMounted) setLoadedKey(`${loadedResidentId}|${selectedMonth}`);
    }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, [selectedResidentId, selectedMonth]);

  const selectedResident = useMemo(
    () => residents.find((r) => r.id === selectedResidentId) || null,
    [residents, selectedResidentId]
  );

  const totalDiapersMonth = useMemo(() => {
    return records
      .filter((r) => !r.isAmendment)
      .reduce((sum, r) => sum + r.diapersUsed, 0);
  }, [records]);

  const handleResidentChange = (newId: string) => {
    setSelectedResidentId(newId);
    setSearchParams({ residente: newId });
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Auditoria & Vigilância Sanitária
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Histórico Mensal e Relatório Oficial PDF
          </h1>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          disabled={!selectedResident}
          className="h-12 px-5 rounded-xl text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 disabled:opacity-50 cursor-pointer"
          style={{ backgroundColor: clinicConfig.primaryColor }}
        >
          <Printer className="w-4 h-4" />
          <span>Imprimir / Salvar PDF A4</span>
        </button>
      </div>

      <div className="no-print bg-white border border-slate-200 rounded-2xl p-4 grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="report-resident" className="block text-xs font-semibold text-slate-700">
            Residente
          </label>
          <select
            id="report-resident"
            value={selectedResidentId}
            onChange={(e) => handleResidentChange(e.target.value)}
            className="w-full h-12 px-3.5 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            {residents.map((res) => (
              <option key={res.id} value={res.id}>
                {res.fullName} ({res.roomBed})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="report-month" className="block text-xs font-semibold text-slate-700">
            Mês de referência
          </label>
          <input
            id="report-month"
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-full h-12 px-3.5 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
      </div>

      {loading ? (
        <div
          className="h-96 bg-white border border-slate-200 rounded-2xl animate-pulse"
          aria-busy="true"
          aria-label="Carregando histórico"
        />
      ) : !selectedResident ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-600">
          Nenhum residente cadastrado para exibir histórico.
        </div>
      ) : (
        <article
          aria-label={`Prontuário mensal de ${selectedResident.fullName}`}
          className="bg-white border border-slate-200 print:border-0 rounded-2xl print:rounded-none p-4 sm:p-8 print:p-0 space-y-6"
        >
          <div className="border-b-2 border-slate-800 pb-4 flex flex-col sm:flex-row justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 uppercase">
                {clinicConfig.clinicName}
              </h2>
              <p className="text-xs text-slate-600">
                {clinicConfig.legalName} • CNPJ: {clinicConfig.cnpj}
              </p>
              <p className="text-xs text-slate-600">
                {clinicConfig.address} — {clinicConfig.cityState} • Tel: {clinicConfig.phone}
              </p>
              <p className="text-xs font-medium text-slate-700 mt-1">
                Resp. Técnico: {clinicConfig.technicalManager}
              </p>
            </div>

            <div className="sm:text-right">
              <span className="inline-block px-2.5 py-1 rounded bg-slate-100 print:border print:border-slate-400 text-xs font-bold text-slate-800 uppercase">
                Prontuário Individual Mensal
              </span>
              <p className="text-sm font-bold text-slate-900 mt-1.5">
                Período: {formatMonthYearLabel(selectedMonth)}
              </p>
              <p className="text-xs text-slate-600">
                Emitido em: {formatDateBR(getTodayISO())}
              </p>
            </div>
          </div>

          <div className="bg-slate-50 print:bg-white border border-slate-200 print:border-slate-400 rounded-xl p-4 grid sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-slate-600 block">Nome do Residente</span>
              <strong className="text-sm text-slate-900">{selectedResident.fullName}</strong>
            </div>
            <div>
              <span className="text-slate-600 block">Nascimento / Idade / Acomodação</span>
              <strong className="text-slate-900">
                {formatDateBR(selectedResident.birthDate)} ({calculateAge(selectedResident.birthDate)} anos) • {selectedResident.roomBed}
              </strong>
            </div>
            <div>
              <span className="text-slate-600 block">Dependência / Familiar Responsável</span>
              <strong className="text-slate-900">
                {selectedResident.dependencyLevel} • {selectedResident.emergencyContactName}
              </strong>
            </div>
            {selectedResident.medicalAlerts && (
              <div className="sm:col-span-3 pt-1 border-t border-slate-200 text-red-800 print:text-black">
                <strong>Alertas Clínicos:</strong> {selectedResident.medicalAlerts}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="border border-slate-200 print:border-slate-400 rounded-xl p-3">
              <span className="text-slate-600 block">Total de Evoluções no Mês</span>
              <strong className="text-lg font-bold text-slate-900">{records.length}</strong>
            </div>
            <div className="border border-slate-200 print:border-slate-400 rounded-xl p-3">
              <span className="text-slate-600 block">Consumo Total de Fraldas</span>
              <strong className="text-lg font-bold text-slate-900">{totalDiapersMonth} unid.</strong>
            </div>
            <div className="col-span-2 sm:col-span-1 border border-slate-200 print:border-slate-400 rounded-xl p-3 flex items-center gap-2 text-slate-600">
              <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
              <span>Registros imutáveis conforme ANVISA RDC 502/2021</span>
            </div>
          </div>

          {records.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-slate-300 rounded-xl text-sm text-slate-500">
              Nenhum registro clínico encontrado para {selectedResident.fullName} em{' '}
              {formatMonthYearLabel(selectedMonth)}.
            </div>
          ) : (
            <div
              className="overflow-x-auto -mx-4 sm:mx-0 print:mx-0 print:overflow-visible"
              role="region"
              aria-label="Tabela de evoluções do mês (role horizontalmente no celular)"
              tabIndex={0}
            >
              <table className="w-full min-w-[640px] print:min-w-0 text-left border-collapse text-xs">
                <caption className="sr-only">
                  Evoluções clínicas de {selectedResident.fullName} em {formatMonthYearLabel(selectedMonth)}
                </caption>
                <thead>
                  <tr className="border-b-2 border-slate-300 bg-slate-100 print:bg-slate-200 text-slate-800">
                    <th scope="col" className="py-2.5 px-2.5 font-bold">Data / Hora</th>
                    <th scope="col" className="py-2.5 px-2.5 font-bold">Estado / Rotina</th>
                    <th scope="col" className="py-2.5 px-2.5 font-bold text-center">Fraldas</th>
                    <th scope="col" className="py-2.5 px-2.5 font-bold">Intercorrências e Observações</th>
                    <th scope="col" className="py-2.5 px-2.5 font-bold">Profissional</th>
                    <th scope="col" className="no-print py-2.5 px-2.5 font-bold text-right">Auditoria</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {records.map((rec) => (
                    <tr
                      key={rec.id}
                      className={rec.isAmendment ? 'bg-amber-50/50 print:bg-slate-50' : ''}
                    >
                      <td className="py-2.5 px-2.5 align-top whitespace-nowrap">
                        <div className="font-semibold text-slate-900">
                          {formatDateBR(rec.recordDate)}
                        </div>
                        <div className="text-xs text-slate-600">
                          {formatDateTimeBR(rec.createdAt).split(' ')[1]}
                        </div>
                        {rec.isAmendment && (
                          <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-amber-200 text-amber-950 font-bold text-xs print:border print:border-slate-500">
                            ADENDO
                          </span>
                        )}
                      </td>

                      <td className="py-2.5 px-2.5 align-top space-y-0.5">
                        <p className="font-semibold text-slate-900">{rec.generalState}</p>
                        <p className="text-slate-600">Alim.: {rec.feedingStatus}</p>
                        <p className="text-slate-600">Hidr.: {rec.hydrationStatus}</p>
                        <p className="text-slate-600">Hig.: {rec.hygieneStatus}</p>
                      </td>

                      <td className="py-2.5 px-2.5 align-top text-center font-bold text-slate-900">
                        {rec.isAmendment ? (
                          <span aria-label="Não contabilizado (adendo)">—</span>
                        ) : (
                          rec.diapersUsed
                        )}
                      </td>

                      <td className="py-2.5 px-2.5 align-top text-slate-700 max-w-xs">
                        {rec.intercurrences || 'Sem intercorrências relatadas.'}
                      </td>

                      <td className="py-2.5 px-2.5 align-top">
                        <div className="font-semibold text-slate-900">{rec.authorName}</div>
                        <div className="text-xs text-slate-600">{rec.authorRole}</div>
                      </td>

                      <td className="no-print py-2.5 px-2.5 align-top text-right">
                        {!rec.isAmendment && (
                          <Link
                            to={`/dashboard/registrar/${selectedResident.id}?adendo=${rec.id}`}
                            aria-label={`Adicionar adendo ao registro de ${formatDateTimeBR(rec.createdAt)}`}
                            className="inline-flex items-center gap-1 min-h-11 -my-2 px-2 rounded-lg text-teal-700 hover:text-teal-900 hover:bg-teal-50 font-semibold"
                          >
                            <FilePlus2 className="w-3.5 h-3.5" />
                            <span>Adendo</span>
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="pt-10 grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs text-slate-700">
            <div className="border-t border-slate-400 pt-2 text-center">
              <p className="font-semibold text-slate-900">{clinicConfig.technicalManager}</p>
              <p>Responsável Técnico pela Instituição</p>
            </div>
            <div className="border-t border-slate-400 pt-2 text-center">
              <p className="font-semibold text-slate-900">Conferência / Vigilância Sanitária</p>
              <p>Carimbo e Assinatura</p>
            </div>
          </div>
        </article>
      )}
    </div>
  );
}