import React, { useState } from 'react';
import { 
  Mail, 
  Send, 
  ShieldCheck, 
  KeyRound, 
  Lock, 
  Users, 
  CheckCircle2, 
  Copy, 
  ExternalLink, 
  AlertCircle, 
  Clock, 
  Sparkles,
  X
} from 'lucide-react';
import { Company, Employee, Survey } from '../types';

interface EmailDistributionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCompany: Company;
  survey: Survey;
  employees: Employee[];
  onDispatchEmails: (selectedEmployeeIds: string[]) => void;
  onOpenSurveyWithToken: (token: string) => void;
}

export const EmailDistributionModal: React.FC<EmailDistributionModalProps> = ({
  isOpen,
  onClose,
  currentCompany,
  survey,
  employees,
  onDispatchEmails,
  onOpenSurveyWithToken,
}) => {
  const [recipientFilter, setRecipientFilter] = useState<'all' | 'pending' | 'single'>('all');
  const [selectedSingleId, setSelectedSingleId] = useState<string>(employees[0]?.id || '');
  const [isSending, setIsSending] = useState(false);
  const [dispatchComplete, setDispatchComplete] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);

  if (!isOpen) return null;

  const targetEmployees = employees.filter(emp => {
    if (recipientFilter === 'all') return true;
    if (recipientFilter === 'pending') return !emp.surveyCompleted;
    if (recipientFilter === 'single') return emp.id === selectedSingleId;
    return true;
  });

  const previewEmployee = employees.find(e => e.id === selectedSingleId) || employees[0] || {
    name: 'Colaborador Ejemplo',
    email: 'colaborador@empresa.com',
    tempPassword: 'Aura-2024#Gen',
    uniqueSurveyToken: 'AURA-TK-98214',
    surveyCompleted: false
  };

  const handleSend = () => {
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      setDispatchComplete(true);
      onDispatchEmails(targetEmployees.map(e => e.id));
    }, 1200);
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}/?token=${previewEmployee.uniqueSurveyToken}`;
    navigator.clipboard.writeText(link);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#091426]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl border border-[#E2E8F0] space-y-6 animate-scaleUp my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#F1F5F9]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF3EB] text-[#D9531E] flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#091426]">
                Distribución y Envío Seguro de Encuesta por Correo
              </h2>
              <p className="text-xs text-[#45474C]">
                Emisión de credenciales genéricas y Tokens Criptográficos de Un Solo Uso (Anti-Duplicidad y Anti-Suplantación)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#75777D] hover:text-[#091426] hover:bg-[#F8FAFC]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {dispatchComplete ? (
          <div className="py-8 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#ECFDF5] text-[#10B981] flex items-center justify-center shadow-md animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-extrabold text-[#091426]">
              ¡Invitaciones Enviadas Exitosamente!
            </h3>
            <p className="text-xs text-[#45474C] max-w-md">
              Se enviaron <strong>{targetEmployees.length} correos</strong> a los involucrados con su respectivo usuario, contraseña genérica y Token Único irreversible.
            </p>
            <div className="p-4 rounded-xl bg-[#EFF4FF] border border-[#DCE9FF] text-xs text-[#091426] max-w-md text-left space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold">
                <ShieldCheck className="w-4 h-4 text-[#10B981]" />
                <span>Mecanismo Anti-Duplicados Activo</span>
              </div>
              <p className="text-[#45474C] text-[11px]">
                El sistema bloqueará de forma automática cualquier intento de responder más de una vez o de que otra persona responda por otro sin el enlace firmado.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => {
                  onClose();
                  onOpenSurveyWithToken(previewEmployee.uniqueSurveyToken);
                }}
                className="px-5 py-2.5 rounded-lg bg-[#D9531E] hover:bg-[#C24412] text-white text-xs font-bold shadow-md transition-all flex items-center gap-2"
              >
                <span>Probar Responder Encuesta con Token</span>
                <ExternalLink className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-lg border border-[#CBD5E1] text-xs font-bold text-[#45474C] hover:bg-[#F8FAFC]"
              >
                Cerrar Ventana
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Controls (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#091426] mb-1.5">
                  Seleccionar Destinatarios de la Empresa
                </label>
                <div className="space-y-2">
                  <label className={`flex items-center justify-between p-3 rounded-xl border text-xs cursor-pointer transition-colors ${
                    recipientFilter === 'all' ? 'bg-[#EFF4FF] border-[#CBD5E1] text-[#091426]' : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#45474C]'
                  }`}>
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="recipients"
                        checked={recipientFilter === 'all'}
                        onChange={() => setRecipientFilter('all')}
                        className="accent-[#D9531E]"
                      />
                      <span className="font-semibold">Toda la Nómina ({employees.length} colaboradores)</span>
                    </div>
                  </label>

                  <label className={`flex items-center justify-between p-3 rounded-xl border text-xs cursor-pointer transition-colors ${
                    recipientFilter === 'pending' ? 'bg-[#EFF4FF] border-[#CBD5E1] text-[#091426]' : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#45474C]'
                  }`}>
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="recipients"
                        checked={recipientFilter === 'pending'}
                        onChange={() => setRecipientFilter('pending')}
                        className="accent-[#D9531E]"
                      />
                      <span className="font-semibold">
                        Solo Pendientes de Responder ({employees.filter(e => !e.surveyCompleted).length})
                      </span>
                    </div>
                  </label>

                  <label className={`flex items-center justify-between p-3 rounded-xl border text-xs cursor-pointer transition-colors ${
                    recipientFilter === 'single' ? 'bg-[#EFF4FF] border-[#CBD5E1] text-[#091426]' : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#45474C]'
                  }`}>
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="recipients"
                        checked={recipientFilter === 'single'}
                        onChange={() => setRecipientFilter('single')}
                        className="accent-[#D9531E]"
                      />
                      <span className="font-semibold">Colaborador Específico / Demo</span>
                    </div>
                  </label>
                </div>
              </div>

              {recipientFilter === 'single' && (
                <div>
                  <label className="block text-xs font-bold text-[#091426] mb-1">
                    Elegir Colaborador
                  </label>
                  <select
                    value={selectedSingleId}
                    onChange={(e) => setSelectedSingleId(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-xs text-[#091426]"
                  >
                    {employees.map(e => (
                      <option key={e.id} value={e.id}>
                        {e.name} ({e.email}) - {e.surveyCompleted ? 'Ya respondida' : 'Pendiente'}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Anti-Fraud / Anti-Duplicate Architecture Card */}
              <div className="p-4 rounded-xl bg-[#FFF3EB] border border-[#FFDBCF] space-y-2 text-xs">
                <div className="flex items-center gap-2 text-[#D9531E] font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Protocolo Anti-Fraude y Anti-Duplicados</span>
                </div>
                <ul className="text-[11px] text-[#45474C] space-y-1 list-disc list-inside">
                  <li><strong>Token de un solo uso:</strong> Cada colaborador recibe un identificador único que se invalida al enviar el formulario.</li>
                  <li><strong>Imposibilidad de doble voto:</strong> Si alguien intenta reingresar el token, el sistema bloquea la sesión.</li>
                  <li><strong>Protección contra suplantación:</strong> Las credenciales van al correo verificado de cada persona.</li>
                </ul>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSend}
                  disabled={isSending || targetEmployees.length === 0}
                  className="w-full py-3 rounded-xl bg-[#D9531E] hover:bg-[#C24412] disabled:opacity-50 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {isSending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Despachando {targetEmployees.length} correos con Tokens...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Enviar {targetEmployees.length} Correos con Credenciales</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Preview of Corporate Email (7 cols) */}
            <div className="lg:col-span-7 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#CBD5E1]/60">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#091426]">Vista Previa del Correo que Recibirá el Colaborador</span>
                </div>
                <button
                  onClick={handleCopyLink}
                  className="text-xs text-[#D9531E] font-bold hover:underline flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedToken ? 'Enlace Copiado' : 'Copiar Enlace'}</span>
                </button>
              </div>

              {/* Email Envelope Container */}
              <div className="bg-white rounded-xl border border-[#CBD5E1] p-5 shadow-xs space-y-4 text-xs font-sans">
                {/* Meta header */}
                <div className="space-y-1 text-[#75777D] text-[11px] pb-3 border-b border-[#F1F5F9]">
                  <p><strong>De:</strong> Aura HR Enterprise &lt;noreply@aurahr.io&gt;</p>
                  <p><strong>Para:</strong> {previewEmployee.name} &lt;{previewEmployee.email}&gt;</p>
                  <p><strong>Asunto:</strong> [Confidencial] Invitación a la Evaluación de Clima Organizacional - {currentCompany.name}</p>
                </div>

                {/* Email Body */}
                <div className="space-y-3 text-[#0B1C30]">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#D9531E] flex items-center justify-center text-white text-xs font-bold">
                      A
                    </div>
                    <span className="font-bold text-sm text-[#091426]">Aura HR · {currentCompany.name}</span>
                  </div>

                  <p>Hola <strong>{previewEmployee.name}</strong>,</p>
                  <p className="text-[#45474C] leading-relaxed">
                    La dirección de {currentCompany.name} ha habilitado la <strong>{survey.title}</strong>. Tu voz y opinión son fundamentales para construir un ambiente de trabajo equilibrado, motivador y transparente.
                  </p>

                  {/* Credentials Highlight Card */}
                  <div className="bg-[#EFF4FF] border border-[#CBD5E1] rounded-xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#091426] text-xs">Tus Credenciales Personales de Acceso Seguro:</span>
                      <span className="text-[10px] bg-[#091426] text-white px-2 py-0.5 rounded-full font-bold">Uso Individual</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-white p-2 rounded-lg border border-[#DCE9FF]">
                        <span className="text-[10px] text-[#75777D] block">Usuario:</span>
                        <span className="font-mono font-bold text-[#091426] truncate block">{previewEmployee.email}</span>
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-[#DCE9FF]">
                        <span className="text-[10px] text-[#75777D] block">Contraseña Genérica:</span>
                        <span className="font-mono font-bold text-[#091426] truncate block">{previewEmployee.tempPassword || 'Aura-2024#Temp'}</span>
                      </div>
                    </div>

                    <div className="bg-white p-2.5 rounded-lg border border-[#FFDBCF] flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-[#75777D] block">Token Criptográfico Único (Anti-Duplicidad):</span>
                        <span className="font-mono font-bold text-[#D9531E] text-xs">{previewEmployee.uniqueSurveyToken}</span>
                      </div>
                      <span className="text-[10px] text-[#10B981] font-bold bg-[#ECFDF5] px-2 py-1 rounded">
                        1 solo uso
                      </span>
                    </div>
                  </div>

                  <div className="text-center py-2">
                    <button
                      onClick={() => {
                        onClose();
                        onOpenSurveyWithToken(previewEmployee.uniqueSurveyToken);
                      }}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D9531E] hover:bg-[#C24412] text-white font-bold text-xs shadow-md transition-all"
                    >
                      <span>Ingresar y Responder Encuesta</span>
                      <ExternalLink className="w-4 h-4" />
                    </button>
                    <p className="text-[10px] text-[#75777D] mt-2">
                      El enlace caduca en 14 días. Las respuestas son 100% anónimas y no revelan tu identidad.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
