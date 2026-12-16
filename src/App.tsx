import React, { useState } from 'react';
import { Header } from './components/Header';
import { Sidebar, NavTab } from './components/Sidebar';
import { AdminPanel } from './components/AdminPanel';
import { CompanyManagement } from './components/CompanyManagement';
import { SurveyBuilder } from './components/SurveyBuilder';
import { ClimateResults } from './components/ClimateResults';
import { SurveyTakeModal } from './components/SurveyTakeModal';
import { SecuritySettings } from './components/SecuritySettings';
import { LoginPage } from './components/LoginPage';

import {
  initialCompanies,
  initialEmployees,
  initialSurveys,
  initialKudos,
  initialBurnoutAlerts,
  initialAuditLogs
} from './data/mockData';

import { Company, Employee, Survey, RecognitionKudo, AuditLog, BurnoutAlert, CompanyUser } from './types';

export interface SessionUser {
  name: string;
  email: string;
  role: 'superadmin' | 'company_admin' | 'company_viewer';
  companyId?: string;
  companyName?: string;
}

export function App() {
  // Authentication & Session
  // Default to null so user sees the login portal, with 1-click quick logins available
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);

  // State initialization
  const [companies, setCompanies] = useState<Company[]>(initialCompanies);
  const [currentCompany, setCurrentCompany] = useState<Company>(initialCompanies[0]);
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [currentUser, setCurrentUser] = useState<Employee>(initialEmployees[0]);
  const [surveys, setSurveys] = useState<Survey[]>(initialSurveys);
  const [activeSurvey, setActiveSurvey] = useState<Survey>(initialSurveys[0]);
  const [burnoutAlerts, setBurnoutAlerts] = useState<BurnoutAlert[]>(initialBurnoutAlerts);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);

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

  // Public Anonymous Survey Modal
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
        if (next) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      }
      return next;
    });
  };

  React.useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Auth Handlers
  const handleLoginSuccess = (user: SessionUser) => {
    setSessionUser(user);

    if (user.role === 'superadmin') {
      setCurrentUser(initialEmployees[0]);
    } else {
      // Find company
      const comp = companies.find(c => c.id === user.companyId) || companies[0];
      setCurrentCompany(comp);

      setCurrentUser({
        id: `usr-${Date.now()}`,
        name: user.name,
        email: user.email,
        avatar: '',
        companyId: comp.id,
        department: 'Recursos Humanos / Dirección',
        role: user.role,
        roleTitle: user.role === 'company_admin' ? 'Administrador de Empresa' : 'Visualizador Autorizado',
        status: 'active',
        manager: 'Dirección General',
        joinedDate: '2026',
        lastActivity: 'En línea',
        uniqueSurveyToken: '',
        surveyCompleted: true,
        kudosCount: 0
      });
    }

    setActiveTab('cultura-y-clima');
  };

  const handleLogout = () => {
    setSessionUser(null);
  };

  // Handlers
  const handleSelectCompany = (company: Company) => {
    // Only superadmin can switch companies
    if (sessionUser?.role === 'superadmin') {
      setCurrentCompany(company);
    }
  };

  const handleSelectUser = (emp: Employee) => {
    setCurrentUser(emp);
  };

  const handleUpdateCompanyAccess = (
    companyId: string, 
    status: 'active' | 'suspended' | 'expired', 
    newDate?: string, 
    daysToAdd?: number
  ) => {
    setCompanies(prev => prev.map(c => {
      if (c.id === companyId) {
        let updatedDays = c.daysRemaining;
        let updatedDate = c.accessExpiresAt;

        if (daysToAdd) {
          updatedDays = Math.max(0, c.daysRemaining + daysToAdd);
          const d = new Date(c.accessExpiresAt || new Date());
          d.setDate(d.getDate() + daysToAdd);
          updatedDate = d.toISOString().split('T')[0];
        } else if (newDate) {
          updatedDate = newDate;
          const diffTime = Math.abs(new Date(newDate).getTime() - new Date().getTime());
          updatedDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        }

        return {
          ...c,
          accessStatus: status,
          accessExpiresAt: updatedDate,
          daysRemaining: updatedDays
        };
      }
      return c;
    }));

    if (currentCompany.id === companyId) {
      setCurrentCompany(prev => {
        let updatedDays = prev.daysRemaining;
        let updatedDate = prev.accessExpiresAt;

        if (daysToAdd) {
          updatedDays = Math.max(0, prev.daysRemaining + daysToAdd);
          const d = new Date(prev.accessExpiresAt || new Date());
          d.setDate(d.getDate() + daysToAdd);
          updatedDate = d.toISOString().split('T')[0];
        } else if (newDate) {
          updatedDate = newDate;
          const diffTime = Math.abs(new Date(newDate).getTime() - new Date().getTime());
          updatedDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        }

        return {
          ...prev,
          accessStatus: status,
          accessExpiresAt: updatedDate,
          daysRemaining: updatedDays
        };
      });
    }

    const compName = companies.find(c => c.id === companyId)?.name || 'Empresa';
    const actionLabel = status === 'suspended' 
      ? `Acceso revocador/suspendido para ${compName} por decisión administrativa.`
      : `Acceso extendido/reactivado para ${compName} (+${daysToAdd || 0} días).`;

    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      user: `${currentUser.name} (SuperAdmin)`,
      role: 'superadmin',
      action: actionLabel,
      time: 'Hace un instante',
      status: status === 'suspended' ? 'warning' : 'success'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleAddCompanyUser = (companyId: string, newUser: Omit<CompanyUser, 'id' | 'createdDate'>) => {
    const userObj: CompanyUser = {
      ...newUser,
      id: `usr-${Date.now()}`,
      createdDate: 'Hoy'
    };

    setCompanies(prev => prev.map(c => {
      if (c.id === companyId) {
        return {
          ...c,
          companyUsers: [...(c.companyUsers || []), userObj]
        };
      }
      return c;
    }));

    if (currentCompany.id === companyId) {
      setCurrentCompany(prev => ({
        ...prev,
        companyUsers: [...(prev.companyUsers || []), userObj]
      }));
    }

    const compName = companies.find(c => c.id === companyId)?.name || 'Empresa';
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      user: `${currentUser.name} (SuperAdmin)`,
      role: 'superadmin',
      action: `Creación de credenciales para usuario de cliente: ${userObj.name} (${userObj.email}) asignado a ${compName}.`,
      time: 'Hace un instante',
      status: 'success'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleToggleCompanyUserStatus = (companyId: string, userId: string, newStatus: 'active' | 'suspended') => {
    setCompanies(prev => prev.map(c => {
      if (c.id === companyId) {
        return {
          ...c,
          companyUsers: (c.companyUsers || []).map(u => u.id === userId ? { ...u, status: newStatus } : u)
        };
      }
      return c;
    }));

    if (currentCompany.id === companyId) {
      setCurrentCompany(prev => ({
        ...prev,
        companyUsers: (prev.companyUsers || []).map(u => u.id === userId ? { ...u, status: newStatus } : u)
      }));
    }
  };

  const handleCreateCompany = (newCompanyData: Partial<Company>) => {
    const newComp: Company = {
      id: `comp-${Date.now()}`,
      name: newCompanyData.name || 'Nueva Empresa',
      slug: newCompanyData.slug || 'nueva-empresa',
      industry: newCompanyData.industry || 'Logística & Servicios',
      totalEmployees: newCompanyData.totalEmployees || 500,
      totalResponses: 0,
      plan: 'Plan Corporativo Pro',
      surveyLink: newCompanyData.surveyLink || `https://aurahr.io/encuesta/${newCompanyData.slug || 'empresa'}-2026`,
      hideSmallDeptsThreshold: newCompanyData.hideSmallDeptsThreshold ?? true,
      minAnonymityThreshold: newCompanyData.minAnonymityThreshold || 5,
      tokenExpirationDays: newCompanyData.tokenExpirationDays || 14,
      emailSender: 'Aura Managed Cloud Mail (Seguridad TLS 1.3 & DKIM Firmado)',
      shaHashEnabled: true,
      departments: newCompanyData.departments || ['Operaciones', 'Ventas', 'Administración'],
      sedes: newCompanyData.sedes || ['Sede Central'],
      modalidades: newCompanyData.modalidades || ['Presencial', 'Híbrido', 'Remoto'],
      turnos: newCompanyData.turnos || ['Jornada Completa'],
      climateIndex: 82,
      enpsScore: 45,
      participationRate: 0,
      accessStatus: 'active',
      accessExpiresAt: '2026-12-31',
      daysRemaining: 180,
      companyUsers: [
        {
          id: `usr-${Date.now()}-1`,
          name: `Admin RRHH - ${newCompanyData.name || 'Empresa'}`,
          email: `rrhh@${(newCompanyData.slug || 'empresa').toLowerCase()}.com`,
          tempPassword: `Aura-${Math.floor(1000 + Math.random() * 9000)}!`,
          role: 'company_admin',
          status: 'active',
          createdDate: 'Hoy'
        }
      ],
      departmentStats: newCompanyData.departments?.map(d => ({
        name: d,
        count: 0,
        score: 80,
        enps: 40,
        participation: 0,
        status: 'Favorable'
      })) || []
    };

    setCompanies(prev => [newComp, ...prev]);
    setCurrentCompany(newComp);

    // Audit log
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      user: `${currentUser.name} (Administrador)`,
      role: 'superadmin',
      action: `Creación de empresa: ${newComp.name}. Enlace público único generado: ${newComp.surveyLink}. Regla de anonimato < 5: ${newComp.hideSmallDeptsThreshold ? 'Activada' : 'Desactivada'}.`,
      time: 'Hace un instante',
      status: 'success'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleToggleCompanyPrivacy = (companyId: string, enabled: boolean) => {
    setCompanies(prev => prev.map(c => {
      if (c.id === companyId) {
        return { ...c, hideSmallDeptsThreshold: enabled };
      }
      return c;
    }));

    if (currentCompany.id === companyId) {
      setCurrentCompany(prev => ({ ...prev, hideSmallDeptsThreshold: enabled }));
    }

    // Add audit trail log
    const targetComp = companies.find(c => c.id === companyId) || currentCompany;
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      user: `${currentUser.name} (SuperAdmin)`,
      role: 'superadmin',
      action: `Modificación de Gobernanza en ${targetComp.name}: Regla de protección para áreas con menos de 5 personas establecida en ${enabled ? 'ACTIVA (Agregación automática)' : 'INACTIVA (Desglose libre)'}.`,
      time: 'Hace un instante',
      status: 'info'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleUpdateCompanyThreshold = (companyId: string, threshold: number) => {
    setCompanies(prev => prev.map(c => {
      if (c.id === companyId) {
        return { ...c, minAnonymityThreshold: threshold };
      }
      return c;
    }));

    if (currentCompany.id === companyId) {
      setCurrentCompany(prev => ({ ...prev, minAnonymityThreshold: threshold }));
    }

    const compName = companies.find(c => c.id === companyId)?.name || 'Empresa';
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      user: `${currentUser.name} (SuperAdmin)`,
      role: 'superadmin',
      action: `Modificación de Gobernanza en ${compName}: Umbral mínimo de anonimato para desglose por cohorte establecido en ${threshold} colaboradores.`,
      time: 'Hace un instante',
      status: 'info'
    };
    setAuditLogs(prev => [newLog, ...prev]);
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
    setCompanies(prev => prev.map(c => {
      if (c.id === companyId) {
        return {
          ...c,
          tokenExpirationDays: settings.tokenExpirationDays,
          minAnonymityThreshold: settings.minAnonymityThreshold,
          emailSender: settings.emailSender || c.emailSender,
          shaHashEnabled: settings.shaHashEnabled ?? c.shaHashEnabled
        };
      }
      return c;
    }));

    if (currentCompany.id === companyId) {
      setCurrentCompany(prev => ({
        ...prev,
        tokenExpirationDays: settings.tokenExpirationDays,
        minAnonymityThreshold: settings.minAnonymityThreshold,
        emailSender: settings.emailSender || prev.emailSender,
        shaHashEnabled: settings.shaHashEnabled ?? prev.shaHashEnabled
      }));
    }

    const compName = companies.find(c => c.id === companyId)?.name || 'Empresa';
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      user: `${currentUser.name} (SuperAdmin)`,
      role: 'superadmin',
      action: `Actualización de Seguridad y Criptografía para ${compName}: Token expira en ${settings.tokenExpirationDays} días · Umbral de cohorte en ${settings.minAnonymityThreshold} respuestas.`,
      time: 'Hace un instante',
      status: 'info'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleUpdateSurvey = (updated: Survey) => {
    setActiveSurvey(updated);
    setSurveys(prev => prev.map(s => s.id === updated.id ? updated : s));
  };

  const handleCompleteAnonymousSurvey = (submissionData: {
    department: string;
    tenure: string;
    sede: string;
    modalidad: string;
    edad: string;
    turno: string;
    answers: Record<string, any>;
    calculatedScore: number;
  }) => {
    // Update company metrics & department count
    const exists = (currentCompany.departmentStats || []).some(d => d.name === submissionData.department);
    let updatedDepts = (currentCompany.departmentStats || []).map(d => {
      if (d.name === submissionData.department) {
        const newCount = d.count + 1;
        const newScore = Math.round(((d.score * d.count) + submissionData.calculatedScore) / newCount);
        return {
          ...d,
          count: newCount,
          score: newScore,
          status: (newScore >= 85 ? 'Excelente' : 'Favorable') as 'Excelente' | 'Favorable' | 'Atención' | 'Crítico'
        };
      }
      return d;
    });

    if (!exists) {
      updatedDepts.push({
        name: submissionData.department,
        count: 1,
        score: submissionData.calculatedScore,
        enps: 50,
        participation: 100,
        status: submissionData.calculatedScore >= 85 ? 'Excelente' : 'Favorable'
      });
    }

    const newTotalResponses = currentCompany.totalResponses + 1;
    const newPartRate = Math.min(100, Math.round((newTotalResponses / currentCompany.totalEmployees) * 100));
    const newClimate = Math.round((currentCompany.climateIndex * 0.98) + (submissionData.calculatedScore * 0.02));

    const updatedCompanyObj = {
      ...currentCompany,
      totalResponses: newTotalResponses,
      participationRate: newPartRate,
      climateIndex: newClimate,
      departmentStats: updatedDepts
    };

    setCurrentCompany(updatedCompanyObj);

    // Also update companies list
    setCompanies(prev => prev.map(c => {
      if (c.id === currentCompany.id) {
        return updatedCompanyObj;
      }
      return c;
    }));

    // Add audit log
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      user: 'Respuesta Anónima (Enlace Público)',
      role: 'employee',
      action: `Encuesta enviada para ${currentCompany.name} · Área: ${submissionData.department} · Sede: ${submissionData.sede} · Antigüedad: ${submissionData.tenure} · Calificación calculada: ${submissionData.calculatedScore}%. Sin datos personales.`,
      time: 'Hace un instante',
      status: 'success'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleTriggerCheckIn = (alertId: string) => {
    const alert = burnoutAlerts.find(a => a.id === alertId);
    if (!alert) return;

    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      user: `${currentUser.name}`,
      role: currentUser.role,
      action: `Inició protocolo de intervención preventiva: Check-in 1:1 agendado para ${alert.department}.`,
      time: 'Hace un instante',
      status: 'info'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  if (!sessionUser) {
    return (
      <LoginPage
        companies={companies}
        superAdmin={initialEmployees[0]}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B1C30] flex flex-col">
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
              onUpdateCompanyThreshold={handleUpdateCompanyThreshold}
              onUpdateCompanySecurity={handleUpdateCompanySecurity}
              onOpenPublicSurvey={(company) => {
                setCurrentCompany(company);
                setShowTakeSurveyModal(true);
              }}
              onViewResults={(company) => {
                setCurrentCompany(company);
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

      {/* Public Anonymous Survey Modal (No Login, No Token, No Name, Required Department) */}
      <SurveyTakeModal
        isOpen={showTakeSurveyModal}
        onClose={() => setShowTakeSurveyModal(false)}
        survey={activeSurvey}
        currentCompany={currentCompany}
        onCompleteAnonymousSurvey={handleCompleteAnonymousSurvey}
      />
    </div>
  );
}

export default App;
