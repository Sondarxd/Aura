import React, { useState } from 'react';
import { 
  Download, 
  Plus, 
  BrainCircuit, 
  TrendingUp, 
  FileCheck2, 
  ShieldCheck, 
  CheckCircle2, 
  Minus, 
  Ban, 
  EyeOff, 
  Sparkles, 
  Lock, 
  Share2, 
  Flame, 
  AlertTriangle, 
  ArrowDownRight, 
  Clock, 
  History, 
  Check, 
  Users,
  Building2,
  FileSpreadsheet
} from 'lucide-react';
import { Company, AuditLog, BurnoutAlert } from '../types';
import { generateGovernanceAuditPDF } from '../utils/exportPdf';

interface AdminPanelProps {
  currentCompany: Company;
  auditLogs: AuditLog[];
  burnoutAlerts: BurnoutAlert[];
  onTriggerCheckIn: (alertId: string) => void;
  onNavigateToSurveys: () => void;
  onNavigateToUsers: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  currentCompany,
  auditLogs,
  burnoutAlerts,
  onTriggerCheckIn,
  onNavigateToSurveys,
  onNavigateToUsers,
}) => {
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  const handleExportAuditReport = () => {
    generateGovernanceAuditPDF(currentCompany, auditLogs);
    setNotificationMsg('Generando reporte PDF para impresión / guardado...');
    setTimeout(() => setNotificationMsg(null), 3000);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Toast Notification */}
      {notificationMsg && (
        <div className="fixed top-20 right-8 z-50 bg-[#091426] text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-semibold border border-white/10 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          <span>{notificationMsg}</span>
        </div>
      )}

      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-[#DCE9FF] text-[#0B1C30] text-[11px] font-bold uppercase tracking-wider">
              Aura Core v4.2
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#D9531E]" />
            <span className="text-xs text-[#75777D]">Entorno de Producción Auditado · {currentCompany.name}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#091426] tracking-tight">
            Panel de Administrador General
          </h1>
          <p className="text-xs sm:text-sm text-[#45474C] max-w-3xl">
            Gobernanza corporativa, auditoría de clima laboral, configuración de seguridad, parámetros de anonimato y permisos de la plataforma.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            onClick={handleExportAuditReport}
            className="flex-1 sm:flex-initial justify-center px-4 py-2.5 rounded-xl bg-white border border-[#CBD5E1] text-[#0B1C30] text-xs font-bold shadow-xs hover:bg-[#F8FAFC] transition-colors flex items-center gap-2"
          >
            <Download className="w-4 h-4 text-[#75777D]" />
            <span>Exportar Reporte (PDF)</span>
          </button>
          <button
            onClick={onNavigateToSurveys}
            className="flex-1 sm:flex-initial justify-center px-4 py-2.5 rounded-xl bg-[#D9531E] text-white text-xs font-bold shadow-md hover:bg-[#C24412] active:scale-95 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Encuesta</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Índice Clima */}
        <div className="p-5 rounded-xl bg-white border border-[#E2E8F0] shadow-xs flex flex-col justify-between relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#75777D]">
              Índice Clima Aura
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#EFF4FF] flex items-center justify-center text-[#091426]">
              <BrainCircuit className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold text-[#091426]">{currentCompany.climateIndex}</span>
              <span className="text-sm font-semibold text-[#75777D]">/100</span>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#065F46] text-[11px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              Excelente
            </span>
          </div>
          <div className="mt-3 w-full bg-[#EFF4FF] rounded-full h-1.5 overflow-hidden">
            <div className="bg-[#091426] h-full rounded-full transition-all duration-700" style={{ width: `${currentCompany.climateIndex}%` }} />
          </div>
          <span className="mt-2 text-xs text-[#45474C]">+3.2 pts respecto al trimestre anterior</span>
        </div>

        {/* Card 2: Engagement Rate */}
        <div className="p-5 rounded-xl bg-white border border-[#E2E8F0] shadow-xs flex flex-col justify-between relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#75777D]">
              Engagement Rate
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#FFF3EB] flex items-center justify-center text-[#D9531E]">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#091426]">{currentCompany.participationRate}%</span>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#065F46] text-[11px] font-bold">
              <TrendingUp className="w-3 h-3 text-[#10B981]" />
              +4.1%
            </span>
          </div>
          <div className="mt-3 w-full bg-[#EFF4FF] rounded-full h-1.5 overflow-hidden">
            <div className="bg-[#D9531E] h-full rounded-full transition-all duration-700" style={{ width: `${currentCompany.participationRate}%` }} />
          </div>
          <span className="mt-2 text-xs text-[#45474C]">
            {Math.round(currentCompany.totalEmployees * 0.89)} de {currentCompany.totalEmployees} colaboradores activos
          </span>
        </div>

        {/* Card 3: Encuestas Activas */}
        <div className="p-5 rounded-xl bg-white border border-[#E2E8F0] shadow-xs flex flex-col justify-between relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#75777D]">
              Encuestas Activas
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#EFF4FF] flex items-center justify-center text-[#091426]">
              <FileCheck2 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#091426]">2</span>
            <span className="px-2 py-0.5 rounded-md bg-[#FFDBCF] text-[#822700] text-[11px] font-bold">
              En curso
            </span>
          </div>
          <div className="mt-3 flex items-center gap-1.5">
            <div className="h-1.5 flex-1 bg-[#091426] rounded-full" />
            <div className="h-1.5 flex-1 bg-[#091426] rounded-full" />
            <div className="h-1.5 flex-1 bg-[#CBD5E1] rounded-full" />
          </div>
          <span className="mt-2 text-xs text-[#45474C]">eNPS Trimestral Q3 & Pulso Tech</span>
        </div>

        {/* Card 4: Control de Acceso & Vigencia */}
        <div className="p-5 rounded-xl bg-white border border-[#E2E8F0] shadow-xs flex flex-col justify-between relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#75777D]">
              Vigencia del Servicio
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#EFF4FF] flex items-center justify-center text-[#091426]">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-[#091426]">
              {currentCompany.daysRemaining} días
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#065F46] text-[11px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              Activo
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-[#75777D]">
            <span>Vence: {currentCompany.accessExpiresAt}</span>
            <span>Anonimato: k ≥ 5</span>
          </div>
          <span className="mt-2 text-xs text-[#45474C]">{currentCompany.name}</span>
        </div>
      </section>

      {/* Main Two Columns Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Governance, RBAC & Integrations (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-6 bg-[#091426] rounded-full" />
              <h2 className="text-xl font-bold text-[#091426]">Gobierno y Parámetros del Sistema</h2>
            </div>
            <span className="text-xs text-[#75777D] font-semibold">4 NIVELES ASIGNADOS</span>
          </div>

          {/* RBAC Matrix Card */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-xs overflow-hidden">
            <div className="p-6 flex items-center justify-between border-b border-[#F1F5F9]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#EFF4FF] flex items-center justify-center text-[#091426]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#091426]">Roles y Matriz de Permisos Granulares</h3>
                  <p className="text-xs text-[#45474C]">Esquema RBAC unificado con herencia condicional y scopes por empresa</p>
                </div>
              </div>
              <button 
                onClick={onNavigateToUsers}
                className="text-[#D9531E] text-xs font-bold hover:underline flex items-center gap-1"
              >
                <span>Gestionar RBAC</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#EFF4FF] text-[#45474C] uppercase text-[10px] tracking-wider font-bold">
                    <th className="px-6 py-3">Rol Corporativo</th>
                    <th className="px-4 py-3 text-center">Configuración</th>
                    <th className="px-4 py-3 text-center">Ver Métricas</th>
                    <th className="px-4 py-3 text-center">Datos Crudos</th>
                    <th className="px-4 py-3 text-center">Auditoría</th>
                    <th className="px-6 py-3 text-right">Usuarios</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  <tr className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#D9531E]" />
                        <span className="font-bold text-[#091426]">SuperAdmin</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-center text-[#065F46]"><Check className="w-4 h-4 mx-auto text-[#10B981]" /></td>
                    <td className="px-4 py-3.5 text-center text-[#065F46]"><Check className="w-4 h-4 mx-auto text-[#10B981]" /></td>
                    <td className="px-4 py-3.5 text-center text-[#065F46]"><Check className="w-4 h-4 mx-auto text-[#10B981]" /></td>
                    <td className="px-4 py-3.5 text-center text-[#065F46]"><Check className="w-4 h-4 mx-auto text-[#10B981]" /></td>
                    <td className="px-6 py-3.5 text-right font-bold text-[#091426]">4</td>
                  </tr>

                  <tr className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#091426]" />
                        <span className="font-bold text-[#091426]">HR Business Partner</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-center text-[#75777D]"><Minus className="w-3.5 h-3.5 mx-auto" /></td>
                    <td className="px-4 py-3.5 text-center text-[#065F46]"><Check className="w-4 h-4 mx-auto text-[#10B981]" /></td>
                    <td className="px-4 py-3.5 text-center text-[#065F46]"><Check className="w-4 h-4 mx-auto text-[#10B981]" /></td>
                    <td className="px-4 py-3.5 text-center text-[#75777D]"><Minus className="w-3.5 h-3.5 mx-auto" /></td>
                    <td className="px-6 py-3.5 text-right font-bold text-[#091426]">12</td>
                  </tr>

                  <tr className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#545F73]" />
                        <span className="font-bold text-[#091426]">People Lead (Manager)</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-center text-[#75777D]"><Minus className="w-3.5 h-3.5 mx-auto" /></td>
                    <td className="px-4 py-3.5 text-center text-[#065F46]"><Check className="w-4 h-4 mx-auto text-[#10B981]" /></td>
                    <td className="px-4 py-3.5 text-center text-[#BA1A1A]"><Ban className="w-3.5 h-3.5 mx-auto" /></td>
                    <td className="px-4 py-3.5 text-center text-[#75777D]"><Minus className="w-3.5 h-3.5 mx-auto" /></td>
                    <td className="px-6 py-3.5 text-right font-bold text-[#091426]">88</td>
                  </tr>

                  <tr className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#CBD5E1]" />
                        <span className="font-bold text-[#091426]">Empleado Estándar</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-center text-[#BA1A1A]"><Ban className="w-3.5 h-3.5 mx-auto" /></td>
                    <td className="px-4 py-3.5 text-center text-[#75777D]"><Minus className="w-3.5 h-3.5 mx-auto" /></td>
                    <td className="px-4 py-3.5 text-center text-[#BA1A1A]"><Ban className="w-3.5 h-3.5 mx-auto" /></td>
                    <td className="px-4 py-3.5 text-center text-[#BA1A1A]"><Ban className="w-3.5 h-3.5 mx-auto" /></td>
                    <td className="px-6 py-3.5 text-right font-bold text-[#091426]">{currentCompany.totalEmployees - 104}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Privacy & Anti-Duplicate Architecture Card */}
          <div className="p-6 rounded-xl bg-white border border-[#E2E8F0] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#FFF3EB] flex items-center justify-center text-[#D9531E]">
                  <EyeOff className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#091426]">Reglas de Confidencialidad y Anonimato eNPS</h3>
                  <p className="text-xs text-[#45474C]">
                    Protección criptográfica, control anti-duplicados y agregación mínima para salvaguardar la confianza
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#065F46] text-xs font-bold">
                Activo Estricto
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-3.5 rounded-lg bg-[#EFF4FF] flex flex-col justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#75777D]">Umbral de Cohorte</span>
                <div className="flex items-baseline gap-1 my-1">
                  <span className="text-2xl font-extrabold text-[#091426]">5</span>
                  <span className="text-xs text-[#45474C]">personas mín.</span>
                </div>
                <p className="text-[11px] text-[#45474C]">
                  Los resultados no se desagregan si el equipo tiene menos de 5 personas.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-[#EFF4FF] flex flex-col justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#75777D]">Comentarios Libres</span>
                <div className="flex items-center gap-1.5 my-1">
                  <EyeOff className="w-4 h-4 text-[#D9531E]" />
                  <span className="font-bold text-sm text-[#091426]">Desvinculación Total</span>
                </div>
                <p className="text-[11px] text-[#45474C]">
                  Las respuestas libres se almacenan sin rastreo de IP, sin datos de autor y desacopladas de cualquier identificador.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-[#EFF4FF] flex flex-col justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#75777D]">Consolidación Automática</span>
                <div className="flex items-center gap-1.5 my-1">
                  <ShieldCheck className="w-4 h-4 text-[#065F46]" />
                  <span className="font-bold text-sm text-[#091426]">Protección &lt; 5 Resp.</span>
                </div>
                <p className="text-[11px] text-[#45474C]">
                  Las áreas con menos de 5 colaboradores se integran al área mayoritaria para que ningún voto sea identificable.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Climate Heatmap, Burnout Alerts & Audit Logs (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-6 bg-[#D9531E] rounded-full" />
              <h2 className="text-xl font-bold text-[#091426]">Control de Clima y Alertas</h2>
            </div>
            <span className="px-2 py-0.5 rounded bg-[#EFF4FF] text-[10px] font-bold text-[#75777D]">
              TIEMPO REAL
            </span>
          </div>

          {/* Heatmap by Area Card */}
          <div className="p-6 rounded-xl bg-white border border-[#E2E8F0] shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#091426]">Heatmap de Clima por Área</h3>
                <p className="text-xs text-[#45474C]">Satisfacción y compromiso agregados</p>
              </div>
              <span className="text-[11px] text-[#75777D]">Actualizado hoy</span>
            </div>

            <div className="space-y-3.5">
              {/* Dept 1 */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[#091426]">Ingeniería & Producto</span>
                  <span className="font-bold text-[#065F46]">92% · Salud Óptima</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#EFF4FF] overflow-hidden">
                  <div className="h-full bg-[#10B981] rounded-full" style={{ width: '92%' }} />
                </div>
                <div className="flex justify-between text-[11px] text-[#75777D]">
                  <span>Participación: 96%</span>
                  <span>420 Colaboradores</span>
                </div>
              </div>

              {/* Dept 2 */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[#091426]">Operaciones & Logística</span>
                  <span className="font-bold text-[#091426]">84% · Favorable</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#EFF4FF] overflow-hidden">
                  <div className="h-full bg-[#091426] rounded-full" style={{ width: '84%' }} />
                </div>
                <div className="flex justify-between text-[11px] text-[#75777D]">
                  <span>Participación: 89%</span>
                  <span>380 Colaboradores</span>
                </div>
              </div>

              {/* Dept 3 */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[#091426]">Ventas & Business Dev</span>
                  <span className="font-bold text-[#D9531E]">78% · Atención Focalizada</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#EFF4FF] overflow-hidden">
                  <div className="h-full bg-[#D9531E] rounded-full" style={{ width: '78%' }} />
                </div>
                <div className="flex justify-between text-[11px] text-[#75777D]">
                  <span>Participación: 81%</span>
                  <span>290 Colaboradores</span>
                </div>
              </div>

              {/* Dept 4 */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[#091426]">Marketing & CX</span>
                  <span className="font-bold text-[#091426]">88% · Favorable</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#EFF4FF] overflow-hidden">
                  <div className="h-full bg-[#091426] rounded-full" style={{ width: '88%' }} />
                </div>
                <div className="flex justify-between text-[11px] text-[#75777D]">
                  <span>Participación: 94%</span>
                  <span>180 Colaboradores</span>
                </div>
              </div>
            </div>
          </div>

          {/* Burnout Risk Alerts */}
          <div className="p-6 rounded-xl bg-white border border-[#E2E8F0] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#D9531E] animate-pulse" />
                <h3 className="text-sm font-bold text-[#091426]">Alertas de Desgaste (Burnout Risk)</h3>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#FFDBCF] text-[#822700] text-[10px] font-bold">
                {burnoutAlerts.length} Críticas
              </span>
            </div>

            <div className="space-y-2.5">
              {burnoutAlerts.map(alert => (
                <div key={alert.id} className="p-3.5 rounded-lg bg-[#EFF4FF] flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-[#FFDBCF] flex items-center justify-center text-[#D9531E] shrink-0 mt-0.5">
                    {alert.level === 'high' ? <AlertTriangle className="w-4 h-4" /> : <TrendingUp className="w-4 h-4 rotate-180" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#091426]">{alert.title}</span>
                      <span className="text-[10px] text-[#D9531E] font-bold">
                        {alert.level === 'high' ? 'Riesgo Alto' : 'Riesgo Moderado'}
                      </span>
                    </div>
                    <p className="text-xs text-[#45474C] mt-0.5 leading-snug">
                      {alert.description}
                    </p>
                    <div className="mt-2 flex items-center gap-3">
                      <button 
                        onClick={() => onTriggerCheckIn(alert.id)}
                        className="text-[#D9531E] text-xs font-bold hover:underline"
                      >
                        {alert.actionText}
                      </button>
                      <span className="text-[#CBD5E1]">·</span>
                      <span className="text-[10px] text-[#75777D]">{alert.detectedAgo}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Immutable Audit Log */}
          <div className="p-6 rounded-xl bg-white border border-[#E2E8F0] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#091426]">Registro de Auditoría Reciente</h3>
              <span className="text-[10px] text-[#75777D] font-bold uppercase tracking-wider">Immutable Log</span>
            </div>

            <div className="space-y-3 text-xs">
              {auditLogs.slice(0, 3).map(log => (
                <div key={log.id} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#091426] mt-1.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#091426]">{log.user}</span>
                      <span className="text-[10px] text-[#75777D]">{log.time}</span>
                    </div>
                    <p className="text-[#45474C] text-[11px] mt-0.5">{log.action}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <button 
                onClick={handleExportAuditReport}
                className="w-full py-2 rounded-lg bg-[#EFF4FF] text-[#091426] text-xs font-bold hover:bg-[#DCE9FF] transition-colors text-center"
              >
                Ver Todos los Registros de Seguridad (SIEM)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
