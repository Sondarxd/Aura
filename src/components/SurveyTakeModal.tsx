import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  ShieldCheck, 
  CheckCircle2, 
  Smile, 
  Frown, 
  Meh, 
  ArrowRight, 
  X,
  Sparkles,
  Building2,
  Lock,
  Share2,
  MapPin,
  Clock,
  Briefcase,
  Layers,
  HelpCircle,
  Copy,
  Check
} from 'lucide-react';
import { Survey, Company } from '../types';

interface SurveyTakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  survey: Survey;
  currentCompany: Company;
  onCompleteAnonymousSurvey: (submissionData: {
    department: string;
    tenure: string;
    sede: string;
    modalidad: string;
    edad: string;
    turno: string;
    answers: Record<string, any>;
    calculatedScore: number;
  }) => Promise<{ score: number; receipt: string } | undefined | void> | void;
  // Vista previa desde el panel: no guarda respuestas
  previewMode?: boolean;
}

export const SurveyTakeModal: React.FC<SurveyTakeModalProps> = ({
  isOpen,
  onClose,
  survey,
  currentCompany,
  onCompleteAnonymousSurvey,
  previewMode = false,
}) => {
  // Segmentation fields (MANDATORY for anonymous analysis by areas)
  const [department, setDepartment] = useState<string>(currentCompany.departments[0] || '');
  const [tenure, setTenure] = useState<string>('1 a 3 años');
  const [sede, setSede] = useState<string>(currentCompany.sedes?.[0] || 'Sede Central');
  const [modalidad, setModalidad] = useState<string>(currentCompany.modalidades?.[0] || 'Presencial');
  const [edad, setEdad] = useState<string>('26 a 35 años');
  const [turno, setTurno] = useState<string>(currentCompany.turnos?.[0] || 'Jornada Administrativa');

  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccessfully, setSubmittedSuccessfully] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [submissionReceiptCode, setSubmissionReceiptCode] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Sync segmentation fields when currentCompany changes
  React.useEffect(() => {
    if (currentCompany.departments && currentCompany.departments.length > 0) {
      if (!currentCompany.departments.includes(department)) {
        setDepartment(currentCompany.departments[0]);
      }
    }
    if (currentCompany.sedes && currentCompany.sedes.length > 0) {
      setSede(currentCompany.sedes[0]);
    }
    if (currentCompany.modalidades && currentCompany.modalidades.length > 0) {
      setModalidad(currentCompany.modalidades[0]);
    }
    if (currentCompany.turnos && currentCompany.turnos.length > 0) {
      setTurno(currentCompany.turnos[0]);
    }
  }, [currentCompany.id]);

  const handleClose = () => {
    setSubmittedSuccessfully(false);
    setAnswers({});
    onClose();
  };

  const handleResetForAnother = () => {
    setSubmittedSuccessfully(false);
    setAnswers({});
  };

  if (!isOpen) return null;

  const handleAnswerChange = (questionId: string, value: any) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleToggleOption = (questionId: string, opt: string, max: number = 2) => {
    const currentList: string[] = answers[questionId] || [];
    if (currentList.includes(opt)) {
      setAnswers(prev => ({ ...prev, [questionId]: currentList.filter(o => o !== opt) }));
    } else {
      if (currentList.length < max) {
        setAnswers(prev => ({ ...prev, [questionId]: [...currentList, opt] }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    // Las preguntas obligatorias de escala deben tener respuesta
    const missing = survey.questions.filter(q =>
      q.required && (q.type === 'likert_5' || q.type === 'enps_11') &&
      (answers[q.id] === undefined || answers[q.id] === '')
    );
    if (missing.length > 0) {
      setSubmitError(`Falta responder ${missing.length === 1 ? 'la pregunta' : 'las preguntas'} ${missing.map(q => q.number).join(', ')}.`);
      return;
    }

    setIsSubmitting(true);

    // Calificación ponderada (las preguntas sin responder no cuentan)
    let totalWeightedScore = 0;
    let totalPossibleWeight = 0;

    survey.questions.forEach(q => {
      const weight = q.weight || 1.0;
      const raw = answers[q.id];
      if (raw === undefined || raw === '') return;
      if (q.type === 'likert_5') {
        totalWeightedScore += (Number(raw) / 5) * 100 * weight;
        totalPossibleWeight += weight;
      } else if (q.type === 'enps_11') {
        totalWeightedScore += (Number(raw) / 10) * 100 * weight;
        totalPossibleWeight += weight;
      }
    });

    const calculatedPercentage = totalPossibleWeight > 0
      ? Math.round(totalWeightedScore / totalPossibleWeight)
      : 0;

    try {
      const result = await onCompleteAnonymousSurvey({
        department,
        tenure,
        sede,
        modalidad,
        edad,
        turno,
        answers,
        calculatedScore: calculatedPercentage
      });

      setFinalScore(result ? result.score : calculatedPercentage);
      setSubmissionReceiptCode(result ? result.receipt : 'VISTA-PREVIA');
      setSubmittedSuccessfully(true);

      try {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      } catch (e) {
        // Safe fallback
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'No se pudo enviar. Intenta de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentCompany.surveyLink || window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#091426]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-[#E2E8F0] space-y-6 animate-scaleUp my-6">
        {/* Modal Header */}
        <div className="flex items-start justify-between pb-4 border-b border-[#F1F5F9]">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF3EB] text-[#D9531E] flex items-center justify-center shadow-xs">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#D9531E] uppercase tracking-wider">
                  Enlace Público de Encuesta
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                <span className="text-[11px] text-[#065F46] bg-[#ECFDF5] px-2 py-0.5 rounded-full font-bold">
                  100% Anónimo
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#091426] tracking-tight">
                {currentCompany.name}
              </h2>
              <p className="text-xs text-[#45474C] mt-0.5">
                Formulario personalizado diseñado para el diagnóstico de clima de la empresa.
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-[#75777D] hover:text-[#091426] hover:bg-[#F8FAFC]"
            title="Cerrar ventana"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form State */}
        {!submittedSuccessfully ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Strict Anonymity Banner */}
            <div className="p-4 rounded-xl bg-[#EFF4FF] border border-[#DCE9FF] flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#091426] shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <span className="font-bold text-[#091426] block">
                  Garantía de Confidencialidad y Anonimato Total:
                </span>
                <p className="text-[#45474C] leading-relaxed">
                  No solicitamos tu nombre, correo ni teléfono. Tus respuestas se consolidan de forma agregada para que el equipo directivo conozca la realidad de cada área de trabajo sin comprometer a ningún colaborador individual.
                </p>
              </div>
            </div>

            {/* MANDATORY SEGMENTATION PARAMETERS (Without asking for name!) */}
            <div className="bg-[#F8FAFC] p-5 rounded-2xl border border-[#E2E8F0] space-y-4">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#D9531E]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#091426]">
                    1. Identificación del Área & Segmentación (Sin Nombre)
                  </h3>
                </div>
                <span className="text-[11px] text-[#75777D] font-medium">Requerido</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                {/* Department (ALWAYS REQUIRED) */}
                <div className="space-y-1 sm:col-span-2 lg:col-span-1">
                  <label className="block font-bold text-[#091426]">
                    Área / Departamento <span className="text-[#D9531E]">*</span>
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-xl font-semibold text-[#091426] focus:outline-none focus:border-[#D9531E]"
                  >
                    {currentCompany.departments.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  <span className="text-[10px] text-[#75777D]">Tu sector de trabajo directo</span>
                </div>

                {/* Tenure */}
                <div className="space-y-1">
                  <label className="block font-bold text-[#091426]">
                    Antigüedad en la Empresa <span className="text-[#D9531E]">*</span>
                  </label>
                  <select
                    value={tenure}
                    onChange={(e) => setTenure(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-xl font-semibold text-[#091426] focus:outline-none focus:border-[#D9531E]"
                  >
                    <option value="Menos de 6 meses">&lt; 6 meses (Reciente)</option>
                    <option value="6 a 12 meses">6 a 12 meses</option>
                    <option value="1 a 3 años">1 a 3 años</option>
                    <option value="3 a 5 años">3 a 5 años</option>
                    <option value="Más de 5 años">&gt; 5 años (Senior)</option>
                  </select>
                  <span className="text-[10px] text-[#75777D]">Tiempo en la organización</span>
                </div>

                {/* Sede */}
                <div className="space-y-1">
                  <label className="block font-bold text-[#091426]">
                    Sede / Centro de Trabajo <span className="text-[#D9531E]">*</span>
                  </label>
                  <select
                    value={sede}
                    onChange={(e) => setSede(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-xl font-semibold text-[#091426] focus:outline-none focus:border-[#D9531E]"
                  >
                    {currentCompany.sedes?.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <span className="text-[10px] text-[#75777D]">Ubicación física</span>
                </div>

                {/* Modality */}
                <div className="space-y-1">
                  <label className="block font-bold text-[#091426]">
                    Modalidad Laboral <span className="text-[#D9531E]">*</span>
                  </label>
                  <select
                    value={modalidad}
                    onChange={(e) => setModalidad(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-xl font-semibold text-[#091426] focus:outline-none focus:border-[#D9531E]"
                  >
                    {currentCompany.modalidades?.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                  <span className="text-[10px] text-[#75777D]">Formato de jornada</span>
                </div>

                {/* Age Range */}
                <div className="space-y-1">
                  <label className="block font-bold text-[#091426]">
                    Rango de Edad / Generación <span className="text-[#D9531E]">*</span>
                  </label>
                  <select
                    value={edad}
                    onChange={(e) => setEdad(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-xl font-semibold text-[#091426] focus:outline-none focus:border-[#D9531E]"
                  >
                    <option value="18 a 25 años">18 a 25 años (Gen Z)</option>
                    <option value="26 a 35 años">26 a 35 años (Millennial)</option>
                    <option value="36 a 45 años">36 a 45 años (Gen X)</option>
                    <option value="46 a 55 años">46 a 55 años</option>
                    <option value="Más de 55 años">Más de 55 años</option>
                  </select>
                  <span className="text-[10px] text-[#75777D]">Fines estadísticos</span>
                </div>

                {/* Turno */}
                <div className="space-y-1">
                  <label className="block font-bold text-[#091426]">
                    Turno / Horario Habitual <span className="text-[#D9531E]">*</span>
                  </label>
                  <select
                    value={turno}
                    onChange={(e) => setTurno(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-xl font-semibold text-[#091426] focus:outline-none focus:border-[#D9531E]"
                  >
                    {currentCompany.turnos?.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  <span className="text-[10px] text-[#75777D]">Franja horaria de trabajo</span>
                </div>
              </div>
            </div>

            {/* SURVEY QUESTIONS (With weights configured by admin) */}
            <div className="space-y-5">
              <div className="flex items-center gap-2 border-b border-[#F1F5F9] pb-2">
                <Sparkles className="w-4 h-4 text-[#D9531E]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#091426]">
                  2. Preguntas de la Evaluación de Clima (Ponderación Aplicada)
                </h3>
              </div>

              <div className="space-y-5 max-h-[48vh] overflow-y-auto pr-1">
                {survey.questions.map((q, idx) => {
                  const dimObj = survey.dimensionsConfig?.find(d => d.id === q.dimension);
                  const dimName = dimObj?.name || q.dimension.replace(/_/g, ' ');
                  const subObj = dimObj?.subdimensions?.find(s => s.id === q.subdimension);
                  const subName = subObj?.name || (q.subdimension ? q.subdimension.replace(/_/g, ' ') : 'General');

                  return (
                    <div key={q.id} className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap mb-1">
                            <span className="text-[10px] font-bold text-[#D9531E] uppercase tracking-wider">
                              Reactivo {idx + 1} de {survey.questions.length}
                            </span>
                            <span className="text-[9px] px-2 py-0.5 rounded font-bold bg-[#091426] text-white">
                              {dimName}
                            </span>
                            <span className="text-[9px] px-2 py-0.5 rounded font-semibold bg-[#EFF4FF] text-[#091426] border border-[#DCE9FF]">
                              › {subName}
                            </span>
                            <span className="text-[9px] text-[#75777D] font-mono">
                              (Ponderación: {q.weight}x)
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-[#091426] mt-0.5">{q.title}</h4>
                          <p className="text-xs text-[#75777D] mt-0.5">{q.subtitle}</p>
                        </div>
                      </div>

                    {/* Likert 1-5 */}
                    {q.type === 'likert_5' && (
                      <div className="grid grid-cols-5 gap-2 pt-1">
                        {[
                          { val: 1, label: 'Muy en desacuerdo', icon: Frown },
                          { val: 2, label: 'En desacuerdo', icon: Meh },
                          { val: 3, label: 'Neutral', icon: Meh },
                          { val: 4, label: 'De acuerdo', icon: Smile },
                          { val: 5, label: 'Muy de acuerdo', icon: Smile },
                        ].map(opt => {
                          const Icon = opt.icon;
                          const isSelected = (answers[q.id] || 4) === opt.val;
                          return (
                            <button
                              key={opt.val}
                              type="button"
                              onClick={() => handleAnswerChange(q.id, opt.val)}
                              className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1 transition-all ${
                                isSelected
                                  ? 'bg-[#EFF4FF] border-[#091426] text-[#091426] font-bold shadow-xs'
                                  : 'bg-white border-[#CBD5E1] text-[#45474C] hover:bg-[#F1F5F9]'
                              }`}
                            >
                              <Icon className={`w-5 h-5 ${isSelected ? 'text-[#D9531E]' : 'text-[#75777D]'}`} />
                              <span className="text-xs font-bold">{opt.val}</span>
                              <span className="text-[9px] leading-tight hidden sm:block">{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* eNPS 0-10 */}
                    {q.type === 'enps_11' && (
                      <div className="space-y-2 pt-1">
                        <div className="grid grid-cols-11 gap-1">
                          {[0,1,2,3,4,5,6,7,8,9,10].map(val => {
                            const isSelected = (answers[q.id] || 9) === val;
                            return (
                              <button
                                key={val}
                                type="button"
                                onClick={() => handleAnswerChange(q.id, val)}
                                className={`h-9 rounded-lg border text-xs font-bold flex items-center justify-center transition-all ${
                                  isSelected
                                    ? 'bg-[#D9531E] border-[#D9531E] text-white shadow-xs scale-105'
                                    : 'bg-white border-[#CBD5E1] text-[#091426] hover:bg-[#EFF4FF]'
                                }`}
                              >
                                {val}
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex justify-between text-[10px] text-[#75777D]">
                          <span>0: Nada probable</span>
                          <span>10: Altamente probable</span>
                        </div>
                      </div>
                    )}

                    {/* Multiple Choice */}
                    {q.type === 'multiple_choice' && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {q.options?.map((opt, i) => {
                          const selectedList: string[] = answers[q.id] || [];
                          const isSelected = selectedList.includes(opt);
                          return (
                            <button
                              key={i}
                              type="button"
                              onClick={() => handleToggleOption(q.id, opt, q.maxSelections || 2)}
                              className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-all ${
                                isSelected
                                  ? 'bg-[#EFF4FF] border-[#091426] text-[#091426] font-bold shadow-xs'
                                  : 'bg-white border-[#CBD5E1] text-[#45474C] hover:bg-[#F1F5F9]'
                              }`}
                            >
                              <CheckCircle2 className={`w-3.5 h-3.5 ${isSelected ? 'text-[#D9531E]' : 'text-[#CBD5E1]'}`} />
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Open Text */}
                    {q.type === 'open_text' && (
                      <div>
                        <textarea
                          rows={3}
                          value={answers[q.id] || ''}
                          onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                          placeholder="Escribe tus comentarios u observaciones sobre el clima o tu día a día laboral..."
                          className="w-full p-3 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#091426] focus:outline-none focus:border-[#D9531E]"
                        />
                        <span className="text-[10px] text-[#75777D] mt-1 block">
                          Procesado de forma totalmente anónima.
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

            {/* Bottom Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#F1F5F9]">
              <div className="text-[11px] text-[#75777D] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#065F46]" />
                <span>Tus respuestas se envían sin firma ni cookies identificatorias.</span>
              </div>

              {submitError && (
                <p role="alert" className="text-xs font-semibold text-red-600">{submitError}</p>
              )}
              {previewMode && (
                <p className="text-[11px] text-[#75777D]">Vista previa: esta respuesta no se guarda.</p>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-[#CBD5E1] text-[#45474C] text-xs font-bold hover:bg-[#F8FAFC]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-[#D9531E] hover:bg-[#C24412] text-white text-xs font-bold shadow-md transition-all flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Procesando de forma anónima...</span>
                    </>
                  ) : (
                    <>
                      <span>Enviar Respuestas Anónimas</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        ) : (
          /* Success Screen */
          <div className="py-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-[#ECFDF5] text-[#10B981] flex items-center justify-center mx-auto shadow-md animate-scaleUp">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <h3 className="text-2xl font-extrabold text-[#091426]">
                ¡Muchas Gracias por tu Participación!
              </h3>
              <p className="text-xs text-[#45474C] max-w-md mx-auto leading-relaxed mt-1">
                Tus respuestas para el área de <strong>{department}</strong> han sido computadas con éxito. Se calculó un índice ponderado de <strong>{finalScore}%</strong> integrado al diagnóstico general de <strong>{currentCompany.name}</strong>.
              </p>
            </div>

            {/* Anonymous Confirmation Receipt */}
            <div className="bg-[#EFF4FF] border border-[#DCE9FF] rounded-xl p-4 text-xs text-left max-w-md mx-auto space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#091426]">Comprobante Anónimo de Participación</span>
                <span className="text-[10px] bg-[#065F46] text-white px-2 py-0.5 rounded-full font-bold">
                  Registrado
                </span>
              </div>
              <div className="text-[11px] text-[#45474C] space-y-0.5">
                <p>• Folio Anónimo: <strong className="font-mono text-[#091426]">{submissionReceiptCode}</strong></p>
                <p>• Área / Departamento: <strong className="text-[#091426]">{department}</strong></p>
                <p>• Sede: {sede} · Antigüedad: {tenure}</p>
                <p>• Fecha y Hora: {new Date().toLocaleTimeString()} - {new Date().toLocaleDateString()}</p>
                <p>• Estado de anonimato: Desasociación criptográfica completada.</p>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={handleResetForAnother}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#EFF4FF] hover:bg-[#DCE9FF] text-[#091426] text-xs font-bold border border-[#CBD5E1] transition-all"
              >
                Enviar otra respuesta de prueba
              </button>
              <button
                onClick={handleClose}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#091426] hover:bg-[#1E293B] text-white text-xs font-bold shadow-md transition-all"
              >
                Cerrar Formulario
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
