import React, { useState } from 'react';
import { 
  Building2, 
  Plus, 
  Link as LinkIcon, 
  Copy, 
  Check, 
  Share2, 
  QrCode, 
  ExternalLink, 
  ShieldCheck, 
  Users, 
  BarChart3, 
  Sparkles,
  MessageSquare,
  Mail,
  Lock,
  Eye,
  SlidersHorizontal,
  X,
  Send,
  AlertCircle,
  Calendar,
  Clock,
  Ban,
  RotateCcw,
  UserPlus,
  KeyRound,
  CheckCircle2,
  Phone
} from 'lucide-react';
import { Company, CompanyUser, Survey } from '../types';

interface CompanyManagementProps {
  companies: Company[];
  currentCompany: Company;
  survey: Survey;
  onSelectCompany: (company: Company) => void;
  onCreateCompany: (newCompany: Partial<Company>) => void;
  onToggleCompanyPrivacy: (companyId: string, enabled: boolean) => void;
  onUpdateCompanyAccess: (companyId: string, status: 'active' | 'suspended' | 'expired', newDate?: string, daysToAdd?: number) => void;
  onAddCompanyUser: (companyId: string, newUser: Omit<CompanyUser, 'id' | 'createdDate'>) => void;
  onToggleCompanyUserStatus: (companyId: string, userId: string, newStatus: 'active' | 'suspended') => void;
  onResetUserPassword?: (userId: string) => void;
  onOpenPublicSurvey: (company: Company) => void;
  onViewResults: (company: Company) => void;
  onUpdateCompanyThreshold?: (companyId: string, threshold: number) => void;
  onUpdateCompanySecurity?: (companyId: string, settings: { tokenExpirationDays: number; minAnonymityThreshold: number; emailSender?: string; shaHashEnabled?: boolean }) => void;
}

export const CompanyManagement: React.FC<CompanyManagementProps> = ({
  companies,
  currentCompany,
  survey,
  onSelectCompany,
  onCreateCompany,
  onToggleCompanyPrivacy,
  onUpdateCompanyAccess,
  onAddCompanyUser,
  onToggleCompanyUserStatus,
  onResetUserPassword,
  onOpenPublicSurvey,
  onViewResults,
  onUpdateCompanyThreshold,
  onUpdateCompanySecurity,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [copiedLinkCompanyId, setCopiedLinkCompanyId] = useState<string | null>(null);
  const [copiedCredsUserId, setCopiedCredsUserId] = useState<string | null>(null);
  const [qrModalCompany, setQrModalCompany] = useState<Company | null>(null);
  const [timeControlCompany, setTimeControlCompany] = useState<Company | null>(null);
  const [usersModalCompany, setUsersModalCompany] = useState<Company | null>(null);
  // Siempre muestra la versión más reciente que llegó del servidor
  const usersModalLive = usersModalCompany
    ? companies.find(c => c.id === usersModalCompany.id) || usersModalCompany
    : null;
  const [searchQuery, setSearchQuery] = useState('');

  // Form State for new company
  const [formName, setFormName] = useState('');
  const [formIndustry, setFormIndustry] = useState('Logística & Distribución');
  const [formTotalEmployees, setFormTotalEmployees] = useState(650);
  const [formDepartments, setFormDepartments] = useState('Operaciones, Distribución, Logística, Atención al Cliente, Finanzas');
  const [formSedes, setFormSedes] = useState('Sede Central, Hub Norte');
  const [formTurnos, setFormTurnos] = useState('Turno Mañana, Turno Tarde, Turno Nocturno, Jornada Completa');
  const [formHideSmallDepts, setFormHideSmallDepts] = useState(true);
  const [formThreshold, setFormThreshold] = useState(5);
  const [formTokenExpiration, setFormTokenExpiration] = useState(14);
  const [formAccessDays, setFormAccessDays] = useState(90);
  const [formAdminUserName, setFormAdminUserName] = useState('');
  const [formAdminUserEmail, setFormAdminUserEmail] = useState('');

  // Form State for adding user to existing company
  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<'company_admin' | 'company_viewer'>('company_admin');
  const [newUserPhone, setNewUserPhone] = useState('');

  const handleCopyLink = (company: Company) => {
    navigator.clipboard.writeText(company.surveyLink);
    setCopiedLinkCompanyId(company.id);
    setTimeout(() => setCopiedLinkCompanyId(null), 2200);
  };

  const handleCopyUserCredentials = (user: CompanyUser, company: Company) => {
    const text = `Credenciales de Acceso a Aura HR (${company.name}):\nURL: ${window.location.origin}\nUsuario: ${user.email}\nContraseña Temporal: ${user.tempPassword || '(la que se entregó al crear el usuario)'}\nRol: ${user.role === 'company_admin' ? 'Administrador de Empresa' : 'Visualizador'}`;
    navigator.clipboard.writeText(text);
    setCopiedCredsUserId(user.id);
    setTimeout(() => setCopiedCredsUserId(null), 2500);
  };

  const handleShareWhatsApp = (company: Company) => {
    const text = encodeURIComponent(
      `Estimado equipo de ${company.name}:\n\nTe invitamos a participar en nuestra Evaluación Anónima de Clima Laboral 2026. Tu opinión es 100% confidencial (no solicitamos nombre ni correo).\n\nIngresa aquí para responder en 3 minutos:\n${company.surveyLink}\n\n¡Gracias por ayudarnos a construir un mejor lugar de trabajo!`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const slug = formName.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
    const deptsArray = formDepartments.split(',').map(d => d.trim()).filter(Boolean);
    const sedesArray = formSedes.split(',').map(s => s.trim()).filter(Boolean);
    const turnosArray = formTurnos.split(',').map(t => t.trim()).filter(Boolean);

    // Calculate expiration date
    const expDate = new Date();
    expDate.setDate(expDate.getDate() + Number(formAccessDays));
    const expDateStr = expDate.toISOString().split('T')[0];

    const initialCompanyUsers: CompanyUser[] = [];
    if (formAdminUserName.trim() && formAdminUserEmail.trim()) {
      initialCompanyUsers.push({
        id: `usr-${Date.now()}`,
        name: formAdminUserName.trim(),
        email: formAdminUserEmail.trim(),
        role: 'company_admin',
        status: 'active',
        createdDate: 'Hoy',
        lastLogin: 'Pendiente de primer ingreso'
      });
    }

    onCreateCompany({
      name: formName.trim(),
      slug,
      industry: formIndustry,
      totalEmployees: Number(formTotalEmployees) || 100,
      totalResponses: 0,
      plan: 'Plan Corporativo Pro',
      surveyLink: '',
      hideSmallDeptsThreshold: formHideSmallDepts,
      minAnonymityThreshold: Number(formThreshold) || 5,
      tokenExpirationDays: Number(formTokenExpiration) || 14,
      departments: deptsArray.length > 0 ? deptsArray : ['Operaciones', 'Ventas', 'Administración'],
      sedes: sedesArray.length > 0 ? sedesArray : ['Sede Principal'],
      modalidades: ['Presencial', 'Híbrido', 'Remoto'],
      turnos: turnosArray.length > 0 ? turnosArray : ['Jornada Completa'],
      climateIndex: 82,
      enpsScore: 45,
      participationRate: 0,
      accessStatus: 'active',
      accessExpiresAt: expDateStr,
      daysRemaining: Number(formAccessDays),
      companyUsers: initialCompanyUsers,
      departmentStats: deptsArray.map(d => ({
        name: d,
        count: 0,
        score: 80,
        enps: 45,
        participation: 0,
        status: 'Favorable'
      }))
    });

    setShowCreateModal(false);
    setFormName('');
    setFormAdminUserName('');
    setFormAdminUserEmail('');
  };

  const handleAddUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usersModalCompany || !newUserName.trim() || !newUserEmail.trim()) return;

    onAddCompanyUser(usersModalCompany.id, {
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      role: newUserRole,
      status: 'active',
      phone: newUserPhone.trim(),
      lastLogin: 'Pendiente de primer acceso'
    });

    setNewUserName('');
    setNewUserEmail('');
    setNewUserPhone('');
    setShowAddUserForm(false);
  };

  const filteredCompanies = companies.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.industry.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#D9531E]" />
            <span className="text-xs font-bold text-[#D9531E] uppercase tracking-wider">
              Control de Empresas, Enlaces y Vigencia de Acceso
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#091426] tracking-tight">
            Gestión de Empresas & Cuentas Clientes
          </h1>
          <p className="text-xs sm:text-sm text-[#45474C] max-w-3xl mt-1">
            Tú como Administrador Maestro controlas las empresas contratantes, creas usuarios de acceso para sus gerentes, defines el tiempo de vigencia de sus servicios y gestionas sus enlaces públicos para colaboradores.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 rounded-xl bg-[#D9531E] hover:bg-[#C24412] text-white text-xs font-bold shadow-md transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Crear Empresa & Usuario</span>
          </button>
        </div>
      </div>

      {/* Info Callout Banner */}
      <div className="p-4 rounded-2xl bg-[#EFF4FF] border border-[#DCE9FF] flex items-start gap-3.5 shadow-xs">
        <ShieldCheck className="w-5 h-5 text-[#091426] shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <span className="font-bold text-[#091426] block">
            Doble Nivel de Acceso: Administrador Maestro vs. Usuario de Empresa:
          </span>
          <p className="text-[#45474C] leading-relaxed">
            1. <strong>Tú (SuperAdmin)</strong>: Administras todas las empresas, ajustas tiempos de expiración, quitas/reactivas accesos y configuras preguntas y ponderaciones.<br />
            2. <strong>Usuarios de Empresa</strong>: Representantes de la empresa (ej. Gerente de RRHH de UPS) que acceden exclusivamente a ver los resultados de su empresa y a compartir el link público de encuesta con sus trabajadores sin necesidad de que ellos tengan cuenta individual.
          </p>
        </div>
      </div>

      {/* Search and summary */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative max-w-sm w-full">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar empresa por nombre o industria..."
            className="w-full pl-3.5 pr-4 py-2 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#091426] focus:outline-none focus:border-[#D9531E]"
          />
        </div>

        <div className="text-xs text-[#75777D] font-medium">
          {filteredCompanies.length} empresas registradas
        </div>
      </div>

      {/* Companies Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCompanies.map((comp) => {
          const isCurrent = comp.id === currentCompany.id;
          const isSuspended = comp.accessStatus === 'suspended';
          const isExpired = comp.accessStatus === 'expired' || comp.daysRemaining <= 0;
          const usersCount = comp.companyUsers?.length || 0;

          return (
            <div
              key={comp.id}
              className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between transition-all ${
                isSuspended
                  ? 'border-red-300 bg-red-50/20'
                  : isCurrent 
                  ? 'border-[#091426] ring-2 ring-[#091426]/10' 
                  : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
              }`}
            >
              <div>
                {/* Header of Card */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                      isSuspended 
                        ? 'bg-red-100 text-red-700' 
                        : 'bg-[#FFF3EB] text-[#D9531E]'
                    }`}>
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-[#091426] leading-tight flex items-center gap-1.5">
                        {comp.name}
                        {isCurrent && (
                          <span className="text-[9px] bg-[#091426] text-white px-1.5 py-0.2 rounded font-bold">
                            Activa
                          </span>
                        )}
                      </h3>
                      <span className="text-[11px] text-[#75777D]">{comp.industry}</span>
                    </div>
                  </div>

                  {/* Status & Expiration Pill */}
                  {isSuspended ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-extrabold flex items-center gap-1">
                      <Ban className="w-3 h-3" />
                      Acceso Revocado
                    </span>
                  ) : isExpired ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Vencido
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-[#10B981]" />
                      {comp.daysRemaining} días restantes
                    </span>
                  )}
                </div>

                {/* Service Contract Expiration Bar */}
                <div className="mt-3 p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#75777D]" />
                    <span className="text-[11px] text-[#45474C]">
                      Vigencia: <strong className="text-[#091426]">{comp.accessExpiresAt}</strong>
                    </span>
                  </div>

                  <button
                    onClick={() => setTimeControlCompany(comp)}
                    className="text-[11px] font-bold text-[#D9531E] hover:underline flex items-center gap-1"
                    title="Modificar tiempo o suspender acceso"
                  >
                    <Clock className="w-3 h-3" />
                    <span>Control Tiempo</span>
                  </button>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-3 gap-2 my-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-center">
                  <div>
                    <span className="text-[10px] text-[#75777D] block">Plantilla</span>
                    <span className="font-extrabold text-xs text-[#091426]">{comp.totalEmployees}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#75777D] block">Respuestas</span>
                    <span className="font-extrabold text-xs text-[#091426]">{comp.totalResponses}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#75777D] block">Clima Global</span>
                    <span className="font-extrabold text-xs text-[#10B981]">{comp.climateIndex}%</span>
                  </div>
                </div>

                {/* Company Users Section */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-[11px] text-[#75777D]">
                    <span className="font-bold text-[#091426] flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#D9531E]" />
                      Usuarios con acceso al panel ({usersCount}):
                    </span>
                    <button
                      onClick={() => setUsersModalCompany(comp)}
                      className="text-[11px] text-[#091426] hover:text-[#D9531E] font-bold flex items-center gap-0.5"
                    >
                      <Plus className="w-3 h-3" />
                      Gestionar
                    </button>
                  </div>

                  <div className="space-y-1">
                    {comp.companyUsers && comp.companyUsers.length > 0 ? (
                      comp.companyUsers.slice(0, 2).map(u => (
                        <div key={u.id} className="flex items-center justify-between p-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[11px]">
                          <div className="truncate pr-1">
                            <span className="font-bold text-[#091426] block truncate">{u.name}</span>
                            <span className="text-[#75777D] text-[10px]">{u.email}</span>
                          </div>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                            u.status === 'active' ? 'bg-[#ECFDF5] text-[#065F46]' : 'bg-red-100 text-red-700'
                          }`}>
                            {u.role === 'company_admin' ? 'Admin Empresa' : 'Lector'}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="p-2 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[11px] text-[#92400E]">
                        Sin usuarios creados para este cliente.
                      </div>
                    )}
                  </div>
                </div>

                {/* Shareable Link Box */}
                <div className="mt-3 p-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-bold text-[#75777D] uppercase tracking-wide">
                    <span className="flex items-center gap-1">
                      <LinkIcon className="w-3 h-3 text-[#D9531E]" />
                      Enlace para Colaboradores
                    </span>
                    <span className="text-[#065F46] font-bold">100% Anónimo</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      readOnly
                      value={comp.surveyLink}
                      className="w-full bg-white px-2 py-1 rounded text-[11px] font-mono text-[#091426] border border-[#CBD5E1] truncate focus:outline-none"
                    />
                    <button
                      onClick={() => handleCopyLink(comp)}
                      className={`p-1.5 rounded-lg border text-xs font-semibold transition-all flex items-center gap-1 shrink-0 ${
                        copiedLinkCompanyId === comp.id
                          ? 'bg-[#10B981] text-white border-[#10B981]'
                          : 'bg-white text-[#091426] border-[#CBD5E1] hover:bg-[#EFF4FF]'
                      }`}
                      title="Copiar enlace"
                    >
                      {copiedLinkCompanyId === comp.id ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-[#F1F5F9] mt-3 space-y-2">
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => handleShareWhatsApp(comp)}
                    disabled={isSuspended}
                    className="px-2 py-1.5 rounded-lg bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#075E54] border border-[#25D366]/30 text-[10px] font-bold flex items-center justify-center gap-1 transition-all disabled:opacity-40"
                    title="Compartir por WhatsApp"
                  >
                    <MessageSquare className="w-3 h-3 text-[#25D366]" />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    onClick={() => setQrModalCompany(comp)}
                    disabled={isSuspended}
                    className="px-2 py-1.5 rounded-lg bg-[#EFF4FF] hover:bg-[#DCE9FF] text-[#091426] border border-[#DCE9FF] text-[10px] font-bold flex items-center justify-center gap-1 transition-all disabled:opacity-40"
                    title="Ver Código QR para imprimir o proyectar"
                  >
                    <QrCode className="w-3 h-3 text-[#091426]" />
                    <span>QR</span>
                  </button>

                  <button
                    onClick={() => onOpenPublicSurvey(comp)}
                    disabled={isSuspended}
                    className="px-2 py-1.5 rounded-lg bg-[#FFF3EB] hover:bg-[#FFE8DC] text-[#D9531E] border border-[#FFDBCF] text-[10px] font-bold flex items-center justify-center gap-1 transition-all disabled:opacity-40"
                    title="Probar formulario público de esta empresa"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Probar</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => {
                      onSelectCompany(comp);
                      onViewResults(comp);
                    }}
                    className={`w-full py-2 rounded-xl text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs ${
                      isSuspended ? 'bg-red-700 hover:bg-red-800' : 'bg-[#091426] hover:bg-[#1E293B]'
                    }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>Ver Panel de {comp.name.split(' ')[0]}</span>
                  </button>

                  {/* Privacy Toggle directly on card */}
                  <button
                    onClick={() => onToggleCompanyPrivacy(comp.id, !comp.hideSmallDeptsThreshold)}
                    className={`p-2 rounded-xl border text-xs transition-all ${
                      comp.hideSmallDeptsThreshold
                        ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                        : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                    }`}
                    title={
                      comp.hideSmallDeptsThreshold
                        ? 'Regla < 5 activa: áreas con < 5 respuestas se consolidan en el área mayoritaria'
                        : 'Regla < 5 inactiva: todas las áreas son visibles'
                    }
                  >
                    <Lock className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL: TIME CONTROL & SUSPEND / REACTIVATE ACCESS */}
      {timeControlCompany && (
        <div className="fixed inset-0 z-50 bg-[#091426]/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E2E8F0] space-y-5 animate-scaleUp">
            <div className="flex items-start justify-between border-b border-[#F1F5F9] pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EFF4FF] text-[#091426] flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-[#091426]">
                    Control de Tiempo & Acceso
                  </h3>
                  <p className="text-xs text-[#75777D]">{timeControlCompany.name}</p>
                </div>
              </div>
              <button onClick={() => setTimeControlCompany(null)} className="text-[#75777D] hover:text-[#091426]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[#75777D]">Estado Actual:</span>
                  <span className={`px-2 py-0.5 rounded-full font-bold ${
                    timeControlCompany.accessStatus === 'active'
                      ? 'bg-[#ECFDF5] text-[#065F46]'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {timeControlCompany.accessStatus === 'active' ? 'Acceso Autorizado' : 'Acceso Revocado / Suspendido'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#75777D]">Fecha de Expiración:</span>
                  <strong className="text-[#091426]">{timeControlCompany.accessExpiresAt}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#75777D]">Días Restantes:</span>
                  <strong className="text-[#091426]">{timeControlCompany.daysRemaining} días</strong>
                </div>
              </div>

              {/* Extension Actions */}
              <div className="space-y-2">
                <label className="block font-bold text-[#091426]">
                  Extender Periodo de Acceso:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => {
                      onUpdateCompanyAccess(timeControlCompany.id, 'active', undefined, 30);
                      setTimeControlCompany(null);
                    }}
                    className="py-2 px-3 rounded-xl bg-[#EFF4FF] hover:bg-[#DCE9FF] text-[#091426] font-bold border border-[#DCE9FF] text-center"
                  >
                    +30 Días
                  </button>
                  <button
                    onClick={() => {
                      onUpdateCompanyAccess(timeControlCompany.id, 'active', undefined, 90);
                      setTimeControlCompany(null);
                    }}
                    className="py-2 px-3 rounded-xl bg-[#EFF4FF] hover:bg-[#DCE9FF] text-[#091426] font-bold border border-[#DCE9FF] text-center"
                  >
                    +90 Días
                  </button>
                  <button
                    onClick={() => {
                      onUpdateCompanyAccess(timeControlCompany.id, 'active', undefined, 365);
                      setTimeControlCompany(null);
                    }}
                    className="py-2 px-3 rounded-xl bg-[#EFF4FF] hover:bg-[#DCE9FF] text-[#091426] font-bold border border-[#DCE9FF] text-center"
                  >
                    +1 Año
                  </button>
                </div>
              </div>

              {/* Per-Company Minimum Anonymity Threshold */}
              <div className="pt-3 border-t border-[#F1F5F9] space-y-1.5">
                <label className="block font-bold text-[#091426]">
                  Umbral de Desglose por Cohorte (k-Anonimato):
                </label>
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#EFF4FF] border border-[#DCE9FF]">
                  <div>
                    <span className="font-bold text-[#091426] text-xs block">
                      Mínimo de respuestas requeridas:
                    </span>
                    <span className="text-[11px] text-[#45474C]">
                      Para mostrar departamentos individuales
                    </span>
                  </div>
                  <select
                    value={timeControlCompany.minAnonymityThreshold || 5}
                    onChange={(e) => {
                      const newThresh = Number(e.target.value);
                      if (onUpdateCompanyThreshold) {
                        onUpdateCompanyThreshold(timeControlCompany.id, newThresh);
                      }
                      setTimeControlCompany({ ...timeControlCompany, minAnonymityThreshold: newThresh });
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-xs font-bold text-[#D9531E] focus:outline-none"
                  >
                    <option value={3}>Mín. 3 respuestas</option>
                    <option value={5}>Mín. 5 respuestas (Estándar)</option>
                    <option value={7}>Mín. 7 respuestas</option>
                    <option value={10}>Mín. 10 respuestas</option>
                  </select>
                </div>
              </div>

              {/* Per-Company Token Expiration */}
              <div className="pt-3 border-t border-[#F1F5F9] space-y-1.5">
                <label className="block font-bold text-[#091426]">
                  Caducidad del Token Único de Encuesta:
                </label>
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1]">
                  <div>
                    <span className="font-bold text-[#091426] text-xs block">
                      Vigencia del enlace de colaborador:
                    </span>
                    <span className="text-[11px] text-[#45474C]">
                      Días antes de que el token expire
                    </span>
                  </div>
                  <select
                    value={timeControlCompany.tokenExpirationDays || 14}
                    onChange={(e) => {
                      const days = Number(e.target.value);
                      if (onUpdateCompanySecurity) {
                        onUpdateCompanySecurity(timeControlCompany.id, {
                          tokenExpirationDays: days,
                          minAnonymityThreshold: timeControlCompany.minAnonymityThreshold || 5,
                        });
                      }
                      setTimeControlCompany({ ...timeControlCompany, tokenExpirationDays: days });
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-xs font-bold text-[#091426] focus:outline-none"
                  >
                    <option value={7}>7 días</option>
                    <option value={14}>14 días (Estándar)</option>
                    <option value={21}>21 días</option>
                    <option value={30}>30 días</option>
                  </select>
                </div>
              </div>

              {/* Revoke / Suspend Toggle */}
              <div className="pt-3 border-t border-[#F1F5F9] space-y-2">
                <label className="block font-bold text-[#091426]">
                  Acceso Inmediato al Servicio:
                </label>

                {timeControlCompany.accessStatus === 'active' ? (
                  <button
                    onClick={() => {
                      onUpdateCompanyAccess(timeControlCompany.id, 'suspended');
                      setTimeControlCompany(null);
                    }}
                    className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold flex items-center justify-center gap-2 shadow-xs transition-colors"
                  >
                    <Ban className="w-4 h-4" />
                    <span>Suspender / Quitar Acceso a la Empresa</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      onUpdateCompanyAccess(timeControlCompany.id, 'active', undefined, 30);
                      setTimeControlCompany(null);
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white font-bold flex items-center justify-center gap-2 shadow-xs transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reactivar Acceso (+30 Días)</span>
                  </button>
                )}

                <p className="text-[11px] text-[#75777D] text-center">
                  Al suspender el acceso, los usuarios de esta empresa no podrán ver el panel ni recibir nuevas respuestas en el enlace.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: MANAGE COMPANY USERS */}
      {usersModalLive && (
        <div className="fixed inset-0 z-50 bg-[#091426]/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#E2E8F0] space-y-5 animate-scaleUp max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-[#F1F5F9] pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFF3EB] text-[#D9531E] flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-[#091426]">
                    Usuarios de Empresa para {usersModalLive.name}
                  </h3>
                  <p className="text-xs text-[#75777D]">
                    Representantes con permisos para ver resultados y compartir formularios
                  </p>
                </div>
              </div>
              <button onClick={() => setUsersModalCompany(null)} className="text-[#75777D] hover:text-[#091426]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* List of existing company users */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#091426]">Usuarios Asignados:</span>
                <button
                  onClick={() => setShowAddUserForm(!showAddUserForm)}
                  className="px-3 py-1 rounded-lg bg-[#091426] hover:bg-[#1E293B] text-white text-[11px] font-bold flex items-center gap-1 transition-all"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{showAddUserForm ? 'Cancelar' : 'Nuevo Usuario'}</span>
                </button>
              </div>

              {/* Add User Form */}
              {showAddUserForm && (
                <form onSubmit={handleAddUserSubmit} className="p-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-3 text-xs animate-fadeIn">
                  <h4 className="font-bold text-[#091426]">Crear Usuario para {usersModalLive.name}</h4>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-[#091426] mb-1">Nombre Completo *</label>
                      <input
                        type="text"
                        required
                        value={newUserName}
                        onChange={(e) => setNewUserName(e.target.value)}
                        placeholder="Ej. Carlos Valdés"
                        className="w-full px-2.5 py-1.5 bg-white border border-[#CBD5E1] rounded-lg focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#091426] mb-1">Correo Electrónico *</label>
                      <input
                        type="email"
                        required
                        value={newUserEmail}
                        onChange={(e) => setNewUserEmail(e.target.value)}
                        placeholder="carlos@ups.com"
                        className="w-full px-2.5 py-1.5 bg-white border border-[#CBD5E1] rounded-lg focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-[#091426] mb-1">Rol en la Empresa</label>
                      <select
                        value={newUserRole}
                        onChange={(e) => setNewUserRole(e.target.value as any)}
                        className="w-full px-2.5 py-1.5 bg-white border border-[#CBD5E1] rounded-lg focus:outline-none font-medium"
                      >
                        <option value="company_admin">Administrador de Empresa (Ver & Compartir)</option>
                        <option value="company_viewer">Visualizador de Empresa (Solo Lectura)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#091426] mb-1">Teléfono / WhatsApp</label>
                      <input
                        type="text"
                        value={newUserPhone}
                        onChange={(e) => setNewUserPhone(e.target.value)}
                        placeholder="+52 55 1234 5678"
                        className="w-full px-2.5 py-1.5 bg-white border border-[#CBD5E1] rounded-lg focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddUserForm(false)}
                      className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-[#75777D]"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-lg bg-[#D9531E] hover:bg-[#C24412] text-white font-bold"
                    >
                      Guardar y Generar Clave
                    </button>
                  </div>
                </form>
              )}

              {/* Users Cards */}
              <div className="space-y-2">
                {usersModalLive.companyUsers && usersModalLive.companyUsers.length > 0 ? (
                  usersModalLive.companyUsers.map(u => (
                    <div key={u.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2 text-xs">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="font-extrabold text-sm text-[#091426] block">{u.name}</span>
                          <span className="text-[#45474C] font-mono text-[11px]">{u.email}</span>
                          {u.phone && <span className="text-[10px] text-[#75777D] block">{u.phone}</span>}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            u.status === 'active' ? 'bg-[#ECFDF5] text-[#065F46]' : 'bg-red-100 text-red-700'
                          }`}>
                            {u.status === 'active' ? 'Activo' : 'Suspendido'}
                          </span>
                        </div>
                      </div>

                      <div className="p-2 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <KeyRound className="w-3.5 h-3.5 text-[#D9531E]" />
                          <span className="text-[11px] text-[#75777D]">Clave temporal:</span>
                          <span className="font-mono font-bold text-[#091426]">{u.tempPassword || 'ya entregada'}</span>
                        </div>

                        <button
                          onClick={() => handleCopyUserCredentials(u, usersModalLive)}
                          className="px-2 py-1 rounded bg-[#EFF4FF] hover:bg-[#DCE9FF] text-[#091426] font-bold text-[10px] flex items-center gap-1"
                        >
                          {copiedCredsUserId === u.id ? <Check className="w-3 h-3 text-[#10B981]" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedCredsUserId === u.id ? '¡Copiado!' : 'Copiar Credenciales'}</span>
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-[#75777D] pt-1">
                        <span>Último acceso: {u.lastLogin || 'Nunca'}</span>
                        {onResetUserPassword && (
                          <button
                            onClick={() => onResetUserPassword(u.id)}
                            className="font-bold hover:underline text-[#091426]"
                          >
                            Nueva clave
                          </button>
                        )}
                        <button
                          onClick={() => onToggleCompanyUserStatus(
                            usersModalLive.id, 
                            u.id, 
                            u.status === 'active' ? 'suspended' : 'active'
                          )}
                          className={`font-bold hover:underline ${
                            u.status === 'active' ? 'text-red-600' : 'text-[#10B981]'
                          }`}
                        >
                          {u.status === 'active' ? 'Suspender usuario' : 'Reactivar usuario'}
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-center text-xs text-[#75777D]">
                    No hay usuarios registrados para esta empresa todavía. Haz clic en "Nuevo Usuario" para crear uno.
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-[#F1F5F9]">
              <button
                onClick={() => setUsersModalCompany(null)}
                className="px-4 py-2 rounded-xl bg-[#091426] text-white font-bold text-xs"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CREATE COMPANY & CUSTOM FORM */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-[#091426]/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-[#E2E8F0] space-y-5 my-6 animate-scaleUp">
            <div className="flex items-start justify-between pb-3 border-b border-[#F1F5F9]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFF3EB] text-[#D9531E] flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-[#091426]">
                    Registrar Nueva Empresa & Acceso
                  </h3>
                  <p className="text-xs text-[#75777D]">
                    Genera el perfil del cliente, su usuario administrativo y el enlace anónimo.
                  </p>
                </div>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="text-[#75777D] hover:text-[#091426]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="block font-bold text-[#091426]">
                  Nombre de la Empresa Cliente <span className="text-[#D9531E]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ej. UPS Logistics México, DHL Express, Mercadolibre..."
                  className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-xl font-semibold text-[#091426] focus:outline-none focus:border-[#D9531E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-bold text-[#091426]">Sector / Industria</label>
                  <input
                    type="text"
                    value={formIndustry}
                    onChange={(e) => setFormIndustry(e.target.value)}
                    placeholder="Ej. Logística, Retail, Finanzas..."
                    className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-xl font-semibold text-[#091426] focus:outline-none focus:border-[#D9531E]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-bold text-[#091426]">Vigencia Inicial del Acceso</label>
                  <select
                    value={formAccessDays}
                    onChange={(e) => setFormAccessDays(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-xl font-semibold text-[#091426] focus:outline-none"
                  >
                    <option value={30}>30 Días (1 Mes)</option>
                    <option value={90}>90 Días (Trimestral)</option>
                    <option value={180}>180 Días (Semestral)</option>
                    <option value={365}>365 Días (1 Año Completo)</option>
                  </select>
                </div>
              </div>

              {/* Primer Usuario de Empresa */}
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2">
                <span className="font-bold text-[#091426] block">
                  Usuario Representante de la Empresa (Para ver panel de resultados)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-[#45474C] mb-0.5">Nombre del Gerente</label>
                    <input
                      type="text"
                      value={formAdminUserName}
                      onChange={(e) => setFormAdminUserName(e.target.value)}
                      placeholder="Ej. Carlos Valdés"
                      className="w-full px-2.5 py-1.5 bg-white border border-[#CBD5E1] rounded-lg focus:outline-none font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#45474C] mb-0.5">Correo Corporativo</label>
                    <input
                      type="email"
                      value={formAdminUserEmail}
                      onChange={(e) => setFormAdminUserEmail(e.target.value)}
                      placeholder="carlos@ups.com"
                      className="w-full px-2.5 py-1.5 bg-white border border-[#CBD5E1] rounded-lg focus:outline-none font-medium"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-[#091426]">
                  Áreas / Departamentos de la Empresa (Separados por coma) <span className="text-[#D9531E]">*</span>
                </label>
                <textarea
                  rows={2}
                  value={formDepartments}
                  onChange={(e) => setFormDepartments(e.target.value)}
                  placeholder="Ej. Operaciones & Almacén, Distribución, Logística, Atención al Cliente, Finanzas"
                  className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-xl font-semibold text-[#091426] focus:outline-none focus:border-[#D9531E]"
                />
              </div>

              {/* ADMIN PRIVACY THRESHOLD TOGGLE & PER-COMPANY THRESHOLD */}
              <div className="p-3.5 rounded-xl bg-[#EFF4FF] border border-[#DCE9FF] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5 pr-2">
                    <span className="font-bold text-[#091426] block">
                      Regla de Protección de Anonimato
                    </span>
                    <p className="text-[11px] text-[#45474C]">
                      Consolidar departamentos reducidos en el área mayoritaria para proteger la identidad de los colaboradores.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formHideSmallDepts}
                    onChange={(e) => setFormHideSmallDepts(e.target.checked)}
                    className="w-5 h-5 accent-[#091426] cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#DCE9FF]">
                  <span className="text-[11px] font-bold text-[#091426]">
                    Umbral Mínimo de Desglose para esta Empresa:
                  </span>
                  <select
                    value={formThreshold}
                    onChange={(e) => setFormThreshold(Number(e.target.value))}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-xs font-bold text-[#D9531E] focus:outline-none"
                  >
                    <option value={3}>Mínimo 3 personas</option>
                    <option value={5}>Mínimo 5 personas (Estándar)</option>
                    <option value={7}>Mínimo 7 personas</option>
                    <option value={10}>Mínimo 10 personas</option>
                  </select>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#DCE9FF]">
                  <span className="text-[11px] font-bold text-[#091426]">
                    Caducidad del Token Único de Encuesta:
                  </span>
                  <select
                    value={formTokenExpiration}
                    onChange={(e) => setFormTokenExpiration(Number(e.target.value))}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-xs font-bold text-[#091426] focus:outline-none"
                  >
                    <option value={7}>7 días de validez</option>
                    <option value={14}>14 días (Estándar)</option>
                    <option value={21}>21 días</option>
                    <option value={30}>30 días</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#F1F5F9]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-[#45474C] font-bold hover:bg-[#F8FAFC]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#D9531E] hover:bg-[#C24412] text-white font-bold shadow-md"
                >
                  Crear Empresa & Generar Enlace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: QR CODE DISPLAY */}
      {qrModalCompany && (
        <div className="fixed inset-0 z-50 bg-[#091426]/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center shadow-2xl border border-[#E2E8F0] space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-2">
              <span className="text-xs font-bold text-[#091426]">Código QR para Carteleras & WhatsApp</span>
              <button onClick={() => setQrModalCompany(null)} className="text-[#75777D] hover:text-[#091426]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <h4 className="font-extrabold text-base text-[#091426]">{qrModalCompany.name}</h4>
              <p className="text-xs text-[#75777D]">Escanea con la cámara del celular para responder la encuesta anónima.</p>
            </div>

            <div className="p-4 bg-white border-2 border-dashed border-[#CBD5E1] rounded-2xl inline-block shadow-xs">
              <div className="w-48 h-48 bg-[#F8FAFC] rounded-xl flex flex-col items-center justify-center p-3 border border-[#E2E8F0]">
                <div className="grid grid-cols-6 gap-1.5 w-full h-full p-2 bg-white rounded-lg border">
                  {[...Array(36)].map((_, i) => (
                    <div 
                      key={i} 
                      className={`rounded-xs ${
                        (i % 2 === 0 || i % 7 === 0 || i === 0 || i === 5 || i === 30) 
                          ? 'bg-[#091426]' 
                          : 'bg-transparent'
                      }`} 
                    />
                  ))}
                </div>
              </div>
            </div>

            <p className="text-[11px] text-[#45474C] font-mono break-all bg-[#F8FAFC] p-2 rounded-lg border border-[#E2E8F0]">
              {qrModalCompany.surveyLink}
            </p>

            <button
              onClick={() => {
                alert('Descarga de código QR en alta resolución lista para imprimir.');
                setQrModalCompany(null);
              }}
              className="w-full py-2.5 rounded-xl bg-[#091426] hover:bg-[#1E293B] text-white text-xs font-bold shadow-md"
            >
              Descargar Imagen para Imprimir
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
