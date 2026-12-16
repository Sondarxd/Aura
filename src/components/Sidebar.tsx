import React from 'react';
import { 
  Building2, 
  FileQuestion, 
  ShieldCheck, 
  BarChart3, 
  Settings, 
  BadgeCheck,
  Link as LinkIcon,
  Sparkles,
  Lock,
  LogOut,
  X
} from 'lucide-react';

export type NavTab = 
  | 'cultura-y-clima' 
  | 'gestion-de-usuarios' 
  | 'formularios-y-encuestas' 
  | 'panel-de-administrador' 
  | 'configuracion';

interface SidebarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  pendingSurveysCount?: number;
  userRole?: string;
  onLogout?: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  pendingSurveysCount = 1,
  userRole = 'superadmin',
  onLogout,
  isOpen = false,
  onClose,
}) => {
  const isClient = userRole !== 'superadmin';

  const allNavItems = [
    {
      id: 'cultura-y-clima' as NavTab,
      label: 'Resultados de Empresa',
      icon: BarChart3,
      badge: 'Principal'
    },
    {
      id: 'gestion-de-usuarios' as NavTab,
      label: 'Empresas & Enlaces',
      icon: Building2,
      badge: 'Admin'
    },
    {
      id: 'formularios-y-encuestas' as NavTab,
      label: 'Formularios & Ponderación',
      icon: FileQuestion
    },
    {
      id: 'panel-de-administrador' as NavTab,
      label: 'Panel Maestro',
      icon: ShieldCheck
    },
  ];

  // Client users only see their results and their survey form
  const navItems = isClient
    ? allNavItems.filter(item => item.id === 'cultura-y-clima' || item.id === 'formularios-y-encuestas')
    : allNavItems;

  const handleItemClick = (tab: NavTab) => {
    onTabChange(tab);
    onClose?.();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-[#091426]/60 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      <aside className={`fixed left-0 top-0 h-full w-72 sm:w-64 bg-white z-50 flex flex-col justify-between border-r border-[#E2E8F0] shadow-2xl lg:shadow-[0_1px_8px_rgba(0,0,0,0.04)] transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        {/* Top Logo and Navigation list */}
        <div className="flex flex-col">
          {/* Brand Header */}
          <div className="h-16 px-5 sm:px-6 flex items-center justify-between border-b border-[#F1F5F9]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-[#D9531E] flex items-center justify-center shrink-0">
                <div className="w-3 h-3 rounded-full bg-[#D9531E]" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg text-[#091426] leading-tight tracking-tight">
                  Aura HR
                </span>
                <span className="text-[10px] text-[#75777D] font-bold uppercase tracking-wider">
                  Clima Organizacional
                </span>
              </div>
            </div>

            {/* Mobile close button */}
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-[#75777D] hover:text-[#091426] hover:bg-[#F1F5F9] transition-colors"
              aria-label="Cerrar menú"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation list */}
          <div className="px-4 py-6">
            <p className="px-3 mb-3 text-[11px] font-bold text-[#75777D] uppercase tracking-wider">
              Módulos del Sistema
            </p>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleItemClick(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#EFF4FF] text-[#091426] font-bold shadow-xs'
                      : 'text-[#45474C] hover:bg-[#F8FAFC] hover:text-[#0B1C30]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#D9531E]' : 'text-[#75777D]'}`} />
                    <span className="text-left leading-tight">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FFDBCF] text-[#822700] font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom info & plan badge (ONLY for SuperAdmin) */}
      <div className="p-4 border-t border-[#F1F5F9]">
        {!isClient && (
          <>
            <button
              onClick={() => handleItemClick('configuracion')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'configuracion'
                  ? 'bg-[#EFF4FF] text-[#091426] font-bold'
                  : 'text-[#45474C] hover:bg-[#F8FAFC] hover:text-[#0B1C30]'
              }`}
            >
              <Settings className="w-4 h-4 text-[#75777D]" />
              <span>Configuración & Anonimato</span>
            </button>

            <div className="mt-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xs font-bold text-[#0B1C30]">Anonimato Seguro</span>
                <span className="text-[10px] text-[#45474C] flex items-center gap-1 mt-0.5">
                  <Lock className="w-3 h-3 text-[#10B981]" />
                  k-Anonimato Activo (&lt; 5)
                </span>
              </div>
              <BadgeCheck className="w-5 h-5 text-[#D9531E]" />
            </div>
          </>
        )}

        {onLogout && (
          <button
            onClick={() => {
              onClose?.();
              onLogout();
            }}
            className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors border border-red-100"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Cerrar Sesión</span>
          </button>
        )}
      </div>
    </aside>
    </>
  );
};

