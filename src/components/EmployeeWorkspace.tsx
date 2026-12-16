import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  Smile, 
  Frown, 
  Meh, 
  Award, 
  Heart, 
  MessageSquare, 
  Send, 
  Clock, 
  KeyRound, 
  CheckCircle2, 
  Sparkles, 
  Target, 
  Calendar, 
  UserCheck, 
  Share2, 
  Plus
} from 'lucide-react';
import { Employee, Survey, RecognitionKudo, Company } from '../types';

interface EmployeeWorkspaceProps {
  currentUser: Employee;
  employees: Employee[];
  currentCompany: Company;
  survey: Survey;
  kudos: RecognitionKudo[];
  onOpenSurvey: (token: string) => void;
  onAddKudo: (kudo: Omit<RecognitionKudo, 'id' | 'timestamp' | 'likes' | 'commentsCount'>) => void;
  onLikeKudo: (id: string) => void;
  onUpdateMood: (mood: string) => void;
}

export const EmployeeWorkspace: React.FC<EmployeeWorkspaceProps> = ({
  currentUser,
  employees,
  currentCompany,
  survey,
  kudos,
  onOpenSurvey,
  onAddKudo,
  onLikeKudo,
  onUpdateMood,
}) => {
  const [selectedMood, setSelectedMood] = useState<string>(currentUser.dailyMood || 'Excelente');
  const [showKudoModal, setShowKudoModal] = useState(false);
  const [kudoToName, setKudoToName] = useState<string>(employees[1]?.name || 'Rodrigo Silva');
  const [kudoBadge, setKudoBadge] = useState('Innovación y Empatía');
  const [kudoMessage, setKudoMessage] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const moods = [
    { label: 'Increíble', emoji: '🤩', color: '#10B981' },
    { label: 'Excelente', emoji: '😊', color: '#10B981' },
    { label: 'Bien', emoji: '🙂', color: '#091426' },
    { label: 'Neutral', emoji: '😐', color: '#75777D' },
    { label: 'Agotado', emoji: '😴', color: '#D9531E' },
  ];

  const handleMoodSelect = (mood: string) => {
    setSelectedMood(mood);
    onUpdateMood(mood);
    setToastMessage(`Estado de ánimo registrado: ${mood}`);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleSendKudo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kudoMessage.trim()) return;

    onAddKudo({
      fromName: currentUser.name,
      fromRole: currentUser.roleTitle,
      fromAvatar: currentUser.avatar,
      toName: kudoToName,
      toRole: employees.find(e => e.name === kudoToName)?.roleTitle || 'Colaborador',
      badge: kudoBadge,
      badgeColor: '#D9531E',
      message: `"${kudoMessage.trim()}"`,
    });

    try {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
    } catch (err) {}

    setShowKudoModal(false);
    setKudoMessage('');
    setToastMessage(`¡Reconocimiento enviado con éxito a ${kudoToName}!`);
    setTimeout(() => setToastMessage(null), 2500);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 bg-[#091426] text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-semibold border border-white/10 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* User Welcome Banner */}
      <div className="bg-gradient-to-r from-[#091426] via-[#162947] to-[#091426] rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-[#D9531E]/20 to-transparent pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            {currentUser.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-16 h-16 rounded-full object-cover ring-4 ring-white/10 shadow-lg"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#D9531E] text-white font-extrabold text-xl flex items-center justify-center ring-4 ring-white/10">
                {currentUser.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#CBD5E1] font-semibold">Espacio de Colaborador</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                <span className="text-xs text-[#10B981] font-bold">{currentCompany.name}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5">
                ¡Hola de nuevo, {currentUser.name}!
              </h1>
              <p className="text-xs text-[#94A3B8] mt-1">
                {currentUser.roleTitle} · {currentUser.department} · Manager: {currentUser.manager}
              </p>
            </div>
          </div>

          {/* User Credentials Pill Box */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[11px] text-[#CBD5E1] flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-[#FFDBCF]" />
                Token Personal de Encuesta:
              </span>
              <span className="font-mono font-bold text-white bg-white/10 px-2 py-0.5 rounded">
                {currentUser.uniqueSurveyToken}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
              <span>Estado de Encuesta:</span>
              <span className={`font-bold ${currentUser.surveyCompleted ? 'text-[#10B981]' : 'text-[#FFDBCF]'}`}>
                {currentUser.surveyCompleted ? 'Respondida ✓' : 'Pendiente'}
              </span>
            </div>
          </div>
        </div>

        {/* Daily Mood Check-in Bar */}
        <div className="mt-6 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs">
            <Sparkles className="w-4 h-4 text-[#D9531E]" />
            <span className="font-semibold text-white">Pulso de Ánimo Diario:</span>
            <span className="text-white/70">¿Cómo te sientes hoy para iniciar la jornada?</span>
          </div>

          <div className="flex items-center gap-2">
            {moods.map(m => (
              <button
                key={m.label}
                onClick={() => handleMoodSelect(m.label)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  selectedMood === m.label
                    ? 'bg-white text-[#091426] shadow-md scale-105'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                <span>{m.emoji}</span>
                <span className="hidden md:inline">{m.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Pending Survey Banner */}
      {!currentUser.surveyCompleted ? (
        <div className="bg-[#FFF3EB] border border-[#FFDBCF] rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#D9531E] text-white flex items-center justify-center shrink-0 shadow-md">
              <KeyRound className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#FFDBCF] text-[#822700] text-[10px] font-bold uppercase">
                  Encuesta Activa Pendiente
                </span>
                <span className="text-xs text-[#75777D]">Estimado: ~3.5 min</span>
              </div>
              <h3 className="text-base font-bold text-[#091426] mt-1">
                {survey.title}
              </h3>
              <p className="text-xs text-[#45474C] mt-0.5">
                Tu participación es 100% anónima gracias a tu Token único irreversible. Ayuda a tu equipo a mejorar el clima laboral.
              </p>
            </div>
          </div>

          <button
            onClick={() => onOpenSurvey(currentUser.uniqueSurveyToken)}
            className="px-6 py-3 rounded-xl bg-[#D9531E] hover:bg-[#C24412] text-white text-xs font-bold shadow-md transition-all shrink-0 flex items-center gap-2"
          >
            <span>Responder Encuesta Ahora</span>
            <span>→</span>
          </button>
        </div>
      ) : (
        <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl p-4 shadow-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#10B981] shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-[#065F46]">Encuesta de Clima Q3 Completada</h4>
              <p className="text-[11px] text-[#065F46]/80">
                Tu voto anónimo ya fue procesado y sumado al cálculo de porcentaje general de {currentCompany.name}. ¡Gracias por tu compromiso!
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-white text-[#065F46] text-xs font-bold shrink-0 border border-[#A7F3D0]">
            Voto Verificado
          </span>
        </div>
      )}

      {/* Main Two Columns: Recognition Feed & Goals/Development */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Wall of Recognition / Kudos (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-[#D9531E]" />
              <h3 className="text-xl font-bold text-[#091426]">
                Muro de Reconocimientos & Kudos
              </h3>
            </div>
            <button
              onClick={() => setShowKudoModal(true)}
              className="px-3.5 py-1.5 rounded-lg bg-[#D9531E] hover:bg-[#C24412] text-white text-xs font-bold shadow-xs transition-all flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Enviar Kudo</span>
            </button>
          </div>

          <div className="space-y-4">
            {kudos.map(k => (
              <div key={k.id} className="bg-white rounded-xl p-5 border border-[#E2E8F0] shadow-xs space-y-4">
                {/* Header of kudo */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={k.fromAvatar}
                      alt={k.fromName}
                      className="w-10 h-10 rounded-full object-cover shadow-xs"
                    />
                    <div>
                      <div className="flex items-center gap-1 text-xs">
                        <strong className="text-[#091426]">{k.fromName}</strong>
                        <span className="text-[#75777D]">reconoció a</span>
                        <strong className="text-[#D9531E]">{k.toName}</strong>
                      </div>
                      <span className="text-[11px] text-[#75777D]">{k.timestamp}</span>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full bg-[#FFF3EB] text-[#D9531E] text-xs font-bold border border-[#FFDBCF]">
                    {k.badge}
                  </span>
                </div>

                {/* Message */}
                <p className="text-xs text-[#0B1C30] leading-relaxed italic bg-[#F8FAFC] p-3 rounded-lg border border-[#F1F5F9]">
                  {k.message}
                </p>

                {/* Footer Reactions */}
                <div className="flex items-center justify-between pt-1 text-xs text-[#75777D]">
                  <button
                    onClick={() => onLikeKudo(k.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                      k.likedByCurrentUser ? 'bg-[#FFF3EB] text-[#D9531E] font-bold' : 'hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${k.likedByCurrentUser ? 'fill-[#D9531E]' : ''}`} />
                    <span>{k.likes} Kudos</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4" />
                    <span>{k.commentsCount} comentarios</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Goals & Development Next Steps (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-[#091426]">
              Metas y Próximos Pasos
            </h3>
            <span className="text-xs font-bold text-[#10B981]">Q3 en Curso</span>
          </div>

          {/* Goal Progress Ring Card */}
          <div className="bg-white p-6 rounded-xl border border-[#E2E8F0] shadow-xs flex items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#75777D]">
                Progreso de Objetivos Trimestrales
              </span>
              <h4 className="text-lg font-bold text-[#091426] mt-1">85% Completado</h4>
              <p className="text-xs text-[#45474C] mt-0.5">
                4 de 5 metas alcanzadas antes de la revisión quincenal con Carlos Mendoza.
              </p>
            </div>

            {/* Circular Progress SVG */}
            <div className="relative w-18 h-18 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-[#EFF4FF]"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-[#D9531E]"
                  strokeDasharray="85, 100"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute font-bold text-xs text-[#091426]">85%</span>
            </div>
          </div>

          {/* Upcoming Agenda Items */}
          <div className="bg-white p-6 rounded-xl border border-[#E2E8F0] shadow-xs space-y-4">
            <span className="text-xs font-bold text-[#091426] block">
              Próximos Check-ins Agendados
            </span>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#EFF4FF] flex items-center justify-center text-[#091426] font-bold shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#091426]">Revisión de Clima y 1:1</span>
                    <span className="text-[10px] text-[#75777D]">Viernes, 11:00 AM</span>
                  </div>
                  <p className="text-[11px] text-[#45474C] mt-0.5">Con Carlos Mendoza (VP Engineering)</p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#FFF3EB] flex items-center justify-center text-[#D9531E] font-bold shrink-0">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#091426]">Workshop de Cultura y Squad</span>
                    <span className="text-[10px] text-[#75777D]">Próx. Martes</span>
                  </div>
                  <p className="text-[11px] text-[#45474C] mt-0.5">Alineación de iniciativas de bienestar</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Send Kudo Modal */}
      {showKudoModal && (
        <div className="fixed inset-0 z-50 bg-[#091426]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E2E8F0] space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between pb-2 border-b border-[#F1F5F9]">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#D9531E]" />
                <h3 className="font-bold text-base text-[#091426]">Reconocer a un Compañero</h3>
              </div>
              <button
                onClick={() => setShowKudoModal(false)}
                className="text-[#75777D] hover:text-[#091426]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSendKudo} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#091426] mb-1">¿A quién deseas reconocer?</label>
                <select
                  value={kudoToName}
                  onChange={(e) => setKudoToName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-xs font-semibold focus:outline-none"
                >
                  {employees.filter(e => e.name !== currentUser.name).map(e => (
                    <option key={e.id} value={e.name}>
                      {e.name} — {e.roleTitle} ({e.department})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#091426] mb-1">Insignia / Valor Destacado</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    'Innovación y Empatía',
                    'Espíritu de Equipo',
                    'Mentoría y Calidez',
                    'Liderazgo Ejemplar'
                  ].map(b => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setKudoBadge(b)}
                      className={`p-2 rounded-lg border text-center font-bold text-[11px] transition-colors ${
                        kudoBadge === b 
                          ? 'bg-[#D9531E] border-[#D9531E] text-white shadow-xs' 
                          : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#45474C]'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#091426] mb-1">Mensaje de Agradecimiento *</label>
                <textarea
                  rows={3}
                  required
                  value={kudoMessage}
                  onChange={(e) => setKudoMessage(e.target.value)}
                  placeholder="Ej: ¡Muchas gracias por tu apoyo resolviendo la incidencia del cliente hoy, demostraste gran serenidad y compañerismo!"
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-xs focus:bg-white focus:outline-none focus:border-[#D9531E]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowKudoModal(false)}
                  className="px-3.5 py-2 rounded-lg border border-[#CBD5E1] text-[#75777D]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#D9531E] hover:bg-[#C24412] text-white font-bold shadow-md transition-colors"
                >
                  Publicar en el Muro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
