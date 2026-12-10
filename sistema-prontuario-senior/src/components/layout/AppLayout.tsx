import {
  ClipboardList,
  FileText,
  LogOut,
  RotateCcw,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { dataService } from '../../services/dataService';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const {
    user,
    clinicConfig,
    isDemo,
    switchDemoUser,
    resetDemoData,
    signOut,
  } = useAuth();
  const navigate = useNavigate();
  const demoUsers = dataService.getDemoUsers();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <a
        href="#conteudo"
        className="no-print sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-3 focus:rounded-lg focus:bg-white focus:text-sm focus:font-semibold focus:text-teal-800 focus:shadow-lg"
      >
        Pular para o conteúdo
      </a>

      {isDemo && (
        <div
          role="region"
          aria-label="Controles do modo demonstração"
          className="no-print bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-950"
        >
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-medium">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Modo Demonstração ativo (dados salvos localmente no navegador).</span>
            </div>

            <div className="flex w-full sm:w-auto items-center gap-2">
              <label htmlFor="demo-user-switch" className="sr-only">
                Alternar profissional
              </label>
              <select
                id="demo-user-switch"
                value={user?.id || ''}
                onChange={(e) => switchDemoUser(e.target.value)}
                className="min-w-0 flex-1 sm:flex-none h-11 bg-white border border-amber-300 rounded-lg px-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {demoUsers.map((staff) => (
                  <option key={staff.id} value={staff.id}>
                    {staff.fullName} ({staff.role === 'admin' ? 'Gestão' : 'Plantão'})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={resetDemoData}
                className="shrink-0 h-11 inline-flex items-center gap-1.5 bg-white hover:bg-amber-100 border border-amber-300 text-amber-900 text-sm font-medium px-3 rounded-lg transition-colors cursor-pointer"
                title="Restaurar dados iniciais da demonstração"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Resetar Demo</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link
            to="/dashboard"
            aria-label={`${clinicConfig.clinicName} — ir para a Ronda Diária`}
            className="flex items-center gap-3 min-w-0 min-h-11"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
              style={{ backgroundColor: clinicConfig.primaryColor }}
            >
              {clinicConfig.clinicName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm text-slate-900 truncate">
                {clinicConfig.clinicName}
              </p>
              <p className="text-xs text-slate-500 truncate">
                Prontuário & Ronda Clínica
              </p>
            </div>
          </Link>

          <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-1">
            <NavLink
              to="/dashboard"
              end
              className={({ isActive }) =>
                `inline-flex items-center gap-2 min-h-11 px-3.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <ClipboardList className="w-4 h-4" />
              <span>Ronda Diária</span>
            </NavLink>

            <NavLink
              to="/dashboard/historico"
              className={({ isActive }) =>
                `inline-flex items-center gap-2 min-h-11 px-3.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <FileText className="w-4 h-4" />
              <span>Histórico & Relatório PDF</span>
            </NavLink>
          </nav>

          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden sm:flex items-center gap-2 text-right">
                <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-slate-800">{user.fullName}</p>
                  <p className="text-xs text-slate-600">{user.professionalRegistry}</p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1.5 min-h-11 min-w-11 px-3 rounded-lg text-sm font-medium text-slate-700 hover:text-red-700 hover:bg-red-50 border border-slate-200 transition-colors cursor-pointer"
              title="Sair do sistema"
              aria-label="Sair do sistema"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main
        id="conteudo"
        tabIndex={-1}
        className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 pb-28 md:pb-8 print:p-0 focus:outline-none"
      >
        {children}
      </main>

      <nav
        aria-label="Navegação principal (mobile)"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 grid grid-cols-2 h-16 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgba(15,23,42,0.06)]"
      >
        <NavLink
          to="/dashboard"
          end
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 text-xs font-medium ${
              isActive ? 'text-teal-800 bg-teal-50' : 'text-slate-600'
            }`
          }
        >
          <ClipboardList className="w-5 h-5" />
          <span>Ronda Diária</span>
        </NavLink>

        <NavLink
          to="/dashboard/historico"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 text-xs font-medium ${
              isActive ? 'text-teal-800 bg-teal-50' : 'text-slate-600'
            }`
          }
        >
          <FileText className="w-5 h-5" />
          <span>Histórico & PDF</span>
        </NavLink>
      </nav>
    </div>
  );
}