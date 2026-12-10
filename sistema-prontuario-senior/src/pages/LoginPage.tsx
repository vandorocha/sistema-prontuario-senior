import { ArrowLeft, PlayCircle, ShieldCheck, UserCheck } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { isSupabaseConfigured } from '../lib/supabase';
import { dataService } from '../services/dataService';

export function LoginPage() {
  const { user, clinicConfig, signInWithEmail, signInDemo } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedDemoUser, setSelectedDemoUser] = useState(
    dataService.getDemoUsers()[0]?.id || ''
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const demoUsers = dataService.getDemoUsers();

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await signInWithEmail(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao realizar login.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoAccess = () => {
    signInDemo(selectedDemoUser);
    navigate('/dashboard');
  };

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-10">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 min-h-11 -ml-2 px-2 rounded-lg text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para a página inicial</span>
          </Link>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-2">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-base"
              style={{ backgroundColor: clinicConfig.primaryColor }}
            >
              {clinicConfig.clinicName.slice(0, 2).toUpperCase()}
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              Acesso da Equipe Clínica
            </h1>
            <p className="text-sm text-slate-600">
              {clinicConfig.clinicName} • Registro e auditoria de prontuários.
            </p>
          </div>

          <div className="bg-teal-50/70 border border-teal-200 rounded-xl p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <PlayCircle className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-teal-950">
                  Avaliação Rápida (Modo Demonstração)
                </p>
                <p className="text-xs text-teal-800 leading-relaxed">
                  Acesse com dados realistas de 6 residentes, histórico mensal e exportação de relatório PDF sem precisar criar conta.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="demo-profile"
                className="block text-xs font-medium text-teal-900"
              >
                Selecione o perfil profissional para simular:
              </label>
              <select
                id="demo-profile"
                value={selectedDemoUser}
                onChange={(e) => setSelectedDemoUser(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-white border border-teal-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {demoUsers.map((staff) => (
                  <option key={staff.id} value={staff.id}>
                    {staff.fullName} — {staff.professionalRegistry}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleDemoAccess}
              className="w-full h-12 rounded-xl text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
              style={{ backgroundColor: clinicConfig.primaryColor }}
            >
              <UserCheck className="w-4 h-4" />
              <span>Entrar em Modo Demonstração</span>
            </button>
          </div>

          <div className="relative flex items-center py-1">
            <div className="grow border-t border-slate-200" />
            <span className="shrink mx-3 text-xs uppercase tracking-wider text-slate-600">
              ou acesso institucional
            </span>
            <div className="grow border-t border-slate-200" />
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 font-medium">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                E-mail profissional
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                inputMode="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@instituicao.com.br"
                className="w-full h-12 px-3.5 rounded-xl border border-slate-300 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                Senha
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-12 px-3.5 rounded-xl border border-slate-300 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !isSupabaseConfigured}
              aria-describedby={!isSupabaseConfigured ? 'supabase-hint' : undefined}
              className="w-full h-12 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-600 disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {submitting ? 'Autenticando...' : 'Entrar com Credenciais'}
            </button>

            {!isSupabaseConfigured && (
              <p id="supabase-hint" className="text-xs text-center text-slate-600">
                Variáveis do Supabase não configuradas neste ambiente. Use o botão de demonstração acima.
              </p>
            )}
          </form>

          <div className="pt-2 flex items-center justify-center gap-2 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-teal-700" />
            <span>Todas as ações são registradas com data, hora e COREN.</span>
          </div>
        </div>
      </div>
    </main>
  );
}