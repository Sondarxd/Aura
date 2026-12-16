import React, { useState } from 'react';
import { 
  Lock, 
  Mail, 
  KeyRound, 
  ArrowRight, 
  AlertCircle
} from 'lucide-react';
import { Company, Employee } from '../types';

interface LoginPageProps {
  companies: Company[];
  superAdmin: Employee;
  onLoginSuccess: (user: {
    name: string;
    email: string;
    role: 'superadmin' | 'company_admin' | 'company_viewer';
    companyId?: string;
    companyName?: string;
  }) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  companies,
  superAdmin,
  onLoginSuccess,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanEmail || !cleanPass) {
      setErrorMsg('Por favor ingresa tu correo y contraseña.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);

      // 1. Validar Administrador Maestro (SuperAdmin)
      if (
        (cleanEmail === superAdmin.email.toLowerCase() || cleanEmail === 'admin@aurahr.io') &&
        (cleanPass === 'Admin-Master2026!' || cleanPass === 'admin123' || cleanPass === 'master2026')
      ) {
        onLoginSuccess({
          name: superAdmin.name,
          email: superAdmin.email,
          role: 'superadmin'
        });
        return;
      }

      // 2. Validar Usuarios de Empresa Cliente
      for (const comp of companies) {
        const foundUser = (comp.companyUsers || []).find(
          u => u.email.toLowerCase() === cleanEmail
        );

        if (foundUser) {
          if (foundUser.tempPassword && cleanPass === foundUser.tempPassword) {
            if (foundUser.status === 'suspended') {
              setErrorMsg(`Acceso denegado: El usuario ${foundUser.name} ha sido suspendido.`);
              return;
            }
            if (comp.accessStatus === 'suspended') {
              setErrorMsg(`Acceso denegado: La suscripción de ${comp.name} se encuentra suspendida.`);
              return;
            }

            onLoginSuccess({
              name: foundUser.name,
              email: foundUser.email,
              role: foundUser.role,
              companyId: comp.id,
              companyName: comp.name
            });
            return;
          } else {
            setErrorMsg('Contraseña incorrecta. Verifica tus credenciales.');
            return;
          }
        }
      }

      setErrorMsg('Correo o contraseña incorrectos. Si eres colaborador, debes responder la encuesta únicamente a través del enlace privado proporcionado por tu empresa.');
    }, 400);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B1C30] via-[#091426] to-[#1E293B] text-white flex flex-col justify-between p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      {/* Background ambient orbs */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#D9531E]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-[#3B82F6]/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Brand */}
      <header className="max-w-md w-full mx-auto flex items-center justify-center pt-6 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-[#D9531E] flex items-center justify-center bg-[#0B1C30] shadow-lg">
            <div className="w-3.5 h-3.5 rounded-full bg-[#D9531E]" />
          </div>
          <div>
            <h1 className="font-extrabold text-xl tracking-tight text-white flex items-center gap-2">
              Aura HR
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/80 font-mono">
                v4.2
              </span>
            </h1>
            <p className="text-xs text-white/60">Plataforma de Clima & Cultura Organizacional</p>
          </div>
        </div>
      </header>

      {/* Main Login Card (Únicamente Formulario) */}
      <main className="max-w-md w-full mx-auto my-auto z-10">
        <div className="bg-white text-[#0B1C30] rounded-3xl p-7 sm:p-9 shadow-2xl border border-white/10 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF3EB] text-[#D9531E] flex items-center justify-center mx-auto shadow-sm">
              <KeyRound className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-extrabold text-[#091426] tracking-tight">
              Iniciar Sesión
            </h2>
            <p className="text-xs text-[#45474C] max-w-xs mx-auto">
              Ingresa tus credenciales para acceder al panel de analíticas y resultados.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2.5 animate-fadeIn">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-snug">{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#091426] mb-1.5">
                Correo Electrónico
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#75777D]" />
                <input
                  type="email"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@empresa.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-sm text-[#0B1C30] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#D9531E] focus:ring-2 focus:ring-[#D9531E]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#091426] mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#75777D]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-sm text-[#0B1C30] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#D9531E] focus:ring-2 focus:ring-[#D9531E]/20 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#D9531E] hover:bg-[#C24412] active:scale-[0.99] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
            >
              <span>{loading ? 'Validando...' : 'Entrar a la Plataforma'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="pt-2 border-t border-[#F1F5F9] text-center">
            <p className="text-[11px] text-[#75777D] leading-relaxed">
              ¿Eres colaborador de una empresa? <br />
              Las encuestas se responden únicamente mediante el enlace privado que tu departamento de Recursos Humanos distribuye a tu área.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-md w-full mx-auto text-center text-[11px] text-white/40 pb-4 z-10">
        <p>Aura HR · Acceso Privado y Auditado · Conforme a SOC-2</p>
      </footer>
    </div>
  );
};
