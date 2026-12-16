import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Mail, 
  CheckCircle2, 
  Save, 
  Building2,
  Sliders,
  ChevronDown,
  Info,
  Clock,
  Users,
  KeyRound
} from 'lucide-react';
import { Company } from '../types';

interface SecuritySettingsProps {
  currentCompany: Company;
  companies?: Company[];
  onSelectCompany?: (company: Company) => void;
  onUpdateCompanySecurity?: (
    companyId: string, 
    settings: { 
      tokenExpirationDays: number; 
      minAnonymityThreshold: number; 
      emailSender?: string; 
      shaHashEnabled?: boolean; 
    }
  ) => void;
}

export const SecuritySettings: React.FC<SecuritySettingsProps> = ({
  currentCompany,
  companies = [currentCompany],
  onSelectCompany,
  onUpdateCompanySecurity,
}) => {
  // Local state synced with current company
  const [tokenExpirationDays, setTokenExpirationDays] = useState(
    currentCompany.tokenExpirationDays || 14
  );
  const [anonymityThreshold, setAnonymityThreshold] = useState(
    currentCompany.minAnonymityThreshold || 5
  );
  const [emailSender, setEmailSender] = useState(
    currentCompany.emailSender || 'Aura Managed Cloud Mail (Seguridad TLS 1.3 & DKIM Firmado)'
  );
  const [shaHashEnabled, setShaHashEnabled] = useState(
    currentCompany.shaHashEnabled ?? true
  );
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync state whenever the selected company changes
  useEffect(() => {
    setTokenExpirationDays(currentCompany.tokenExpirationDays || 14);
    setAnonymityThreshold(currentCompany.minAnonymityThreshold || 5);
    setEmailSender(currentCompany.emailSender || 'Aura Managed Cloud Mail (Seguridad TLS 1.3 & DKIM Firmado)');
    setShaHashEnabled(currentCompany.shaHashEnabled ?? true);
  }, [currentCompany.id, currentCompany.tokenExpirationDays, currentCompany.minAnonymityThreshold, currentCompany.emailSender, currentCompany.shaHashEnabled]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateCompanySecurity) {
      onUpdateCompanySecurity(currentCompany.id, {
        tokenExpirationDays,
        minAnonymityThreshold: anonymityThreshold,
        emailSender,
        shaHashEnabled,
      });
    }
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn max-w-5xl">
      {/* Toast Alert */}
      {saveSuccess && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 bg-[#091426] text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold border border-white/10 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>Políticas de seguridad y tokens actualizadas para <strong>{currentCompany.name}</strong></span>
        </div>
      )}

      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full bg-[#D9531E]" />
          <span className="text-xs font-bold text-[#75777D] uppercase tracking-wider">
            Gobernanza Criptográfica & Anonimato por Empresa
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#091426] tracking-tight">
          Configuración Individual por Cliente
        </h1>
        <p className="text-xs sm:text-sm text-[#45474C] mt-1">
          Cada empresa cliente tiene sus propias políticas de caducidad de tokens, umbrales de privacidad (<span className="font-semibold">k-anonimato</span>) y canal de despacho institucional.
        </p>
      </div>

      {/* COMPANY SELECTOR / CONTEXT BANNER */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-[#DCE9FF] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] border border-[#DCE9FF] flex items-center justify-center text-[#091426] shrink-0 font-extrabold text-sm shadow-xs">
            <Building2 className="w-6 h-6 text-[#D9531E]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-[#75777D] uppercase tracking-wider">
                Cliente en Configuración Activa:
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] font-bold text-[10px] border border-[#A7F3D0]">
                Configuración Exclusiva
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#091426] flex items-center gap-2">
              {currentCompany.name}
            </h2>
            <p className="text-xs text-[#45474C]">
              {currentCompany.industry} · {currentCompany.totalEmployees} colaboradores · Plan: {currentCompany.plan}
            </p>
          </div>
        </div>

        {/* Company Switcher dropdown */}
        {companies && companies.length > 1 && onSelectCompany && (
          <div className="flex items-center gap-2 shrink-0 bg-[#F8FAFC] p-2 rounded-xl border border-[#CBD5E1]">
            <label htmlFor="company-select" className="text-xs font-bold text-[#091426] whitespace-nowrap flex items-center gap-1">
              <Sliders className="w-3.5 h-3.5 text-[#D9531E]" />
              <span>Cambiar Cliente:</span>
            </label>
            <div className="relative">
              <select
                id="company-select"
                value={currentCompany.id}
                onChange={(e) => {
                  const target = companies.find(c => c.id === e.target.value);
                  if (target) onSelectCompany(target);
                }}
                className="appearance-none pl-3 pr-8 py-1.5 bg-white border border-[#CBD5E1] rounded-lg text-xs font-bold text-[#091426] focus:outline-none focus:border-[#D9531E] cursor-pointer shadow-xs"
              >
                {companies.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.industry.split('&')[0].trim()})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#75777D] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Anti-Duplicate & Cryptographic Section (INDIVIDUAL FOR THIS COMPANY) */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E2E8F0] shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9] flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EFF4FF] flex items-center justify-center text-[#091426] shrink-0 border border-[#DCE9FF]">
                <Lock className="w-5 h-5 text-[#D9531E]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-extrabold text-[#091426]">
                    Motor Criptográfico Anti-Duplicidad
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-[#FFF3EB] text-[#D9531E] font-bold text-[10px] border border-[#FFDBCF]">
                    {currentCompany.name}
                  </span>
                </div>
                <p className="text-xs text-[#45474C]">
                  Garantiza 1 solo voto por persona y previene suplantación en las encuestas de <strong>{currentCompany.name}</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[#10B981] font-bold bg-[#ECFDF5] px-2.5 py-1 rounded-lg border border-[#A7F3D0]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Aislado por Cliente</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
            {/* Field 1: Token Expiration Days */}
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <div className="flex items-center justify-between">
                <label className="block font-bold text-[#091426] flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#D9531E]" />
                  <span>Caducidad del Token Único (Días)</span>
                </label>
                <span className="font-mono font-extrabold text-xs px-2 py-0.5 rounded bg-white border border-[#CBD5E1] text-[#091426]">
                  {tokenExpirationDays} días
                </span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={tokenExpirationDays}
                  onChange={(e) => setTokenExpirationDays(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-24 px-3 py-2 bg-white border border-[#CBD5E1] rounded-lg font-bold text-sm text-[#091426] focus:outline-none focus:border-[#D9531E]"
                />
                
                {/* Quick select presets */}
                <div className="flex items-center gap-1 flex-wrap">
                  {[7, 14, 21, 30].map(days => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setTokenExpirationDays(days)}
                      className={`px-2 py-1.5 rounded-md text-[11px] font-bold border transition-colors ${
                        tokenExpirationDays === days 
                          ? 'bg-[#091426] text-white border-[#091426]' 
                          : 'bg-white text-[#45474C] border-[#CBD5E1] hover:bg-[#EFF4FF]'
                      }`}
                    >
                      {days}d
                    </button>
                  ))}
                </div>
              </div>

              <span className="text-[11px] text-[#75777D] block leading-relaxed">
                Tras este período, el enlace de encuesta enviado a los colaboradores de <strong>{currentCompany.name}</strong> deja de ser válido.
              </span>
            </div>

            {/* Field 2: Minimum Cohort Breakdown Threshold (k-anonymity) */}
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <div className="flex items-center justify-between">
                <label className="block font-bold text-[#091426] flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#D9531E]" />
                  <span>Umbral Mínimo de Desglose de Cohorte</span>
                </label>
                <span className="font-mono font-extrabold text-xs px-2 py-0.5 rounded bg-white border border-[#CBD5E1] text-[#D9531E]">
                  k = {anonymityThreshold}
                </span>
              </div>

              <select
                value={anonymityThreshold}
                onChange={(e) => setAnonymityThreshold(parseInt(e.target.value) || 5)}
                className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-lg font-bold text-xs text-[#091426] focus:outline-none focus:border-[#D9531E]"
              >
                <option value={3}>Mínimo 3 colaboradores (Para áreas pequeñas)</option>
                <option value={5}>Mínimo 5 colaboradores (Estándar recomendado)</option>
                <option value={7}>Mínimo 7 colaboradores (Alta confidencialidad)</option>
                <option value={10}>Mínimo 10 colaboradores (Corporativo estricto)</option>
              </select>

              <span className="text-[11px] text-[#75777D] block leading-relaxed">
                Áreas de <strong>{currentCompany.name}</strong> con menos de <strong>{anonymityThreshold}</strong> respuestas se consolidan para evitar identificación indirecta.
              </span>
            </div>
          </div>

          {/* SHA-256 Dissociation */}
          <div className="p-3.5 rounded-xl bg-[#EFF4FF] border border-[#DCE9FF] flex items-center justify-between gap-3">
            <div className="flex flex-col text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#091426]">Disociación Irreversible SHA-256</span>
                <span className="px-2 py-0.5 rounded bg-white text-[10px] font-mono font-bold text-[#091426] border border-[#DCE9FF]">
                  Activo para {currentCompany.slug}
                </span>
              </div>
              <span className="text-[11px] text-[#45474C] mt-0.5">
                Al emitir el voto en <strong>{currentCompany.name}</strong>, el token se destruye del registro y las respuestas se almacenan sin firma ni metadatos de usuario.
              </span>
            </div>
            <input
              type="checkbox"
              checked={shaHashEnabled}
              onChange={(e) => setShaHashEnabled(e.target.checked)}
              className="w-5 h-5 accent-[#D9531E] rounded cursor-pointer shrink-0"
            />
          </div>
        </div>

        {/* Email Gateway Section (INDIVIDUAL FOR THIS COMPANY) */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E2E8F0] shadow-xs space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-[#F1F5F9]">
            <div className="w-10 h-10 rounded-xl bg-[#FFF3EB] flex items-center justify-center text-[#D9531E] shrink-0 border border-[#FFDBCF]">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-extrabold text-[#091426]">
                  Servicio de Envío de Correos Institucionales
                </h3>
                <span className="px-2 py-0.5 rounded-md bg-[#FFF3EB] text-[#D9531E] font-bold text-[10px] border border-[#FFDBCF]">
                  {currentCompany.name}
                </span>
              </div>
              <p className="text-xs text-[#45474C]">
                Canal para despachar contraseñas genéricas y enlaces de encuesta para {currentCompany.name}
              </p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-[#091426] mb-1.5">
                Proveedor de Despacho Transaccional Asignado a {currentCompany.name}
              </label>
              <select
                value={emailSender}
                onChange={(e) => setEmailSender(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl font-medium text-[#091426] focus:outline-none focus:border-[#D9531E]"
              >
                <option value="Aura Managed Cloud Mail (Seguridad TLS 1.3 & DKIM Firmado)">
                  Aura Managed Cloud Mail (Seguridad TLS 1.3 & DKIM Firmado) - Recomendado
                </option>
                <option value="Microsoft Exchange / Office 365 Relay">
                  Microsoft Exchange / Office 365 Relay Corporativo
                </option>
                <option value="Google Workspace SMTP Relay">
                  Google Workspace SMTP Relay Dedicado
                </option>
                <option value="Amazon SES Dedicado">
                  Amazon SES Dedicado (Alta Reputación IP)
                </option>
              </select>
            </div>

            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#45474C] flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
              <span>
                Los correos para <strong>{currentCompany.name}</strong> se firman con DKIM/SPF aislado para asegurar una tasa de entrega a buzón de entrada del 99.8%.
              </span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center gap-2 text-xs text-[#75777D]">
            <Info className="w-4 h-4 text-[#3B82F6]" />
            <span>Los cambios afectarán únicamente a las encuestas de <strong>{currentCompany.name}</strong>.</span>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#D9531E] hover:bg-[#C24412] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Guardar Configuración de {currentCompany.name}</span>
          </button>
        </div>
      </form>

      {/* COMPARATIVE MATRIX: ALL COMPANIES (SUPERADMIN OVERVIEW) */}
      {companies && companies.length > 0 && (
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E2E8F0] shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9] flex-wrap gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#091426]">
                Resumen de Políticas Criptográficas por Empresa
              </h3>
              <p className="text-xs text-[#75777D]">
                Vista comparativa de la configuración de privacidad y tokens para todos los clientes registrados
              </p>
            </div>
            <span className="text-xs font-bold text-[#45474C] bg-[#F1F5F9] px-2.5 py-1 rounded-lg">
              {companies.length} Clientes Activos
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#CBD5E1] text-[#75777D] font-bold">
                  <th className="pb-2.5 pr-4">Empresa / Cliente</th>
                  <th className="pb-2.5 px-3">Caducidad Token</th>
                  <th className="pb-2.5 px-3">Umbral Cohorte</th>
                  <th className="pb-2.5 px-3">Disociación SHA-256</th>
                  <th className="pb-2.5 px-3">Canal de Envío</th>
                  <th className="pb-2.5 pl-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {companies.map(comp => {
                  const isCurrent = comp.id === currentCompany.id;
                  const expDays = comp.id === currentCompany.id ? tokenExpirationDays : (comp.tokenExpirationDays || 14);
                  const thresh = comp.id === currentCompany.id ? anonymityThreshold : (comp.minAnonymityThreshold || 5);
                  const isSha = comp.id === currentCompany.id ? shaHashEnabled : (comp.shaHashEnabled ?? true);
                  const mail = comp.id === currentCompany.id ? emailSender : (comp.emailSender || 'Aura Managed Cloud Mail');

                  return (
                    <tr 
                      key={comp.id}
                      className={`hover:bg-[#F8FAFC] transition-colors ${isCurrent ? 'bg-[#EFF4FF]/50 font-semibold' : ''}`}
                    >
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <Building2 className={`w-4 h-4 ${isCurrent ? 'text-[#D9531E]' : 'text-[#75777D]'}`} />
                          <div>
                            <span className="text-[#091426] font-bold block">{comp.name}</span>
                            <span className="text-[10px] text-[#75777D]">{comp.industry}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-[#091426] bg-[#F1F5F9] px-2 py-0.5 rounded">
                          <Clock className="w-3 h-3 text-[#D9531E]" />
                          {expDays} días
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 font-bold text-[#065F46] bg-[#ECFDF5] px-2 py-0.5 rounded border border-[#A7F3D0]">
                          <Users className="w-3 h-3" />
                          Mín. {thresh} personas
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center gap-1 font-bold text-[10px] px-2 py-0.5 rounded ${
                          isSha ? 'text-[#065F46] bg-[#ECFDF5]' : 'text-red-600 bg-red-50'
                        }`}>
                          <KeyRound className="w-3 h-3" />
                          {isSha ? 'Activado (SHA-256)' : 'Inactivo'}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-[#45474C] truncate max-w-[180px]" title={mail}>
                        {mail.split('(')[0].trim()}
                      </td>

                      <td className="py-3 pl-3 text-right">
                        {isCurrent ? (
                          <span className="px-2.5 py-1 rounded-lg bg-[#091426] text-white font-bold text-[11px]">
                            Editando Ahora
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSelectCompany && onSelectCompany(comp)}
                            className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#EFF4FF] border border-[#CBD5E1] text-[#091426] font-bold text-[11px] transition-colors"
                          >
                            Configurar
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
