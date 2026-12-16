import React, { useState } from 'react';
import { 
  Download, 
  UserPlus, 
  Badge, 
  Touchpad, 
  FileCheck, 
  Award, 
  Search, 
  FilterX, 
  Eye, 
  ShieldAlert, 
  MoreVertical, 
  KeyRound, 
  Mail, 
  CheckCircle2, 
  Copy, 
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Send,
  X
} from 'lucide-react';
import { Employee, Company, UserRole, UserStatus } from '../types';

interface UserManagementProps {
  currentCompany: Company;
  employees: Employee[];
  onAddEmployee: (emp: Partial<Employee>) => void;
  onUpdateEmployee: (emp: Employee) => void;
  onSelectEmployeeForSurvey: (emp: Employee) => void;
  onSendInviteEmail: (emp: Employee) => void;
}

export const UserManagement: React.FC<UserManagementProps> = ({
  currentCompany,
  employees,
  onAddEmployee,
  onUpdateEmployee,
  onSelectEmployeeForSurvey,
  onSendInviteEmail,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee>(employees[0] || null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // New employee form state
  const [newEmp, setNewEmp] = useState({
    name: '',
    email: '',
    department: currentCompany.departments[0] || 'Ingeniería & Producto',
    role: 'employee' as UserRole,
    roleTitle: '',
    manager: 'Carlos Mendoza',
  });

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = 
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.roleTitle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = !deptFilter || emp.department === deptFilter;
    const matchesRole = !roleFilter || emp.role === roleFilter;
    const matchesStatus = !statusFilter || emp.status === statusFilter;
    return matchesSearch && matchesDept && matchesRole && matchesStatus;
  });

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopyFeedback(`${label} copiado al portapapeles`);
    setTimeout(() => setCopyFeedback(null), 2500);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmp.name || !newEmp.email) return;

    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const token = `AURA-TK-${randomSuffix}`;
    const tempPass = `Aura-${new Date().getFullYear()}#${newEmp.name.split(' ')[0]}`;

    onAddEmployee({
      ...newEmp,
      companyId: currentCompany.id,
      status: 'invited',
      joinedDate: 'Hoy',
      lastActivity: 'Invitación generada',
      tempPassword: tempPass,
      uniqueSurveyToken: token,
      surveyCompleted: false,
      kudosCount: 0,
    });

    setShowInviteModal(false);
    setNewEmp({
      name: '',
      email: '',
      department: currentCompany.departments[0] || 'Ingeniería & Producto',
      role: 'employee',
      roleTitle: '',
      manager: 'Carlos Mendoza',
    });
  };

  const completedCount = employees.filter(e => e.surveyCompleted).length;
  const participationPercent = employees.length > 0 ? Math.round((completedCount / employees.length) * 100) : 0;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Toast Alert */}
      {copyFeedback && (
        <div className="fixed top-20 right-8 z-50 bg-[#091426] text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-semibold border border-white/10">
          <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          <span>{copyFeedback}</span>
        </div>
      )}

      {/* Header section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#D9531E]" />
            <span className="text-xs font-bold text-[#D9531E] uppercase tracking-wider">
              Módulo de Personas & Talento · {currentCompany.name}
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#091426] tracking-tight">
            Directorio y Gestión de Usuarios
          </h1>
          <p className="text-sm text-[#45474C] max-w-2xl mt-1">
            Administra colaboradores, emisión de contraseñas y tokens únicos de acceso a encuestas, roles de acceso y estado corporativo en tiempo real.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              const headers = "Nombre,Email,Departamento,Rol,Estado,TokenEncuesta,EncuestaCompletada\n";
              const rows = employees.map(e => `"${e.name}","${e.email}","${e.department}","${e.role}","${e.status}","${e.uniqueSurveyToken}",${e.surveyCompleted}`).join("\n");
              const blob = new Blob([headers + rows], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `Colaboradores_${currentCompany.name.replace(/\s+/g, '_')}.csv`;
              a.click();
              handleCopy('', 'CSV de colaboradores descargado');
            }}
            className="px-4 py-2.5 rounded-lg bg-white border border-[#CBD5E1] text-[#091426] text-xs font-bold shadow-xs hover:bg-[#F8FAFC] transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4 text-[#75777D]" />
            <span>Exportar CSV</span>
          </button>
          <button
            onClick={() => setShowInviteModal(true)}
            className="px-5 py-2.5 rounded-lg bg-[#D9531E] text-white text-xs font-bold shadow-md hover:bg-[#C24412] active:scale-95 transition-all flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            <span>Invitar Colaborador</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Empleados */}
        <div className="bg-white rounded-xl p-5 border border-[#E2E8F0] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#75777D] uppercase tracking-wider">
              Total Empleados
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#EFF4FF] flex items-center justify-center text-[#091426]">
              <Badge className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#091426]">{employees.length}</span>
            <span className="inline-flex items-center gap-1 text-[#065F46] bg-[#ECFDF5] px-2 py-0.5 rounded-md text-[11px] font-bold">
              +12 mes
            </span>
          </div>
          <div className="w-full bg-[#EFF4FF] h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-[#091426] h-full rounded-full" style={{ width: '85%' }} />
          </div>
        </div>

        {/* Tasa de Adopción */}
        <div className="bg-white rounded-xl p-5 border border-[#E2E8F0] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#75777D] uppercase tracking-wider">
              Tasa de Adopción Activa
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#EFF4FF] flex items-center justify-center text-[#091426]">
              <Touchpad className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#091426]">94.2%</span>
            <span className="inline-flex items-center gap-1 text-[#065F46] bg-[#ECFDF5] px-2 py-0.5 rounded-md text-[11px] font-bold">
              +3.4%
            </span>
          </div>
          <div className="w-full bg-[#EFF4FF] h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-[#D9531E] h-full rounded-full" style={{ width: '94%' }} />
          </div>
        </div>

        {/* Encuestas Respondidas */}
        <div className="bg-white rounded-xl p-5 border border-[#E2E8F0] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#75777D] uppercase tracking-wider">
              Encuestas Respondidas
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#EFF4FF] flex items-center justify-center text-[#091426]">
              <FileCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#091426]">{participationPercent}%</span>
            <span className="inline-flex items-center gap-1 text-[#45474C] bg-[#EFF4FF] px-2 py-0.5 rounded-md text-[11px] font-semibold">
              Meta: 85%
            </span>
          </div>
          <div className="w-full bg-[#EFF4FF] h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-[#1E293B] h-full rounded-full" style={{ width: `${participationPercent}%` }} />
          </div>
        </div>

        {/* Reconocimientos Otorgados */}
        <div className="bg-white rounded-xl p-5 border border-[#E2E8F0] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#75777D] uppercase tracking-wider">
              Reconocimientos Otorgados
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#FFDBCF] flex items-center justify-center text-[#D9531E]">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#091426]">3,410</span>
            <span className="inline-flex items-center gap-1 text-[#D9531E] text-[11px] font-bold">
              +240 sem
            </span>
          </div>
          <div className="w-full bg-[#EFF4FF] h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-[#FF6E38] h-full rounded-full" style={{ width: '76%' }} />
          </div>
        </div>
      </div>

      {/* Filter and Table Grid Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Table Section (8 cols) */}
        <div className="xl:col-span-8 flex flex-col gap-4">
          {/* Filter Bar */}
          <div className="bg-white rounded-xl p-4 border border-[#E2E8F0] shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#75777D] w-4 h-4" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nombre, correo o cargo..."
                className="w-full pl-9 pr-4 py-2 bg-[#F8FAFC] rounded-lg text-xs text-[#0B1C30] placeholder:text-[#75777D] border border-[#CBD5E1]/60 focus:bg-white focus:outline-none focus:border-[#D9531E] transition-all"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1]/60 rounded-lg text-xs text-[#0B1C30] focus:outline-none cursor-pointer"
              >
                <option value="">Departamento: Todos</option>
                {currentCompany.departments.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1]/60 rounded-lg text-xs text-[#0B1C30] focus:outline-none cursor-pointer"
              >
                <option value="">Rol: Todos</option>
                <option value="superadmin">SuperAdmin</option>
                <option value="leader">Líder de Equipo</option>
                <option value="employee">Colaborador</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1]/60 rounded-lg text-xs text-[#0B1C30] focus:outline-none cursor-pointer"
              >
                <option value="">Estado: Todos</option>
                <option value="active">Activo</option>
                <option value="invited">Invitación Pendiente</option>
                <option value="inactive">Inactivo</option>
              </select>

              {(searchQuery || deptFilter || roleFilter || statusFilter) && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setDeptFilter('');
                    setRoleFilter('');
                    setStatusFilter('');
                  }}
                  className="p-2 rounded-lg bg-[#EFF4FF] text-[#091426] hover:bg-[#DCE9FF] transition-colors"
                  title="Restablecer filtros"
                >
                  <FilterX className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Table Card */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-[#EFF4FF] text-[11px] text-[#75777D] uppercase tracking-wider font-bold">
                    <th className="py-3.5 px-4">Colaborador</th>
                    <th className="py-3.5 px-3">Departamento</th>
                    <th className="py-3.5 px-3">Rol</th>
                    <th className="py-3.5 px-3">Última Actividad</th>
                    <th className="py-3.5 px-3">Encuesta Clima</th>
                    <th className="py-3.5 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] text-xs text-[#0B1C30]">
                  {filteredEmployees.map((emp) => {
                    const isSelected = selectedEmployee?.id === emp.id;
                    return (
                      <tr
                        key={emp.id}
                        onClick={() => setSelectedEmployee(emp)}
                        className={`hover:bg-[#EFF4FF]/50 transition-colors cursor-pointer ${
                          isSelected ? 'bg-[#EFF4FF]/70' : ''
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            {emp.avatar ? (
                              <img
                                src={emp.avatar}
                                alt={emp.name}
                                className="w-10 h-10 rounded-full object-cover shadow-xs ring-1 ring-slate-200"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-[#E5EEFF] flex items-center justify-center font-bold text-xs text-[#091426]">
                                {emp.name.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div className="flex flex-col min-w-0">
                              <span className="font-bold text-[#091426] truncate leading-tight">
                                {emp.name}
                              </span>
                              <span className="text-[11px] text-[#45474C] truncate">
                                {emp.email}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-3">
                          <span className="px-2.5 py-1 rounded-md bg-[#EFF4FF] text-[11px] font-semibold text-[#091426]">
                            {emp.department}
                          </span>
                        </td>

                        <td className="py-3.5 px-3">
                          {emp.role === 'superadmin' && (
                            <span className="px-2 py-0.5 rounded-md bg-[#1E293B] text-white text-[10px] font-bold uppercase">
                              SuperAdmin
                            </span>
                          )}
                          {emp.role === 'leader' && (
                            <span className="px-2 py-0.5 rounded-md bg-[#FFDBCF] text-[#822700] text-[10px] font-bold uppercase">
                              Líder Equipo
                            </span>
                          )}
                          {emp.role === 'employee' && (
                            <span className="px-2 py-0.5 rounded-md bg-[#EFF4FF] text-[#334155] text-[10px] font-bold uppercase">
                              Colaborador
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-3 text-[#45474C]">
                          {emp.lastActivity}
                        </td>

                        <td className="py-3.5 px-3">
                          {emp.surveyCompleted ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] text-[11px] font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                              Completada
                            </span>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#FFF3EB] text-[#D9531E] text-[11px] font-semibold">
                                Pendiente
                              </span>
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedEmployee(emp);
                              }}
                              className="w-8 h-8 rounded-lg hover:bg-[#EFF4FF] flex items-center justify-center text-[#75777D] hover:text-[#091426] transition-colors"
                              title="Ver ficha lateral"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onSendInviteEmail(emp);
                              }}
                              className="w-8 h-8 rounded-lg hover:bg-[#FFF3EB] flex items-center justify-center text-[#D9531E] transition-colors"
                              title="Enviar correo de invitación con Token Único"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination bar */}
            <div className="p-4 bg-white border-t border-[#F1F5F9] flex items-center justify-between text-xs text-[#45474C]">
              <span>
                Mostrando <strong className="text-[#091426]">{filteredEmployees.length}</strong> colaboradores
              </span>
              <div className="flex items-center gap-1">
                <button disabled className="w-8 h-8 rounded-lg bg-[#EFF4FF] flex items-center justify-center disabled:opacity-40">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button className="w-8 h-8 rounded-lg bg-[#091426] text-white font-bold flex items-center justify-center">1</button>
                <button className="w-8 h-8 rounded-lg bg-[#EFF4FF] flex items-center justify-center hover:bg-[#E5EEFF]">2</button>
                <button className="w-8 h-8 rounded-lg bg-[#EFF4FF] flex items-center justify-center hover:bg-[#E5EEFF]">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Employee Detail Drawer (4 cols) */}
        {selectedEmployee && (
          <div className="xl:col-span-4 bg-white rounded-xl p-6 border border-[#E2E8F0] shadow-xs flex flex-col gap-6 sticky top-20">
            {/* Top header of drawer */}
            <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-[#75777D] uppercase tracking-wider">
                  Ficha de Colaborador
                </span>
                <h2 className="text-xl font-bold text-[#091426] mt-0.5">{selectedEmployee.name}</h2>
              </div>
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                selectedEmployee.status === 'active' ? 'bg-[#ECFDF5] text-[#065F46]' : 'bg-[#FFDBCF] text-[#822700]'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${selectedEmployee.status === 'active' ? 'bg-[#10B981]' : 'bg-[#D9531E]'}`} />
                {selectedEmployee.status === 'active' ? 'Activo' : 'Invitación Pendiente'}
              </span>
            </div>

            {/* Profile Avatar & Info Card */}
            <div className="flex items-center gap-4 bg-[#EFF4FF] p-4 rounded-xl">
              {selectedEmployee.avatar ? (
                <img
                  src={selectedEmployee.avatar}
                  alt={selectedEmployee.name}
                  className="w-14 h-14 rounded-full object-cover shadow-xs ring-2 ring-white shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-[#091426] text-white flex items-center justify-center font-bold text-lg shrink-0">
                  {selectedEmployee.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <p className="font-bold text-[#091426] truncate text-sm">{selectedEmployee.roleTitle}</p>
                <p className="text-xs text-[#45474C] truncate">{selectedEmployee.department}</p>
                <p className="text-xs text-[#D9531E] font-medium truncate mt-0.5">{selectedEmployee.email}</p>
              </div>
            </div>

            {/* Credentials / Security Access Box */}
            <div className="bg-[#FFF3EB] border border-[#FFDBCF] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#D9531E] flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4" />
                  Credenciales de Acceso Seguro
                </span>
                <span className="text-[10px] bg-[#D9531E] text-white px-2 py-0.5 rounded-full font-bold">
                  Anti-Duplicidad
                </span>
              </div>

              <div className="space-y-2 text-xs">
                {/* Unique Survey Token */}
                <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-[#FFDBCF]">
                  <div>
                    <span className="text-[10px] text-[#75777D] block">Token Criptográfico Único:</span>
                    <span className="font-mono font-bold text-[#091426]">{selectedEmployee.uniqueSurveyToken}</span>
                  </div>
                  <button
                    onClick={() => handleCopy(selectedEmployee.uniqueSurveyToken, 'Token de Encuesta')}
                    className="p-1.5 rounded hover:bg-[#F8FAFC] text-[#D9531E]"
                    title="Copiar Token"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>

                {/* Temp Password */}
                <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-[#FFDBCF]">
                  <div>
                    <span className="text-[10px] text-[#75777D] block">Contraseña Temporal:</span>
                    <span className="font-mono font-bold text-[#091426]">{selectedEmployee.tempPassword || 'Aura-2024#Temp'}</span>
                  </div>
                  <button
                    onClick={() => handleCopy(selectedEmployee.tempPassword || 'Aura-2024#Temp', 'Contraseña Temporal')}
                    className="p-1.5 rounded hover:bg-[#F8FAFC] text-[#D9531E]"
                    title="Copiar Contraseña"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={() => onSendInviteEmail(selectedEmployee)}
                  className="w-full py-2 rounded-lg bg-[#D9531E] hover:bg-[#C24412] text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Enviar Invitación por Correo</span>
                </button>
              </div>
            </div>

            {/* Manager & Joined Date */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#F8FAFC] rounded-lg p-3 border border-[#E2E8F0]">
                <span className="text-[10px] font-bold text-[#75777D] uppercase tracking-wider block">
                  Manager Directo
                </span>
                <span className="text-xs font-bold text-[#091426] mt-1 block">
                  {selectedEmployee.manager}
                </span>
              </div>
              <div className="bg-[#F8FAFC] rounded-lg p-3 border border-[#E2E8F0]">
                <span className="text-[10px] font-bold text-[#75777D] uppercase tracking-wider block">
                  Fecha Ingreso
                </span>
                <span className="text-xs font-bold text-[#091426] mt-1 block">
                  {selectedEmployee.joinedDate}
                </span>
              </div>
            </div>

            {/* Status of climate survey */}
            <div className="p-3.5 rounded-lg bg-[#EFF4FF] border border-[#DCE9FF] flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xs font-bold text-[#091426]">Estado Encuesta Clima Q3</span>
                <span className="text-[11px] text-[#45474C]">
                  {selectedEmployee.surveyCompleted
                    ? `Respondida ${selectedEmployee.surveyCompletedAt || 'recientemente'}`
                    : 'Aún no ha emitido su voto anónimo'}
                </span>
              </div>
              <button
                onClick={() => onSelectEmployeeForSurvey(selectedEmployee)}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-[#091426] text-xs font-bold hover:bg-[#F8FAFC] flex items-center gap-1 shadow-xs"
              >
                <span>{selectedEmployee.surveyCompleted ? 'Ver Verificación' : 'Responder'}</span>
                <ExternalLink className="w-3 h-3 text-[#D9531E]" />
              </button>
            </div>

            {/* Permissions Checkboxes */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#091426] block">Permisos & Accesos Activos</span>
              <label className="flex items-center justify-between p-2 rounded-lg hover:bg-[#F8FAFC] transition-colors cursor-pointer text-xs">
                <div className="flex flex-col">
                  <span className="font-semibold text-[#091426]">Respuestas Encuesta de Clima</span>
                  <span className="text-[10px] text-[#75777D]">Acceso anónimo a métricas de su equipo</span>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 rounded text-[#D9531E] accent-[#D9531E] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2 rounded-lg hover:bg-[#F8FAFC] transition-colors cursor-pointer text-xs">
                <div className="flex flex-col">
                  <span className="font-semibold text-[#091426]">Canal de Feedback Continuo</span>
                  <span className="text-[10px] text-[#75777D]">Capacidad para emitir insignias de reconocimiento</span>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 rounded text-[#D9531E] accent-[#D9531E] cursor-pointer"
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Invite Employee Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 bg-[#091426]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#E2E8F0] space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FFF3EB] text-[#D9531E] flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-lg text-[#091426]">Invitar Nuevo Colaborador</h3>
              </div>
              <button
                onClick={() => setShowInviteModal(false)}
                className="text-[#75777D] hover:text-[#091426] p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#091426] mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  required
                  value={newEmp.name}
                  onChange={(e) => setNewEmp({ ...newEmp, name: e.target.value })}
                  placeholder="Ej. Lucas Fernández"
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-xs text-[#0B1C30] focus:bg-white focus:outline-none focus:border-[#D9531E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#091426] mb-1">Correo Corporativo *</label>
                <input
                  type="email"
                  required
                  value={newEmp.email}
                  onChange={(e) => setNewEmp({ ...newEmp, email: e.target.value })}
                  placeholder="ejemplo@empresa.com"
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-xs text-[#0B1C30] focus:bg-white focus:outline-none focus:border-[#D9531E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#091426] mb-1">Departamento</label>
                  <select
                    value={newEmp.department}
                    onChange={(e) => setNewEmp({ ...newEmp, department: e.target.value })}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-xs text-[#0B1C30] focus:bg-white focus:outline-none"
                  >
                    {currentCompany.departments.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#091426] mb-1">Rol Corporativo</label>
                  <select
                    value={newEmp.role}
                    onChange={(e) => setNewEmp({ ...newEmp, role: e.target.value as UserRole })}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-xs text-[#0B1C30] focus:bg-white focus:outline-none"
                  >
                    <option value="employee">Colaborador</option>
                    <option value="leader">Líder de Equipo</option>
                    <option value="superadmin">SuperAdmin</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#091426] mb-1">Cargo / Puesto</label>
                <input
                  type="text"
                  value={newEmp.roleTitle}
                  onChange={(e) => setNewEmp({ ...newEmp, roleTitle: e.target.value })}
                  placeholder="Ej. Software Engineer II"
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-xs text-[#0B1C30] focus:bg-white focus:outline-none focus:border-[#D9531E]"
                />
              </div>

              <div className="p-3 bg-[#EFF4FF] rounded-lg border border-[#DCE9FF] text-xs text-[#45474C] space-y-1">
                <p className="font-bold text-[#091426]">Generación Automática de Acceso:</p>
                <p>• Se creará una contraseña temporal genérica y un <strong>Token de Encuesta Único</strong> para asegurar 1 voto por persona sin duplicados.</p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#CBD5E1] text-xs font-bold text-[#45474C] hover:bg-[#F8FAFC]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#D9531E] hover:bg-[#C24412] text-white text-xs font-bold shadow-md transition-colors"
                >
                  Guardar e Invitar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
