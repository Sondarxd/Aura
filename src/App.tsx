import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { Sidebar, NavTab } from './components/Sidebar';
import { AdminPanel } from './components/AdminPanel';
import { CompanyManagement } from './components/CompanyManagement';
import { SurveyBuilder } from './components/SurveyBuilder';
import { ClimateResults } from './components/ClimateResults';
import { SurveyTakeModal } from './components/SurveyTakeModal';
import { SecuritySettings } from './components/SecuritySettings';
import { LoginPage } from './components/LoginPage';
import { ChangePasswordPage } from './components/ChangePasswordPage';
import { PublicSurveyPage } from './components/PublicSurveyPage';
import { FirstCompanySetup } from './components/FirstCompanySetup';

import { api, ApiError, SessionUser } from './api';
import { Company, Employee, Survey, AuditLog, BurnoutAlert, CompanyUser } from './types';

export type { SessionUser } from './api';

const publicToken = typeof window !== 'undefined'
  ? new URLSearchParams(window.location.search).get('encuesta')
  : null;

export function App() {
  if (publicToken) {
    return <PublicSurveyPage token={publicToken} />;
  }
  return <AdminApp />;
}

function AdminApp() {
  // Sesión
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Datos que vienen del servidor
  const [companies, setCompanies] = useState<Company[]>([]);
  const [surveys, setSurveys] = useState<Record<string, Survey>>({});
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [currentCompanyId, setCurrentCompanyId] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [notice, setNotice] = useState<{ text: string; tone: 'error' | 'ok' } | null>(null);

  // Contraseñas temporales recién creadas: solo viven en memoria hasta recargar
  const tempPasswords = useRef<Record<string, string>>({});

  const employees: Employee[] = [];
  const burnoutAlerts: BurnoutAlert[] = [];

  // Default active tab to company results as requested
  const [activeTab, setActiveTab] = useState<NavTab>('cultura-y-clima');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleTabChange = (tab: NavTab) => {
    if (sessionUser?.role !== 'superadmin' && tab === 'configuracion') {
      return;
    }
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  // Vista previa de la encuesta (no guarda respuestas)
  const [showTakeSurveyModal, setShowTakeSurveyModal] = useState(false);

  // Dark Mode State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('aura_theme') === 'dark';
    }
    return false;
  });

  const handleToggleDarkMode = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('aura_theme', next ? 'dark' : 'light');
      }
      return next;
    });
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  const showNotice = (text: string, tone: 'error' | 'ok' = 'error') => {
    setNotice({ text, tone });
    window.setTimeout(() => setNotice(null), 4500);
  };

  const withTempPasswords = (list: Company[]): Company[] =>
    list.map(c => ({
      ...c,
      companyUsers: (c.companyUsers || []).map(u =>
        tempPasswords.current[u.id] ? { ...u, tempPassword: tempPasswords.current[u.id] } : u
      ),
    }));

  const rememberTempPasswords = (company?: Company) => {
    (company?.companyUsers || []).forEach(u => {
      if (u.tempPassword) tempPasswords.current[u.id] = u.tempPassword;
    });
  };

  const handleAuthError = (err: unknown) => {
    if (err instanceof ApiError && err.status === 401) {
      setSessionUser(null);
      showNotice('Tu sesión terminó. Vuelve a ingresar.');
      return;
    }
    showNotice(err instanceof Error ? err.message : 'Ocurrió un error.');
  };

  const refresh = useCallback(async () => {
    setLoadingData(true);
    try {
      const data = await api.bootstrap();
      setSessionUser(data.user);
      setCompanies(withTempPasswords(data.companies));
      setSurveys(data.surveys || {});
      setAuditLogs(data.auditLogs || []);
      setCurrentCompanyId(prev =>
        prev && data.companies.some(c => c.id === prev) ? prev : data.companies[0]?.id ?? null
      );
    } catch (err) {
      handleAuthError(err);
    } finally {
      setLoadingData(false);
    }
  }, []);

  // ¿Hay sesión abierta?
  useEffect(() => {
    api.me()
      .then(({ user }) => setSessionUser(user))
      .catch(() => setSessionUser(null))
      .finally(() => setCheckingSession(false));
  }, []);

  useEffect(() => {
    if (sessionUser && !sessionUser.mustChangePassword) {
      refresh();
    }
  }, [sessionUser?.id, sessionUser?.mustChangePassword]);

  // Ejecuta una acción en el servidor y recarga los datos
  const run = async (action: () => Promise<{ company?: Company; mailSent?: boolean } | unknown>, okText?: string) => {
    try {
      const res = (await action()) as { company?: Company; mailSent?: boolean } | undefined;
      rememberTempPasswords(res?.company);
      await refresh();
      if (okText) showNotice(okText + (res?.mailSent ? ' Se envió el acceso por correo.' : ''), 'ok');
      return res;
    } catch (err) {
      handleAuthError(err);
      return undefined;
    }
  };

  // Auth Handlers
  const handleLoginSuccess = (user: SessionUser) => {
    setSessionUser(user);
    setActiveTab('cultura-y-clima');
  };

  const handleLogout = async () => {
    try { await api.logout(); } catch { /* la sesión se cierra igual en pantalla */ }
    setSessionUser(null);
    setCompanies([]);
    setSurveys({});
    setAuditLogs([]);
    tempPasswords.current = {};
  };

  const currentCompany: Company | null =
    companies.find(c => c.id === currentCompanyId) || companies[0] || null;
  const activeSurvey: Survey | undefined = currentCompany ? surveys[currentCompany.id] : undefined;

  const currentUser: Employee = {
    id: sessionUser?.id || 'session',
    name: sessionUser?.name || '',
    email: sessionUser?.email || '',
    avatar: '',
    companyId: sessionUser?.companyId || currentCompany?.id || '',
    department: sessionUser?.role === 'superadmin' ? 'Dirección Corporativa' : 'Recursos Humanos / Dirección',
    role: sessionUser?.role || 'company_viewer',
    roleTitle: sessionUser?.role === 'superadmin'
      ? 'Administrador Maestro Aura HR'
      : sessionUser?.role === 'company_admin' ? 'Administrador de Empresa' : 'Visualizador Autorizado',
    status: 'active',
    manager: '',
    joinedDate: '',
    lastActivity: 'En línea',
    uniqueSurveyToken: '',
    surveyCompleted: true,
    kudosCount: 0,
  };

  // Handlers
  const handleSelectCompany = (company: Company) => {
    if (sessionUser?.role === 'superadmin') {
      setCurrentCompanyId(company.id);
    }
  };

  const handleSelectUser = (_emp: Employee) => {};

  const handleUpdateCompanyAccess = (
    companyId: string,
    status: 'active' | 'suspended' | 'expired',
    newDate?: string,
    daysToAdd?: number
  ) => {
    const changes: Record<string, unknown> = { accessStatus: status === 'suspended' ? 'suspended' : 'active' };
    if (daysToAdd) changes.addDays = daysToAdd;
    else if (newDate) changes.accessExpiresAt = newDate;
    run(() => api.updateCompany(companyId, changes),
      status === 'suspended' ? 'Acceso suspendido.' : 'Acceso actualizado.');
  };

  const handleAddCompanyUser = (companyId: string, newUser: Omit<CompanyUser, 'id' | 'createdDate'>) => {
    run(() => api.addUser(companyId, {
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      phone: newUser.phone,
    }), 'Usuario creado. Copia su clave temporal ahora: no se volverá a mostrar.');
  };

  const handleToggleCompanyUserStatus = (_companyId: string, userId: string, newStatus: 'active' | 'suspended') => {
    run(() => api.setUserStatus(userId, newStatus));
  };

  const handleResetUserPassword = (userId: string) => {
    run(() => api.resetPassword(userId), 'Nueva clave temporal creada. Cópiala ahora: no se volverá a mostrar.');
  };

  const handleCreateCompany = async (newCompanyData: Partial<Company>) => {
    const admin = newCompanyData.companyUsers?.[0];
    const days = newCompanyData.daysRemaining;
    const res = await run(() => api.createCompany({
      name: newCompanyData.name,
      industry: newCompanyData.industry,
      totalEmployees: newCompanyData.totalEmployees,
      departments: newCompanyData.departments,
      sedes: newCompanyData.sedes,
      modalidades: newCompanyData.modalidades,
      turnos: newCompanyData.turnos,
      hideSmallDeptsThreshold: newCompanyData.hideSmallDeptsThreshold,
      minAnonymityThreshold: newCompanyData.minAnonymityThreshold,
      tokenExpirationDays: newCompanyData.tokenExpirationDays,
      accessDays: days,
      admin: admin ? { name: admin.name, email: admin.email } : undefined,
    }), admin ? 'Empresa creada. Copia la clave temporal del administrador en "Usuarios".' : 'Empresa creada.');
    const created = (res as { company?: Company } | undefined)?.company;
    if (created) setCurrentCompanyId(created.id);
  };

  const handleToggleCompanyPrivacy = (companyId: string, enabled: boolean) => {
    run(() => api.updateCompany(companyId, { hideSmallDeptsThreshold: enabled }));
  };

  const handleUpdateCompanyThreshold = (companyId: string, threshold: number) => {
    run(() => api.updateCompany(companyId, { minAnonymityThreshold: threshold }));
  };

  const handleUpdateCompanySecurity = (
    companyId: string,
    settings: {
      tokenExpirationDays: number;
      minAnonymityThreshold: number;
      emailSender?: string;
      shaHashEnabled?: boolean;
    }
  ) => {
    run(() => api.updateCompany(companyId, settings), 'Configuración guardada.');
  };

  // La encuesta se guarda en el servidor un momento después del último cambio
  const surveySaveTimer = useRef<number | null>(null);
  const handleUpdateSurvey = (updated: Survey) => {
    if (!currentCompany || sessionUser?.role !== 'superadmin') return;
    const companyId = currentCompany.id;
    setSurveys(prev => ({ ...prev, [companyId]: updated }));
    if (surveySaveTimer.current) window.clearTimeout(surveySaveTimer.current);
    surveySaveTimer.current = window.setTimeout(() => {
      api.saveSurvey(companyId, updated).catch(handleAuthError);
    }, 800);
  };

  // La vista previa desde el panel no guarda respuestas
  const handlePreviewSubmit = async () => undefined;

  const handleTriggerCheckIn = (alertId: string) => {
    const alert = burnoutAlerts.find(a => a.id === alertId);
    if (!alert || !currentCompany) return;
    run(() => api.logCheckin(currentCompany.id, alert.department));
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B1C30] text-white text-sm">
        Cargando Aura HR...
      </div>
    );
  }

  if (sessionUser?.mustChangePassword) {
    return (
      <ChangePasswordPage
        user={sessionUser}
        onChanged={(user) => setSessionUser(user)}
        onLogout={handleLogout}
      />
    );
  }

  if (!sessionUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  if (!currentCompany || !activeSurvey) {
    if (loadingData) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-[#0B1C30] text-sm">
          Cargando datos...
        </div>
      );
    }
    return (
      <FirstCompanySetup
        isSuperAdmin={sessionUser.role === 'superadmin'}
        onCreate={handleCreateCompany}
        onLogout={handleLogout}
        notice={notice?.text}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B1C30] flex flex-col">
      {notice && (
        <div
          role="status"
          className={`fixed top-20 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl shadow-2xl text-xs font-semibold max-w-md text-center ${
            notice.tone === 'error' ? 'bg-red-600 text-white' : 'bg-[#091426] text-white'
          }`}
        >
          {notice.text}
        </div>
      )}
      {/* Top Header */}
      <Header
        currentCompany={currentCompany}
        companies={companies}
        onSelectCompany={handleSelectCompany}
        currentUser={currentUser}
        employees={employees}
        onSelectUser={handleSelectUser}
        onOpenQuickSurvey={() => setShowTakeSurveyModal(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        userRole={sessionUser.role}
        onLogout={handleLogout}
        onToggleMobileMenu={() => setIsMobileMenuOpen(prev => !prev)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
      />

      <div className="flex flex-1 pt-16">
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={handleTabChange}
          pendingSurveysCount={0}
          userRole={sessionUser.role}
          onLogout={handleLogout}
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 ml-0 lg:ml-64 p-3.5 sm:p-6 lg:p-10 max-w-7xl w-full overflow-x-hidden">
          {/* 1. Cultura y Clima (Panel de Resultados de la Empresa) */}
          {activeTab === 'cultura-y-clima' && (
            <ClimateResults
              currentCompany={currentCompany}
              survey={activeSurvey}
              employees={employees}
              onTogglePrivacyThreshold={handleToggleCompanyPrivacy}
              onUpdatePrivacyThreshold={handleUpdateCompanyThreshold}
              onReactivateCompanyAccess={(id) => handleUpdateCompanyAccess(id, 'active', undefined, 30)}
            />
          )}

          {/* 2. Empresas & Enlaces de Encuesta */}
          {activeTab === 'gestion-de-usuarios' && (
            <CompanyManagement
              companies={companies}
              currentCompany={currentCompany}
              survey={activeSurvey}
              onSelectCompany={handleSelectCompany}
              onCreateCompany={handleCreateCompany}
              onToggleCompanyPrivacy={handleToggleCompanyPrivacy}
              onUpdateCompanyAccess={handleUpdateCompanyAccess}
              onAddCompanyUser={handleAddCompanyUser}
              onToggleCompanyUserStatus={handleToggleCompanyUserStatus}
              onResetUserPassword={handleResetUserPassword}
              onUpdateCompanyThreshold={handleUpdateCompanyThreshold}
              onUpdateCompanySecurity={handleUpdateCompanySecurity}
              onOpenPublicSurvey={(company) => {
                setCurrentCompanyId(company.id);
                setShowTakeSurveyModal(true);
              }}
              onViewResults={(company) => {
                setCurrentCompanyId(company.id);
                setActiveTab('cultura-y-clima');
              }}
            />
          )}

          {/* 3. Formularios & Ponderación de Preguntas */}
          {activeTab === 'formularios-y-encuestas' && (
            <SurveyBuilder
              currentCompany={currentCompany}
              survey={activeSurvey}
              onUpdateSurvey={handleUpdateSurvey}
              onPublishAndSend={() => setActiveTab('gestion-de-usuarios')}
              onPreviewSurvey={() => setShowTakeSurveyModal(true)}
              isClientReadOnly={sessionUser.role !== 'superadmin'}
            />
          )}

          {/* 4. Panel de Administrador (Gobernanza y Auditoría) */}
          {activeTab === 'panel-de-administrador' && (
            <AdminPanel
              currentCompany={currentCompany}
              auditLogs={auditLogs}
              burnoutAlerts={burnoutAlerts}
              onTriggerCheckIn={handleTriggerCheckIn}
              onNavigateToSurveys={() => setActiveTab('formularios-y-encuestas')}
              onNavigateToUsers={() => setActiveTab('gestion-de-usuarios')}
            />
          )}

          {/* 5. Configuración & Anonimato (Solo SuperAdmin) */}
          {activeTab === 'configuracion' && sessionUser.role === 'superadmin' && (
            <SecuritySettings
              currentCompany={currentCompany}
              companies={companies}
              onSelectCompany={handleSelectCompany}
              onUpdateCompanySecurity={handleUpdateCompanySecurity}
            />
          )}
        </main>
      </div>

      {/* Vista previa de la encuesta pública: no guarda respuestas */}
      <SurveyTakeModal
        isOpen={showTakeSurveyModal}
        onClose={() => setShowTakeSurveyModal(false)}
        survey={activeSurvey}
        currentCompany={currentCompany}
        onCompleteAnonymousSurvey={handlePreviewSubmit}
        previewMode
      />
    </div>
  );
}

export default App;
