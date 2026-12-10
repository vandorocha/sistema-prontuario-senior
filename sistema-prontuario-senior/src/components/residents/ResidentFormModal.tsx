import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { dataService } from '../../services/dataService';
import type { DependencyLevel, Resident } from '../../types';
import { getTodayISO } from '../../utils/formatters';

interface ResidentFormModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (resident: Resident) => void;
}

export function ResidentFormModal({
  open,
  onClose,
  onCreated,
}: ResidentFormModalProps) {
  const { clinicConfig } = useAuth();

  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [roomBed, setRoomBed] = useState('');
  const [dependencyLevel, setDependencyLevel] = useState<DependencyLevel>('Grau I');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [medicalAlerts, setMedicalAlerts] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const savingRef = useRef(false);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Acessibilidade do diálogo: foco inicial, Escape para fechar,
  // bloqueio do scroll de fundo e devolução do foco ao fechar.
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    nameInputRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !savingRef.current) onCloseRef.current();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  const resetForm = () => {
    setFullName('');
    setBirthDate('');
    setRoomBed('');
    setDependencyLevel('Grau I');
    setEmergencyContactName('');
    setEmergencyContactPhone('');
    setMedicalAlerts('');
    setPhotoUrl('');
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (savingRef.current) return;
    savingRef.current = true;
    setError(null);
    setSaving(true);

    try {
      const created = await dataService.createResident({
        fullName: fullName.trim(),
        birthDate,
        roomBed: roomBed.trim(),
        dependencyLevel,
        emergencyContactName: emergencyContactName.trim(),
        emergencyContactPhone: emergencyContactPhone.trim(),
        medicalAlerts: medicalAlerts.trim() || undefined,
        photoUrl: photoUrl.trim() || undefined,
      });
      resetForm();
      onCreated(created);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao cadastrar residente.');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-resident-title"
    >
      <div className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-xl max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 id="modal-resident-title" className="text-lg font-bold text-slate-900">
            Cadastrar Novo Residente
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 -mr-2 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] overflow-y-auto space-y-4">
          <p className="text-xs text-slate-600">Campos marcados com * são obrigatórios.</p>
          {error && (
            <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 font-medium">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="res-name" className="block text-sm font-medium text-slate-700">
              Nome completo *
            </label>
            <input
              id="res-name"
              ref={nameInputRef}
              type="text"
              autoComplete="off"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ex: Maria Aparecida Souza"
              className="w-full h-12 px-3.5 rounded-xl border border-slate-300 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="res-birth" className="block text-sm font-medium text-slate-700">
                Data de nascimento *
              </label>
              <input
                id="res-birth"
                type="date"
                required
                max={getTodayISO()}
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full h-12 px-3.5 rounded-xl border border-slate-300 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="res-room" className="block text-sm font-medium text-slate-700">
                Quarto / Leito *
              </label>
              <input
                id="res-room"
                type="text"
                required
                value={roomBed}
                onChange={(e) => setRoomBed(e.target.value)}
                placeholder="Ex: Quarto 06 • Leito A"
                className="w-full h-12 px-3.5 rounded-xl border border-slate-300 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="res-dep" className="block text-sm font-medium text-slate-700">
              Grau de dependência (ANVISA RDC 502) *
            </label>
            <select
              id="res-dep"
              value={dependencyLevel}
              onChange={(e) => setDependencyLevel(e.target.value as DependencyLevel)}
              className="w-full h-12 px-3.5 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="Grau I">Grau I — Independente (auxílio mínimo)</option>
              <option value="Grau II">Grau II — Dependência parcial (até 3 atividades)</option>
              <option value="Grau III">Grau III — Dependência total (assistência integral)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="res-contact" className="block text-sm font-medium text-slate-700">
                Familiar responsável *
              </label>
              <input
                id="res-contact"
                type="text"
                required
                value={emergencyContactName}
                onChange={(e) => setEmergencyContactName(e.target.value)}
                placeholder="Ex: João Souza (Filho)"
                className="w-full h-12 px-3.5 rounded-xl border border-slate-300 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="res-phone" className="block text-sm font-medium text-slate-700">
                Telefone / WhatsApp *
              </label>
              <input
                id="res-phone"
                type="tel"
                inputMode="tel"
                autoComplete="off"
                required
                value={emergencyContactPhone}
                onChange={(e) => setEmergencyContactPhone(e.target.value)}
                placeholder="(16) 99999-0000"
                className="w-full h-12 px-3.5 rounded-xl border border-slate-300 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="res-alerts" className="block text-sm font-medium text-slate-700">
              Alergias e cuidados críticos (opcional)
            </label>
            <textarea
              id="res-alerts"
              rows={2}
              value={medicalAlerts}
              onChange={(e) => setMedicalAlerts(e.target.value)}
              placeholder="Ex: ALERGIA: Dipirona. Risco de queda. Dieta pastosa."
              className="w-full p-3.5 rounded-xl border border-slate-300 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="res-photo" className="block text-sm font-medium text-slate-700">
              URL da foto de identificação (opcional)
            </label>
            <input
              id="res-photo"
              type="url"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="https://..."
              className="w-full h-12 px-3.5 rounded-xl border border-slate-300 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-12 px-5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              aria-busy={saving}
              className="h-12 px-6 rounded-xl text-white font-semibold text-sm shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: clinicConfig.primaryColor }}
            >
              {saving ? 'Salvando...' : 'Cadastrar Residente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}