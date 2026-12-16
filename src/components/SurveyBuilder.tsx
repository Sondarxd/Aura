import React, { useState } from 'react';
import { 
  FileText, 
  Send, 
  Eye, 
  Save, 
  Plus, 
  CheckCircle2, 
  ShieldCheck, 
  Lock, 
  Clock, 
  Calendar, 
  TrendingUp, 
  Sparkles, 
  Sliders, 
  Trash2,
  HelpCircle,
  GripVertical,
  Layers,
  FolderTree,
  Tag,
  Check,
  X,
  ExternalLink,
  ChevronRight,
  Info,
  Pencil
} from 'lucide-react';
import { Survey, SurveyQuestion, Company, QuestionType, DimensionDefinition, SubdimensionDefinition } from '../types';

interface SurveyBuilderProps {
  currentCompany: Company;
  survey: Survey;
  onUpdateSurvey: (updated: Survey) => void;
  onPublishAndSend?: () => void;
  onPreviewSurvey?: () => void;
  isClientReadOnly?: boolean;
}

export const SurveyBuilder: React.FC<SurveyBuilderProps> = ({
  currentCompany,
  survey,
  onUpdateSurvey,
  onPublishAndSend,
  onPreviewSurvey,
  isClientReadOnly = false,
}) => {
  const [activeTab, setActiveTab] = useState<'questions' | 'dimensions'>('questions');
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>(survey.questions[0]?.id || '');
  const [showAddQuestionModal, setShowAddQuestionModal] = useState(false);
  const [showAddDimensionModal, setShowAddDimensionModal] = useState(false);
  const [showAddSubdimensionModal, setShowAddSubdimensionModal] = useState(false);
  const [targetDimensionIdForSub, setTargetDimensionIdForSub] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // New question draft
  const [newQTitle, setNewQTitle] = useState('');
  const [newQSubtitle, setNewQSubtitle] = useState('');
  const [newQType, setNewQType] = useState<QuestionType>('likert_5');
  const [newQDimension, setNewQDimension] = useState<string>(survey.dimensionsConfig?.[0]?.id || 'medio_ambiente');
  const [newQSubdimension, setNewQSubdimension] = useState<string>(survey.dimensionsConfig?.[0]?.subdimensions?.[0]?.id || 'reciclaje');
  const [newQWeight, setNewQWeight] = useState(1.5);

  // Edit question state
  const [showEditQuestionModal, setShowEditQuestionModal] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [editQTitle, setEditQTitle] = useState('');
  const [editQSubtitle, setEditQSubtitle] = useState('');
  const [editQType, setEditQType] = useState<QuestionType>('likert_5');
  const [editQDimension, setEditQDimension] = useState<string>('');
  const [editQSubdimension, setEditQSubdimension] = useState<string>('');
  const [editQWeight, setEditQWeight] = useState<number>(1.0);

  // New Dimension draft
  const [newDimName, setNewDimName] = useState('');
  const [newDimColor, setNewDimColor] = useState('#10B981');

  // New Subdimension draft
  const [newSubName, setNewSubName] = useState('');
  const [newSubDesc, setNewSubDesc] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const openEditQuestionModal = (q: SurveyQuestion) => {
    setEditingQuestionId(q.id);
    setEditQTitle(q.title);
    setEditQSubtitle(q.subtitle || '');
    setEditQType(q.type);
    setEditQDimension(q.dimension);
    setEditQSubdimension(q.subdimension);
    setEditQWeight(q.weight);
    setShowEditQuestionModal(true);
  };

  const handleSaveQuestionEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestionId || !editQTitle.trim()) return;

    const updatedQuestions = survey.questions.map(q => {
      if (q.id === editingQuestionId) {
        return {
          ...q,
          title: editQTitle.trim(),
          subtitle: editQSubtitle.trim(),
          type: editQType,
          dimension: editQDimension,
          subdimension: editQSubdimension,
          weight: Number(editQWeight)
        };
      }
      return q;
    });

    onUpdateSurvey({
      ...survey,
      questions: updatedQuestions
    });

    setShowEditQuestionModal(false);
    setEditingQuestionId(null);
    showToast('Pregunta y parámetros actualizados correctamente');
  };

  const dimensions = survey.dimensionsConfig || [];

  // When selected dimension changes in question draft, update available subdimensions
  const currentDimObj = dimensions.find(d => d.id === newQDimension) || dimensions[0];
  const availableSubdimensions = currentDimObj?.subdimensions || [];

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQTitle) return;

    const newQuestion: SurveyQuestion = {
      id: `q-${Date.now()}`,
      number: String(survey.questions.length + 1).padStart(2, '0'),
      title: newQTitle,
      subtitle: newQSubtitle || 'Pregunta evaluativa con factor de ponderación asignado.',
      type: newQType,
      dimension: newQDimension,
      subdimension: newQSubdimension || (availableSubdimensions[0]?.id || 'general'),
      required: true,
      weight: Number(newQWeight),
      options: newQType === 'multiple_choice' ? [
        'Transporte público eficiente',
        'Contenedores de reciclaje suficientes',
        'Flexibilidad en horarios de llegada',
        'Respeto y colaboración del equipo'
      ] : undefined,
      maxSelections: newQType === 'multiple_choice' ? 2 : undefined
    };

    const updated = {
      ...survey,
      questions: [...survey.questions, newQuestion]
    };
    onUpdateSurvey(updated);
    setSelectedQuestionId(newQuestion.id);
    setShowAddQuestionModal(false);
    setNewQTitle('');
    setNewQSubtitle('');
    showToast('Pregunta y ponderación asociadas exitosamente a la subdimensión');
  };

  const handleDeleteQuestion = (id: string) => {
    if (survey.questions.length <= 1) {
      showToast('La encuesta debe tener al menos una pregunta');
      return;
    }
    const updated = {
      ...survey,
      questions: survey.questions.filter(q => q.id !== id).map((q, idx) => ({
        ...q,
        number: String(idx + 1).padStart(2, '0')
      }))
    };
    onUpdateSurvey(updated);
    if (selectedQuestionId === id) {
      setSelectedQuestionId(updated.questions[0]?.id || '');
    }
    showToast('Pregunta eliminada');
  };

  const handleUpdateQuestionWeight = (qId: string, weight: number) => {
    const updated = {
      ...survey,
      questions: survey.questions.map(q => q.id === qId ? { ...q, weight } : q)
    };
    onUpdateSurvey(updated);
    showToast(`Ponderación actualizada a ${weight}x`);
  };

  const handleAddDimension = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDimName.trim()) return;

    const id = newDimName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const newDim: DimensionDefinition = {
      id,
      name: newDimName.trim(),
      color: newDimColor,
      subdimensions: [
        { id: `${id}_general`, name: 'General & Evaluación', description: 'Aspectos generales de la dimensión' }
      ]
    };

    const updated = {
      ...survey,
      dimensionsConfig: [...dimensions, newDim]
    };
    onUpdateSurvey(updated);
    setShowAddDimensionModal(false);
    setNewDimName('');
    showToast(`Dimensión "${newDim.name}" creada con éxito`);
  };

  const handleAddSubdimension = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim() || !targetDimensionIdForSub) return;

    const subId = newSubName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const newSub: SubdimensionDefinition = {
      id: subId,
      name: newSubName.trim(),
      description: newSubDesc.trim() || undefined
    };

    const updated = {
      ...survey,
      dimensionsConfig: dimensions.map(d => {
        if (d.id === targetDimensionIdForSub) {
          return {
            ...d,
            subdimensions: [...d.subdimensions, newSub]
          };
        }
        return d;
      })
    };
    onUpdateSurvey(updated);
    setShowAddSubdimensionModal(false);
    setNewSubName('');
    setNewSubDesc('');
    showToast(`Subdimensión "${newSub.name}" agregada`);
  };

  // Helper to find dimension and subdimension labels
  const getDimensionInfo = (dimId: string) => {
    return dimensions.find(d => d.id === dimId) || { name: dimId, color: '#64748B', subdimensions: [] };
  };

  const getSubdimensionName = (dimId: string, subId: string) => {
    const dim = dimensions.find(d => d.id === dimId);
    const sub = dim?.subdimensions.find(s => s.id === subId);
    return sub?.name || subId;
  };

  const selectedQuestion = survey.questions.find(q => q.id === selectedQuestionId) || survey.questions[0];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Toast alert */}
      {toastMsg && (
        <div className="fixed top-20 right-8 z-50 bg-[#091426] text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-semibold border border-white/10 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#D9531E]" />
            <span className="text-xs font-bold text-[#D9531E] uppercase tracking-wider">
              {isClientReadOnly ? 'Cuestionario Corporativo (Solo Lectura)' : 'Formularios Ponderados & Dimensiones Jerárquicas'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#091426] tracking-tight">
            {isClientReadOnly ? 'Cuestionario de Evaluación y Dimensiones' : 'Diseñador de Formulario & Ponderación'}
          </h1>
          <p className="text-xs sm:text-sm text-[#45474C] mt-1">
            {isClientReadOnly 
              ? `Consulta las preguntas, dimensiones e indicadores evaluados en el diagnóstico de clima de ${currentCompany.name}.`
              : `Define las Dimensiones y Subdimensiones para computar los porcentajes de ${currentCompany.name}.`}
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={onPreviewSurvey}
            className="w-full sm:w-auto justify-center px-3.5 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] text-[#091426] border border-[#CBD5E1] text-xs font-bold shadow-xs transition-all flex items-center gap-1.5"
          >
            <Eye className="w-4 h-4 text-[#75777D]" />
            <span>Vista Previa del Formulario</span>
          </button>
        </div>
      </div>

      {isClientReadOnly && (
        <div className="p-4 rounded-2xl bg-[#EFF4FF] border border-[#DCE9FF] flex items-center gap-3 animate-fadeIn">
          <div className="w-9 h-9 rounded-xl bg-[#DCE9FF] text-[#091426] flex items-center justify-center shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div className="text-xs">
            <strong className="font-bold text-[#091426] block">Acceso de Consulta para Empresa:</strong>
            <span className="text-[#45474C]">
              Como usuario de cliente puedes visualizar la redacción de todas las preguntas, sus escalas de respuesta y ponderaciones. Por políticas de integridad estadística, la creación y modificación de preguntas solo puede ser gestionada por la consultoría Aura HR.
            </span>
          </div>
        </div>
      )}

      {/* Tabs navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-2">
        <button
          onClick={() => setActiveTab('questions')}
          className={`flex-1 sm:flex-initial justify-center px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeTab === 'questions'
              ? 'bg-[#091426] text-white shadow-xs'
              : 'text-[#45474C] hover:bg-[#F1F5F9]'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Preguntas Ponderadas ({survey.questions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('dimensions')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeTab === 'dimensions'
              ? 'bg-[#091426] text-white shadow-xs'
              : 'text-[#45474C] hover:bg-[#F1F5F9]'
          }`}
        >
          <FolderTree className="w-4 h-4" />
          <span>Dimensiones & Subdimensiones ({dimensions.length})</span>
        </button>
      </div>

      {/* VIEW 1: QUESTIONS & WEIGHTS */}
      {activeTab === 'questions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Questions List */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#091426] uppercase tracking-wider">
                Listado de Reactivos
              </span>
              {!isClientReadOnly && (
                <button
                  onClick={() => setShowAddQuestionModal(true)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#D9531E] hover:bg-[#C24412] text-white text-[11px] font-bold flex items-center gap-1 shadow-xs transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Añadir Pregunta</span>
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {survey.questions.map((q) => {
                const isSelected = q.id === selectedQuestionId;
                const dim = getDimensionInfo(q.dimension);
                const subName = getSubdimensionName(q.dimension, q.subdimension);

                return (
                  <div
                    key={q.id}
                    onClick={() => setSelectedQuestionId(q.id)}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-white border-[#091426] ring-2 ring-[#091426]/10 shadow-sm'
                        : 'bg-white border-[#E2E8F0] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded bg-[#091426] text-white">
                          #{q.number}
                        </span>
                        <span 
                          className="text-[10px] px-2 py-0.5 rounded-md font-bold text-white"
                          style={{ backgroundColor: dim.color || '#3B82F6' }}
                        >
                          {dim.name}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[#F1F5F9] text-[#091426] font-semibold">
                          › {subName}
                        </span>
                      </div>

                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#FFF3EB] text-[#D9531E] font-bold shrink-0">
                        {q.weight}x Peso
                      </span>
                    </div>

                    <p className="text-xs font-bold text-[#091426] line-clamp-2">
                      {q.title}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Selected Question Inspector & Ponderation Tuning */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs space-y-5">
            {selectedQuestion ? (
              <>
                <div className="flex items-start justify-between border-b border-[#F1F5F9] pb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-extrabold text-[#75777D]">
                        Reactivo #{selectedQuestion.number}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EFF4FF] text-[#091426] font-bold">
                        {selectedQuestion.type === 'likert_5' ? 'Escala Likert (1 a 5)' : selectedQuestion.type === 'enps_11' ? 'eNPS (0 a 10)' : 'Respuesta Abierta'}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-base text-[#091426]">
                      {selectedQuestion.title}
                    </h3>
                    <p className="text-xs text-[#75777D] mt-0.5">
                      {selectedQuestion.subtitle}
                    </p>
                  </div>

                  {!isClientReadOnly && (
                    <div className="flex items-center gap-1.5 shrink-0 ml-3">
                      <button
                        onClick={() => openEditQuestionModal(selectedQuestion)}
                        className="px-3 py-1.5 rounded-xl text-[#091426] bg-[#F8FAFC] hover:bg-[#EFF4FF] transition-colors border border-[#CBD5E1] flex items-center gap-1.5 text-xs font-bold"
                        title="Editar enunciado, dimensión o ponderación de esta pregunta"
                      >
                        <Pencil className="w-3.5 h-3.5 text-[#D9531E]" />
                        <span>Editar</span>
                      </button>
                      <button
                        onClick={() => handleDeleteQuestion(selectedQuestion.id)}
                        className="p-2 rounded-xl text-red-600 hover:bg-red-50 transition-colors border border-red-200"
                        title="Eliminar pregunta"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Dimension & Subdimension Assignment Banner */}
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                  <span className="text-[10px] font-bold text-[#75777D] uppercase tracking-wider block">
                    Jerarquía de Evaluación:
                  </span>
                  <div className="flex items-center gap-2 text-xs flex-wrap">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-[#CBD5E1]">
                      <span className="font-bold text-[#75777D]">Dimensión:</span>
                      <strong className="text-[#091426]">{getDimensionInfo(selectedQuestion.dimension).name}</strong>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-[#75777D]" />
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-[#CBD5E1]">
                      <span className="font-bold text-[#75777D]">Subdimensión:</span>
                      <strong className="text-[#D9531E]">
                        {getSubdimensionName(selectedQuestion.dimension, selectedQuestion.subdimension)}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* WEIGHT FACTOR TUNER */}
                <div className="p-4 rounded-xl bg-[#FFF3EB]/40 border border-[#FFDBCF] space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#091426] flex items-center gap-1">
                        <Sliders className="w-3.5 h-3.5 text-[#D9531E]" />
                        Factor de Ponderación para el Porcentaje Global:
                      </span>
                      <span className="text-[11px] text-[#45474C]">
                        {isClientReadOnly 
                          ? 'Ponderación asignada por auditoría metodológica (Solo Lectura)' 
                          : 'Afecta el peso de esta subdimensión en el cálculo final de la empresa'}
                      </span>
                    </div>
                    <span className="text-sm font-extrabold text-[#D9531E] bg-white px-2.5 py-1 rounded-lg border border-[#FFDBCF]">
                      {selectedQuestion.weight}x
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {[
                      { val: 1.0, label: '1.0x Estándar', desc: 'Impacto regular' },
                      { val: 1.5, label: '1.5x Relevante', desc: 'Mayor influencia' },
                      { val: 2.0, label: '2.0x Crítico', desc: 'Impacto prioritario' }
                    ].map((w) => (
                      <button
                        key={w.val}
                        disabled={isClientReadOnly}
                        onClick={() => !isClientReadOnly && handleUpdateQuestionWeight(selectedQuestion.id, w.val)}
                        className={`p-2.5 rounded-xl border text-center transition-all ${
                          isClientReadOnly ? 'cursor-default' : 'hover:scale-[1.02]'
                        } ${
                          selectedQuestion.weight === w.val
                            ? 'bg-[#D9531E] text-white border-[#D9531E] font-bold shadow-xs'
                            : 'bg-white text-[#091426] border-[#CBD5E1]'
                        }`}
                      >
                        <span className="block font-bold">{w.label}</span>
                        <span className={`text-[10px] block ${selectedQuestion.weight === w.val ? 'text-white/80' : 'text-[#75777D]'}`}>
                          {w.desc}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mock Visualizer of Question on Employee Mobile */}
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
                  <span className="text-[10px] font-bold text-[#75777D] uppercase tracking-wider block">
                    Cómo lo ve el colaborador en el enlace público:
                  </span>
                  
                  {selectedQuestion.type === 'likert_5' && (
                    <div className="grid grid-cols-5 gap-1.5 text-center">
                      {['Muy en desacuerdo', 'En desacuerdo', 'Neutral', 'De acuerdo', 'Totalmente de acuerdo'].map((opt, i) => (
                        <div key={opt} className="p-2 rounded-lg bg-white border border-[#CBD5E1] text-[10px]">
                          <span className="font-bold text-xs block text-[#091426]">{i + 1}</span>
                          <span className="text-[9px] text-[#75777D] leading-tight block mt-0.5">{opt}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedQuestion.type === 'enps_11' && (
                    <div className="grid grid-cols-11 gap-1 text-center">
                      {[...Array(11)].map((_, i) => (
                        <div key={i} className="p-1.5 rounded-lg bg-white border border-[#CBD5E1] text-[10px] font-bold">
                          {i}
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedQuestion.type === 'open_text' && (
                    <div className="p-2.5 rounded-lg bg-white border border-[#CBD5E1] text-[11px] text-[#75777D] italic">
                      "Campo de texto libre y confidencial con ofuscación por IA..."
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="p-12 text-center text-xs text-[#75777D]">
                Selecciona una pregunta a la izquierda para editar sus parámetros.
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: DIMENSIONS & SUBDIMENSIONS TREE */}
      {activeTab === 'dimensions' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base text-[#091426]">
                Estructura de Dimensiones & Subdimensiones
              </h3>
              <p className="text-xs text-[#75777D]">
                Agrupa las preguntas para analizar porcentajes por ámbito (ej. Medio Ambiente, Puntualidad) y sus métricas específicas (Reciclaje, Recorrido, etc.)
              </p>
            </div>

            {!isClientReadOnly && (
              <button
                onClick={() => setShowAddDimensionModal(true)}
                className="px-3.5 py-2 rounded-xl bg-[#091426] hover:bg-[#1E293B] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Nueva Dimensión</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {dimensions.map((dim) => {
              const questionsInDim = survey.questions.filter(q => q.dimension === dim.id);

              return (
                <div key={dim.id} className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-4">
                  {/* Dimension Top */}
                  <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="w-4 h-4 rounded-full" 
                        style={{ backgroundColor: dim.color || '#3B82F6' }}
                      />
                      <h4 className="font-extrabold text-sm text-[#091426]">
                        {dim.name}
                      </h4>
                    </div>

                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EFF4FF] text-[#091426] font-bold">
                      {questionsInDim.length} preguntas asignadas
                    </span>
                  </div>

                  {/* Subdimensions List */}
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[11px] text-[#75777D] uppercase">
                        Subdimensiones ({dim.subdimensions.length}):
                      </span>
                      {!isClientReadOnly && (
                        <button
                          onClick={() => {
                            setTargetDimensionIdForSub(dim.id);
                            setShowAddSubdimensionModal(true);
                          }}
                          className="text-[11px] font-bold text-[#D9531E] hover:underline flex items-center gap-0.5"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Añadir Subdimensión</span>
                        </button>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      {dim.subdimensions.map((sub) => {
                        const count = survey.questions.filter(q => q.dimension === dim.id && q.subdimension === sub.id).length;

                        return (
                          <div key={sub.id} className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
                            <div>
                              <span className="font-bold text-xs text-[#091426] block">
                                {sub.name}
                              </span>
                              {sub.description && (
                                <span className="text-[10px] text-[#75777D] block">
                                  {sub.description}
                                </span>
                              )}
                            </div>

                            <span className="text-[10px] px-2 py-0.5 rounded-md bg-white border border-[#CBD5E1] text-[#45474C] font-semibold">
                              {count} reactivos
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL: ADD QUESTION */}
      {showAddQuestionModal && (
        <div className="fixed inset-0 z-50 bg-[#091426]/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#E2E8F0] space-y-4 animate-scaleUp">
            <div className="flex items-start justify-between border-b border-[#F1F5F9] pb-3">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#D9531E]" />
                <h3 className="font-extrabold text-base text-[#091426]">
                  Añadir Pregunta Evaluativa
                </h3>
              </div>
              <button onClick={() => setShowAddQuestionModal(false)} className="text-[#75777D] hover:text-[#091426]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddQuestion} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#091426] mb-1">Enunciado de la Pregunta *</label>
                <textarea
                  required
                  rows={2}
                  value={newQTitle}
                  onChange={(e) => setNewQTitle(e.target.value)}
                  placeholder="Ej. ¿Consideras que la empresa fomenta activamente el reciclaje y separación de residuos?"
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl focus:outline-none font-semibold text-[#091426]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#091426] mb-1">Instrucción / Subtítulo</label>
                <input
                  type="text"
                  value={newQSubtitle}
                  onChange={(e) => setNewQSubtitle(e.target.value)}
                  placeholder="Instrucción aclaratoria para el colaborador..."
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl focus:outline-none"
                />
              </div>

              {/* HIERARCHICAL SELECTION: DIMENSION & SUBDIMENSION */}
              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#EFF4FF] border border-[#DCE9FF]">
                <div>
                  <label className="block font-bold text-[#091426] mb-1">Dimensión Principal</label>
                  <select
                    value={newQDimension}
                    onChange={(e) => {
                      setNewQDimension(e.target.value);
                      const targetDim = dimensions.find(d => d.id === e.target.value);
                      if (targetDim && targetDim.subdimensions.length > 0) {
                        setNewQSubdimension(targetDim.subdimensions[0].id);
                      }
                    }}
                    className="w-full px-2.5 py-2 bg-white border border-[#CBD5E1] rounded-lg font-bold text-[#091426] focus:outline-none"
                  >
                    {dimensions.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#091426] mb-1">Subdimensión Específica</label>
                  <select
                    value={newQSubdimension}
                    onChange={(e) => setNewQSubdimension(e.target.value)}
                    className="w-full px-2.5 py-2 bg-white border border-[#CBD5E1] rounded-lg font-bold text-[#D9531E] focus:outline-none"
                  >
                    {availableSubdimensions.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#091426] mb-1">Tipo de Respuesta</label>
                  <select
                    value={newQType}
                    onChange={(e) => setNewQType(e.target.value as QuestionType)}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl focus:outline-none font-medium"
                  >
                    <option value="likert_5">Escala Likert (1 a 5 estrellas)</option>
                    <option value="enps_11">Recomendación eNPS (0 a 10)</option>
                    <option value="open_text">Texto Abierto y Confidencial</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#091426] mb-1">Factor de Ponderación</label>
                  <select
                    value={newQWeight}
                    onChange={(e) => setNewQWeight(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl focus:outline-none font-bold text-[#D9531E]"
                  >
                    <option value={1.0}>1.0x (Ponderación Estándar)</option>
                    <option value={1.5}>1.5x (Mayor Relevancia)</option>
                    <option value={2.0}>2.0x (Alta Prioridad / Crítico)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#F1F5F9]">
                <button
                  type="button"
                  onClick={() => setShowAddQuestionModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-[#75777D]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#D9531E] hover:bg-[#C24412] text-white font-bold"
                >
                  Guardar Reactivo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT QUESTION */}
      {showEditQuestionModal && (
        <div className="fixed inset-0 z-50 bg-[#091426]/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#E2E8F0] space-y-4 animate-scaleUp">
            <div className="flex items-start justify-between border-b border-[#F1F5F9] pb-3">
              <div className="flex items-center gap-2">
                <Pencil className="w-5 h-5 text-[#D9531E]" />
                <h3 className="font-extrabold text-base text-[#091426]">
                  Editar Pregunta Evaluativa
                </h3>
              </div>
              <button onClick={() => setShowEditQuestionModal(false)} className="text-[#75777D] hover:text-[#091426]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestionEdit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#091426] mb-1">Enunciado de la Pregunta *</label>
                <textarea
                  required
                  rows={2}
                  value={editQTitle}
                  onChange={(e) => setEditQTitle(e.target.value)}
                  placeholder="Texto de la pregunta..."
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl focus:outline-none font-semibold text-[#091426]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#091426] mb-1">Instrucción / Subtítulo</label>
                <input
                  type="text"
                  value={editQSubtitle}
                  onChange={(e) => setEditQSubtitle(e.target.value)}
                  placeholder="Instrucción aclaratoria..."
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl focus:outline-none"
                />
              </div>

              {/* HIERARCHICAL SELECTION: DIMENSION & SUBDIMENSION */}
              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#EFF4FF] border border-[#DCE9FF]">
                <div>
                  <label className="block font-bold text-[#091426] mb-1">Dimensión Principal</label>
                  <select
                    value={editQDimension}
                    onChange={(e) => {
                      setEditQDimension(e.target.value);
                      const targetDim = dimensions.find(d => d.id === e.target.value);
                      if (targetDim && targetDim.subdimensions.length > 0) {
                        setEditQSubdimension(targetDim.subdimensions[0].id);
                      }
                    }}
                    className="w-full px-2.5 py-2 bg-white border border-[#CBD5E1] rounded-lg font-bold text-[#091426] focus:outline-none"
                  >
                    {dimensions.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#091426] mb-1">Subdimensión Específica</label>
                  <select
                    value={editQSubdimension}
                    onChange={(e) => setEditQSubdimension(e.target.value)}
                    className="w-full px-2.5 py-2 bg-white border border-[#CBD5E1] rounded-lg font-bold text-[#091426] focus:outline-none"
                  >
                    {(dimensions.find(d => d.id === editQDimension)?.subdimensions || []).map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* TYPE & WEIGHT */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#091426] mb-1">Tipo de Reactivo</label>
                  <select
                    value={editQType}
                    onChange={(e) => setEditQType(e.target.value as QuestionType)}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl focus:outline-none font-semibold text-[#091426]"
                  >
                    <option value="likert_5">Escala Likert (1 a 5 Estrellas)</option>
                    <option value="enps_11">eNPS (0 al 10 - Probabilidad)</option>
                    <option value="open_text">Comentario Abierto (Texto)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#091426] mb-1">Factor de Ponderación</label>
                  <select
                    value={editQWeight}
                    onChange={(e) => setEditQWeight(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl focus:outline-none font-bold text-[#D9531E]"
                  >
                    <option value={1.0}>1.0x (Ponderación Estándar)</option>
                    <option value={1.5}>1.5x (Mayor Relevancia)</option>
                    <option value={2.0}>2.0x (Alta Prioridad / Crítico)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#F1F5F9]">
                <button
                  type="button"
                  onClick={() => setShowEditQuestionModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-[#75777D]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#D9531E] hover:bg-[#C24412] text-white font-bold shadow-xs"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD DIMENSION */}
      {showAddDimensionModal && (
        <div className="fixed inset-0 z-50 bg-[#091426]/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-[#E2E8F0] space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-2">
              <h3 className="font-extrabold text-base text-[#091426]">Nueva Dimensión</h3>
              <button onClick={() => setShowAddDimensionModal(false)} className="text-[#75777D] hover:text-[#091426]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddDimension} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#091426] mb-1">Nombre de la Dimensión *</label>
                <input
                  type="text"
                  required
                  value={newDimName}
                  onChange={(e) => setNewDimName(e.target.value)}
                  placeholder="Ej. Salud & Ergonomía, Seguridad Vial..."
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl focus:outline-none font-semibold text-[#091426]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#091426] mb-1">Color Distintivo</label>
                <div className="flex items-center gap-2">
                  {['#10B981', '#D9531E', '#3B82F6', '#8B5CF6', '#F59E0B', '#EC4899'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewDimColor(c)}
                      className={`w-7 h-7 rounded-full transition-transform ${newDimColor === c ? 'scale-110 ring-2 ring-[#091426]' : ''}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddDimensionModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-[#75777D]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#091426] text-white font-bold"
                >
                  Crear Dimensión
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD SUBDIMENSION */}
      {showAddSubdimensionModal && (
        <div className="fixed inset-0 z-50 bg-[#091426]/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-[#E2E8F0] space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-2">
              <h3 className="font-extrabold text-base text-[#091426]">
                Nueva Subdimensión
              </h3>
              <button onClick={() => setShowAddSubdimensionModal(false)} className="text-[#75777D] hover:text-[#091426]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubdimension} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#091426] mb-1">Nombre de la Subdimensión *</label>
                <input
                  type="text"
                  required
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  placeholder="Ej. Reciclaje, Recorrido, Movilización propia..."
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl focus:outline-none font-semibold text-[#091426]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#091426] mb-1">Descripción Breve</label>
                <input
                  type="text"
                  value={newSubDesc}
                  onChange={(e) => setNewSubDesc(e.target.value)}
                  placeholder="Qué aspecto concreto evalúa..."
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSubdimensionModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-[#75777D]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#D9531E] text-white font-bold"
                >
                  Agregar Subdimensión
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
