import React from 'react';
import { 
  Search, 
  Bell, 
  ChevronDown, 
  Building2, 
  KeyRound, 
  CheckCircle2, 
  Sparkles,
  UserCheck,
  ExternalLink,
  LogOut,
  Menu,
  Eye,
  Sun,
  Moon
} from 'lucide-react';
import { Company, Employee, UserRole } from '../types';

interface HeaderProps {
  currentCompany: Company;
  companies: Company[];
  onSelectCompany: (company: Company) => void;
  currentUser: Employee;
  employees: Employee[];
  onSelectUser: (employee: Employee) => void;
  onOpenQuickSurvey: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  userRole?: string;
  onLogout?: () => void;
  onToggleMobileMenu?: () => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentCompany,
  companies,
  onSelectCompany,
  currentUser,
  employees,
  onSelectUser,
  onOpenQuickSurvey,
  searchQuery,
  onSearchChange,
  userRole = 'superadmin',
  onLogout,
  onToggleMobileMenu,
  isDarkMode = false,
  onToggleDarkMode,
}) => {
  const [showUserMenu, setShowUserMenu] = React.useState(false);
  const [showCompanyMenu, setShowCompanyMenu] = React.useState(false);
  const isSuperAdmin = userRole === 'superadmin';

  return (
    <header className="fixed top-0 left-0 lg:left-64 right-0 h-16 bg-white/95 backdrop-blur-xl z-30 px-3 sm:px-6 lg:px-8 flex items-center justify-between border-b border-[#E2E8F0] shadow-xs">
      {/* Left side: Hamburger (Mobile) + Logo on Mobile + Search box */}
      <div className="flex items-center flex-1 max-w-lg gap-2 sm:gap-3 mr-2">
        {/* Hamburger Menu Toggle (Visible only on mobile/tablet) */}
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 rounded-xl text-[#091426] hover:bg-[#F1F5F9] transition-colors focus:outline-none shrink-0"
          aria-label="Abrir menú de navegación"
        >
          <Menu className="w-5 h-5 text-[#091426]" />
        </button>

        {/* Small Brand Logo (Visible on mobile) */}
        <div className="flex items-center gap-1.5 lg:hidden shrink-0">
          <div className="w-6 h-6 rounded-full border-2 border-[#D9531E] flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-[#D9531E]" />
          </div>
          <span className="font-extrabold text-xs sm:text-sm text-[#091426] tracking-tight hidden xs:inline">
            Aura
          </span>
        </div>

        {/* Search omnibox */}
        <div className="relative w-full min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#75777D] w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar..."
            className="w-full pl-8 sm:pl-9 pr-3 py-1.5 sm:py-2 bg-[#F8FAFC] border border-[#CBD5E1]/70 rounded-lg text-xs sm:text-sm text-[#0B1C30] placeholder:text-[#75777D] focus:outline-none focus:bg-white focus:border-[#D9531E] transition-all shadow-xs"
          />
        </div>
      </div>

      {/* Actions & Role Switcher */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Company Selector */}
        <div className="relative">
          {isSuperAdmin ? (
            <button
              onClick={() => setShowCompanyMenu(!showCompanyMenu)}
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white text-xs font-semibold text-[#1E293B] transition-colors"
            >
              <Building2 className="w-3.5 h-3.5 text-[#D9531E]" />
              <span className="max-w-[140px] truncate">{currentCompany.name}</span>
              <ChevronDown className="w-3 h-3 text-[#75777D]" />
            </button>
          ) : (
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#EFF4FF] bg-[#EFF4FF] text-xs font-bold text-[#091426]">
              <Building2 className="w-3.5 h-3.5 text-[#D9531E]" />
              <span className="max-w-[160px] truncate">{currentCompany.name}</span>
              <span className="text-[10px] bg-[#DCE9FF] px-1.5 py-0.5 rounded font-bold text-[#0B1C30]">
                Tu Empresa
              </span>
            </div>
          )}

          {showCompanyMenu && (
            <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-24px)] bg-white rounded-xl shadow-xl border border-[#E2E8F0] py-2 z-50">
              <div className="px-3 py-1.5 border-b border-[#E2E8F0] text-[11px] uppercase font-bold text-[#75777D] tracking-wider">
                Empresa Contratante Activa
              </div>
              {companies.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    onSelectCompany(c);
                    setShowCompanyMenu(false);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between text-xs hover:bg-[#F8FAFC] transition-colors ${
                    c.id === currentCompany.id ? 'bg-[#FFF3EB] text-[#D9531E] font-bold' : 'text-[#0B1C30]'
                  }`}
                >
                  <div className="flex flex-col">
                    <span>{c.name}</span>
                    <span className="text-[10px] text-[#75777D] font-normal">{c.industry}</span>
                  </div>
                  {c.id === currentCompany.id && <CheckCircle2 className="w-4 h-4 text-[#D9531E]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Survey Preview CTA (ONLY for SuperAdmin to test how the survey looks for that company) */}
        {isSuperAdmin && (
          <button
            onClick={onOpenQuickSurvey}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFF3EB] hover:bg-[#FFE8DC] text-[#D9531E] border border-[#FFDBCF] font-bold text-xs transition-all shadow-xs"
            title="Previsualizar el cuestionario público de esta empresa como si fueras un colaborador"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Vista Previa Encuesta</span>
            <span className="md:hidden">Demo</span>
          </button>
        )}

        {/* Dark Mode Toggle Button */}
        {onToggleDarkMode && (
          <button
            onClick={onToggleDarkMode}
            aria-label={isDarkMode ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center text-[#45474C] hover:bg-[#EFF4FF] hover:text-[#0B1C30] transition-colors shrink-0"
            title={isDarkMode ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" />
            ) : (
              <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-[#45474C]" />
            )}
          </button>
        )}

        {/* Notification bell */}
        <button 
          aria-label="Notificaciones"
          className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center text-[#45474C] hover:bg-[#EFF4FF] hover:text-[#0B1C30] transition-colors shrink-0"
        >
          <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D9531E] ring-2 ring-white"></span>
        </button>

        <div className="h-6 w-px bg-[#E2E8F0] hidden sm:block" />

        {/* User Pill & Role Switcher */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-1.5 sm:gap-2.5 p-1 sm:pl-1.5 sm:pr-3 rounded-full bg-[#EFF4FF] hover:bg-[#E5EEFF] transition-colors border border-[#DCE9FF]"
          >
            {currentUser.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover ring-1 ring-white"
              />
            ) : (
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#091426] text-white flex items-center justify-center text-xs font-bold">
                {currentUser.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-bold text-[#0B1C30] leading-tight flex items-center gap-1">
                {currentUser.name}
              </span>
              <span className="text-[10px] text-[#45474C] leading-none">
                {currentUser.roleTitle}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#75777D] sm:ml-0.5" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-24px)] bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] p-3 z-50 animate-scaleUp">
              <div className="px-2 py-2 border-b border-[#E2E8F0] flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-[#091426] uppercase tracking-wider block">
                    Perfil de Sesión
                  </span>
                  <span className="text-[10px] text-[#75777D]">
                    Control Maestro vs. Usuario de Empresa
                  </span>
                </div>
                <span className="px-2 py-0.5 bg-[#ECFDF5] text-[#065F46] rounded-full text-[10px] font-bold">
                  Activo
                </span>
              </div>

              {/* Master Admin Card */}
              <div className="mt-2 p-2.5 rounded-xl bg-[#091426] text-white space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#D9531E]">
                    Tu Rol Maestro
                  </span>
                  <span className="text-[9px] bg-white/20 px-1.5 py-0.2 rounded font-mono">
                    Acceso Total
                  </span>
                </div>
                <span className="font-extrabold text-xs block">Administrador Maestro Aura HR</span>
                <span className="text-[10px] text-white/70 block font-mono">{currentUser.email}</span>
                <p className="text-[10px] text-white/80 pt-1 leading-tight">
                  Gestionas todas las empresas, asignas tiempos de vencimiento, suspendes o reactivas accesos y configuras ponderaciones jerárquicas.
                </p>
              </div>

              <div className="mt-3 px-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#75777D] block mb-1.5">
                  Simular vista de cliente o colaborador:
                </span>
              </div>

              <div className="py-1 max-h-56 overflow-y-auto space-y-1.5">
                {employees.map((emp) => (
                  <button
                    key={emp.id}
                    onClick={() => {
                      onSelectUser(emp);
                      setShowUserMenu(false);
                    }}
                    className={`w-full text-left p-2 rounded-xl flex items-center gap-2.5 transition-colors text-xs ${
                      emp.id === currentUser.id ? 'bg-[#FFF3EB] border border-[#FFDBCF]' : 'hover:bg-[#F8FAFC]'
                    }`}
                  >
                    {emp.avatar ? (
                      <img src={emp.avatar} alt={emp.name} className="w-7 h-7 rounded-full object-cover shrink-0" />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-[#1E293B] text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                        {emp.name.slice(0, 2)}
                      </div>
                    )}
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="font-semibold text-[#0B1C30] truncate">{emp.name}</span>
                      <span className="text-[10px] text-[#75777D] truncate">{emp.roleTitle}</span>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#E2E8F0] text-[#334155] uppercase font-bold shrink-0">
                      {emp.role === 'superadmin' ? 'Master' : emp.role === 'company_admin' ? 'Cliente' : 'Staff'}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-2 pt-2 border-t border-[#E2E8F0] px-2 text-[10px] text-[#75777D] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#D9531E] shrink-0" />
                <span>Las empresas solo ven su propio panel; tú controlas todo desde la pestaña "Empresas".</span>
              </div>

              {onLogout && (
                <div className="mt-2 pt-2 border-t border-[#E2E8F0]">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onLogout();
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Cerrar Sesión</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
