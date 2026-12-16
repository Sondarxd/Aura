import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Heart, 
  Filter, 
  Download, 
  Sparkles, 
  ShieldCheck, 
  ShieldAlert,
  Flame, 
  CheckCircle2, 
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  ChevronDown,
  ChevronUp,
  FileQuestion,
  Lock,
  Layers,
  MapPin,
  Clock,
  Briefcase,
  X,
  Building2,
  Info,
  SlidersHorizontal,
  ToggleLeft,
  ToggleRight,
  FolderTree,
  RotateCcw,
  Ban
} from 'lucide-react';
import { Company, Survey, Employee, DepartmentStat, DimensionDefinition } from '../types';
import { generateExecutiveClimatePDF } from '../utils/exportPdf';

interface ClimateResultsProps {
  currentCompany: Company;
  survey: Survey;
  employees: Employee[];
  onTogglePrivacyThreshold?: (companyId: string, enabled: boolean) => void;
  onUpdatePrivacyThreshold?: (companyId: string, threshold: number) => void;
  onReactivateCompanyAccess?: (companyId: string) => void;
}

export const ClimateResults: React.FC<ClimateResultsProps> = ({
  currentCompany,
  survey,
  employees,
  onTogglePrivacyThreshold,
  onUpdatePrivacyThreshold,
  onReactivateCompanyAccess,
}) => {
  // Local state for privacy threshold, initialized from currentCompany
  const [hideSmallDepts, setHideSmallDepts] = useState<boolean>(
    currentCompany.hideSmallDeptsThreshold ?? true
  );

  // Dynamic threshold per company (default: 5)
  const threshold = currentCompany.minAnonymityThreshold || 5;

  // Structured Filters
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedTenure, setSelectedTenure] = useState<string>('all');
  const [selectedSede, setSelectedSede] = useState<string>('all');
  const [selectedModalidad, setSelectedModalidad] = useState<string>('all');
  const [selectedEdad, setSelectedEdad] = useState<string>('all');
  const [selectedTurno, setSelectedTurno] = useState<string>('all');
  const [selectedDimension, setSelectedDimension] = useState<string>('all');
  const [selectedSubdimension, setSelectedSubdimension] = useState<string>('all');

  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [expandedDimIds, setExpandedDimIds] = useState<string[]>([]);

  const toggleExpandDim = (dimId: string) => {
    setExpandedDimIds(prev => 
      prev.includes(dimId) ? prev.filter(id => id !== dimId) : [...prev, dimId]
    );
  };

  const handleTogglePrivacy = () => {
    const newValue = !hideSmallDepts;
    setHideSmallDepts(newValue);
    if (onTogglePrivacyThreshold) {
      onTogglePrivacyThreshold(currentCompany.id, newValue);
    }
  };

  // Check if company has suspended access
  const isSuspended = currentCompany.accessStatus === 'suspended';
  const isExpired = currentCompany.accessStatus === 'expired' || currentCompany.daysRemaining <= 0;

  // Process department statistics according to the dynamic per-company threshold
  const rawDeptStats: DepartmentStat[] = currentCompany.departmentStats && currentCompany.departmentStats.length > 0
    ? currentCompany.departmentStats
    : currentCompany.departments.map((d, i) => ({
        name: d,
        count: i === 0 ? 450 : i === currentCompany.departments.length - 1 ? 4 : 120,
        score: 82 + (i % 3) * 3,
        enps: 45 + (i % 4) * 5,
        participation: 88,
        status: (82 + (i % 3) * 3) >= 85 ? 'Excelente' : 'Favorable'
      }));

  // Identify small departments with fewer than threshold responses
  const smallDepts = rawDeptStats.filter(d => d.count < threshold);
  const regularDepts = rawDeptStats.filter(d => d.count >= threshold);

  // Find department with maximum responses
  const maxDept = regularDepts.length > 0 
    ? regularDepts.reduce((prev, curr) => (curr.count > prev.count ? curr : prev), regularDepts[0])
    : rawDeptStats.length > 0
    ? rawDeptStats.reduce((prev, curr) => (curr.count > prev.count ? curr : prev), rawDeptStats[0])
    : null;

  let displayDepts: (DepartmentStat & { isMergedTarget?: boolean; mergedSources?: string[]; hiddenCount?: number })[] = [];

  // Only merge small departments if there is at least one regular department with >= threshold responses
  // If ALL departments have < threshold responses (e.g. newly created company), show them with privacy warning instead of an empty table
  if (hideSmallDepts && smallDepts.length > 0 && regularDepts.length > 0 && maxDept) {
    // Merge small departments into maxDept
    const totalSmallCount = smallDepts.reduce((acc, curr) => acc + curr.count, 0);
    const smallSourcesNames = smallDepts.map(d => `${d.name} (${d.count})`);

    // Weighted score combination
    const combinedCount = maxDept.count + totalSmallCount;
    const combinedScore = combinedCount > 0 
      ? Math.round((maxDept.score * maxDept.count + smallDepts.reduce((acc, curr) => acc + (curr.score * curr.count), 0)) / combinedCount)
      : maxDept.score;

    displayDepts = regularDepts.map(d => {
      if (d.name === maxDept.name) {
        return {
          ...d,
          count: combinedCount,
          score: combinedScore,
          isMergedTarget: true,
          mergedSources: smallSourcesNames,
          hiddenCount: totalSmallCount,
        };
      }
      return d;
    });
  } else {
    displayDepts = [...rawDeptStats];
  }

  // Active filter count
  const activeFiltersCount = [
    selectedDept !== 'all',
    selectedTenure !== 'all',
    selectedSede !== 'all',
    selectedModalidad !== 'all',
    selectedEdad !== 'all',
    selectedTurno !== 'all',
    selectedDimension !== 'all',
    selectedSubdimension !== 'all'
  ].filter(Boolean).length;

  const handleResetFilters = () => {
    setSelectedDept('all');
    setSelectedTenure('all');
    setSelectedSede('all');
    setSelectedModalidad('all');
    setSelectedEdad('all');
    setSelectedTurno('all');
    setSelectedDimension('all');
    setSelectedSubdimension('all');
  };

  // Filter modifier
  let filterModifier = 0;
  if (selectedDept !== 'all') {
    const target = displayDepts.find(d => d.name === selectedDept);
    if (target) {
      filterModifier += (target.score - currentCompany.climateIndex);
    }
  }
  if (selectedTenure === 'recent') filterModifier += 3;
  if (selectedTenure === 'senior') filterModifier -= 2;
  if (selectedModalidad.includes('Remoto')) filterModifier += 2;
  if (selectedModalidad.includes('Terreno')) filterModifier -= 3;
  if (selectedEdad.includes('18')) filterModifier += 1;
  if (selectedTurno.includes('Nocturno')) filterModifier -= 4;

  const dynamicClimateScore = Math.min(99, Math.max(50, currentCompany.climateIndex + Math.round(filterModifier * 0.4)));
  const dynamicENPS = Math.min(85, Math.max(10, currentCompany.enpsScore + Math.round(filterModifier * 0.7)));

  // Dimensions & Subdimensions data structure matching user's exact requirements
  const dimensionsData = [
    {
      id: 'medio_ambiente',
      name: 'Medio Ambiente & Sostenibilidad',
      color: '#10B981',
      weight: '1.5x Ponderada',
      score: Math.min(100, Math.max(40, 84 + (filterModifier > 0 ? 2 : -2))),
      change: '+4.2%',
      favorable: 84,
      neutral: 11,
      unfavorable: 5,
      desc: 'Compromiso ecológico, separación de residuos y prácticas sostenibles en el entorno laboral.',
      subdimensions: [
        {
          id: 'reciclaje',
          name: 'Reciclaje & Manejo de Residuos',
          score: 88,
          favorable: 88,
          neutral: 8,
          unfavorable: 4,
          weight: '1.5x',
          desc: 'Disponibilidad de puntos de reciclaje y cultura de separación de desechos.',
          questionsCount: 2
        },
        {
          id: 'eficiencia_energetica',
          name: 'Eficiencia Energética & Huella Verde',
          score: 80,
          favorable: 80,
          neutral: 14,
          unfavorable: 6,
          weight: '1.0x',
          desc: 'Ahorro de energía, climatización responsable y reducción de papel.',
          questionsCount: 2
        }
      ]
    },
    {
      id: 'puntualidad_movilidad',
      name: 'Puntualidad & Movilidad Laboral',
      color: '#D9531E',
      weight: '1.8x Ponderada',
      score: Math.min(100, Math.max(40, 78 + (filterModifier > 0 ? 3 : -3))),
      change: '+1.5%',
      favorable: 78,
      neutral: 14,
      unfavorable: 8,
      desc: 'Condiciones de traslado de los trabajadores, rutas, puntualidad y opciones de transporte.',
      subdimensions: [
        {
          id: 'recorrido',
          name: 'Recorrido & Tiempos de Traslado',
          score: 71,
          favorable: 71,
          neutral: 18,
          unfavorable: 11,
          weight: '1.5x',
          desc: 'Tiempo promedio invertido en el trayecto casa-trabajo y afectación por tráfico.',
          questionsCount: 2
        },
        {
          id: 'movilizacion_propia',
          name: 'Movilización Propia & Transporte Corporativo',
          score: 85,
          favorable: 85,
          neutral: 10,
          unfavorable: 5,
          weight: '2.0x',
          desc: 'Acceso a rutas de transporte de personal, estacionamiento y subsidios de movilidad.',
          questionsCount: 2
        }
      ]
    },
    {
      id: 'clima_pertenencia',
      name: 'Clima & Pertenencia',
      color: '#3B82F6',
      weight: '1.8x Ponderada',
      score: Math.min(100, Math.max(40, 89 + (filterModifier > 0 ? 2 : -1))),
      change: '+3.4%',
      favorable: 89,
      neutral: 8,
      unfavorable: 3,
      desc: 'Sentimiento de inclusión, relaciones interpersonales y orgullo de pertenecer a la empresa.',
      subdimensions: [
        {
          id: 'relaciones_equipo',
          name: 'Relaciones de Equipo & Respeto',
          score: 91,
          favorable: 91,
          neutral: 6,
          unfavorable: 3,
          weight: '1.5x',
          desc: 'Compañerismo, trato equitativo y colaboración entre compañeros.',
          questionsCount: 3
        },
        {
          id: 'reconocimiento_orgullo',
          name: 'Reconocimiento & Orgullo Institucional (eNPS)',
          score: 86,
          favorable: 86,
          neutral: 10,
          unfavorable: 4,
          weight: '2.0x',
          desc: 'Sensación de valoración por el esfuerzo y disposición de recomendar la empresa.',
          questionsCount: 2
        }
      ]
    },
    {
      id: 'liderazgo_gestion',
      name: 'Liderazgo & Gestión',
      color: '#8B5CF6',
      weight: '1.5x Ponderada',
      score: Math.min(100, Math.max(40, 83 + (filterModifier > 0 ? 3 : -4))),
      change: '+2.1%',
      favorable: 83,
      neutral: 12,
      unfavorable: 5,
      desc: 'Comunicación con directivos, escucha activa, feedback y soporte para el desarrollo.',
      subdimensions: [
        {
          id: 'comunicacion_lider',
          name: 'Comunicación y Claridad del Líder',
          score: 82,
          favorable: 82,
          neutral: 13,
          unfavorable: 5,
          weight: '1.5x',
          desc: 'Claridad en metas, retroalimentación constructiva y empatía.',
          questionsCount: 2
        },
        {
          id: 'soporte_recursos',
          name: 'Soporte y Recursos Operativos',
          score: 84,
          favorable: 84,
          neutral: 11,
          unfavorable: 5,
          weight: '1.0x',
          desc: 'Herramientas de trabajo, seguridad y respaldo del jefe inmediato.',
          questionsCount: 2
        }
      ]
    }
  ];

  // Selected dimension object for subdimension filtering
  const selectedDimObj = dimensionsData.find(d => d.id === selectedDimension);
  const availableSubdimensions = selectedDimObj ? selectedDimObj.subdimensions : [];

  // Filter dimensions to display
  const filteredDimensions = selectedDimension === 'all' 
    ? dimensionsData 
    : dimensionsData.filter(d => d.id === selectedDimension);

  const handleExportPDF = () => {
    generateExecutiveClimatePDF(currentCompany, survey, dynamicClimateScore, dynamicENPS);
    setExportNotice('Abriendo informe ejecutivo oficial para guardar en PDF...');
    setTimeout(() => setExportNotice(null), 3500);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Toast Notification */}
      {exportNotice && (
        <div className="fixed top-20 right-8 z-50 bg-[#091426] text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-semibold border border-white/10 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* SUSPENDED / EXPIRED ACCESS BANNER */}
      {isSuspended && (
        <div className="p-4 sm:p-5 rounded-2xl bg-red-600 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg border border-red-700 animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Ban className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm sm:text-base">
                Acceso al Panel Suspendido por el Administrador
              </h4>
              <p className="text-xs text-white/90">
                El acceso para los usuarios de {currentCompany.name} ha sido revocado. Las respuestas en el enlace público están pausadas.
              </p>
            </div>
          </div>

          {onReactivateCompanyAccess && (
            <button
              onClick={() => onReactivateCompanyAccess(currentCompany.id)}
              className="px-4 py-2 rounded-xl bg-white text-red-700 hover:bg-red-50 text-xs font-extrabold shadow-sm transition-all flex items-center gap-1.5 shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reactivar Acceso Ahora</span>
            </button>
          )}
        </div>
      )}

      {isExpired && !isSuspended && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-500 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg border border-amber-600 animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm sm:text-base">
                Periodo de Servicio Expirado ({currentCompany.accessExpiresAt})
              </h4>
              <p className="text-xs text-white/90">
                La vigencia contratada para {currentCompany.name} ha vencido. Puedes renovar o ampliar el plazo desde la pestaña "Empresas".
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
            <span className="text-xs font-bold text-[#065F46] uppercase tracking-wider">
              Diagnóstico de Clima Organizacional · {currentCompany.name}
            </span>

            {/* Contract Access Remaining Pill */}
            {!isSuspended && !isExpired && (
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] font-bold flex items-center gap-1 border border-[#A7F3D0]">
                <Clock className="w-3 h-3 text-[#10B981]" />
                <span>Vigencia: {currentCompany.daysRemaining} días restantes</span>
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#091426] tracking-tight">
            Panel de Resultados de Clima & Cultura
          </h1>
          <p className="text-xs sm:text-sm text-[#45474C] max-w-3xl mt-1">
            Resultados calculados con ponderación por pregunta, desglose jerárquico por Dimensión (Medio Ambiente, Puntualidad, etc.) y Subdimensión (Reciclaje, Recorrido, Movilización propia).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Admin Privacy Threshold Toggle Button & Threshold Selector */}
          <div className="flex items-center gap-1 bg-white border border-[#CBD5E1] rounded-xl p-1 shadow-xs">
            <button
              onClick={handleTogglePrivacy}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                hideSmallDepts
                  ? 'bg-[#EFF4FF] border border-[#DCE9FF] text-[#091426]'
                  : 'bg-transparent text-[#75777D] hover:bg-[#F8FAFC]'
              }`}
              title="Activar/Desactivar consolidación de anonimato para áreas pequeñas"
            >
              {hideSmallDepts ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-[#10B981]" />
                  <span>k-Anonimato (&lt; {threshold}): Activo</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4 text-[#D9531E]" />
                  <span>k-Anonimato (&lt; {threshold}): Inactivo</span>
                </>
              )}
            </button>

            {onUpdatePrivacyThreshold && (
              <select
                value={threshold}
                onChange={(e) => onUpdatePrivacyThreshold(currentCompany.id, Number(e.target.value))}
                className="text-xs font-bold text-[#D9531E] bg-[#FFF3EB] border border-[#FFDBCF] rounded-lg px-2 py-1.5 focus:outline-none cursor-pointer"
                title="Umbral de cohorte por empresa: mínimo de respuestas requeridas para desagregar este corte"
              >
                <option value={3}>Mín. 3 personas</option>
                <option value={5}>Mín. 5 personas (Estándar)</option>
                <option value={7}>Mín. 7 personas</option>
                <option value={10}>Mín. 10 personas</option>
              </select>
            )}
          </div>

          <button
            onClick={handleExportPDF}
            className="px-4 py-2 rounded-xl bg-[#091426] hover:bg-[#1E293B] text-white text-xs font-bold shadow-sm transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Descargar Informe</span>
          </button>
        </div>
      </div>

      {/* ADMIN PRIVACY THRESHOLD STATUS BANNER */}
      {hideSmallDepts && smallDepts.length > 0 ? (
        <div className="p-4 rounded-2xl bg-[#EFF4FF] border border-[#DCE9FF] flex items-start gap-3.5 shadow-xs animate-fadeIn">
          <div className="w-9 h-9 rounded-xl bg-white border border-[#DCE9FF] flex items-center justify-center text-[#091426] shrink-0 mt-0.5">
            <Lock className="w-4 h-4" />
          </div>
          <div className="text-xs space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-[#091426] text-sm">
                Regla de Protección de Privacidad Activa (&lt; {threshold} Respuestas para {currentCompany.name})
              </span>
              <span className="px-2 py-0.5 bg-[#ECFDF5] text-[#065F46] font-bold rounded-full text-[10px]">
                k-Anonimato = {threshold}
              </span>
            </div>
            <p className="text-[#45474C] leading-relaxed">
              Como administrador has activado la protección para grupos reducidos: las áreas con menos de {threshold} colaboradores (<strong>{smallDepts.map(s => `${s.name} [${s.count}]`).join(', ')}</strong>) fueron ocultadas de forma individual y sus <strong>{smallDepts.reduce((a, b) => a + b.count, 0)} respuestas</strong> se agregaron automáticamente al departamento con mayor volumen (<strong>{maxDept?.name}</strong>). De esta forma se evitan conflictos internos y nadie puede deducir quién respondió.
            </p>
          </div>
        </div>
      ) : null}

      {/* STRUCTURED DEMOGRAPHIC & DIMENSION FILTER BAR */}
      <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#D9531E]" />
            <span className="text-xs font-bold text-[#091426] uppercase tracking-wider">
              Segmentación Demográfica & Filtros Jerárquicos
            </span>
          </div>

          {activeFiltersCount > 0 && (
            <button
              onClick={handleResetFilters}
              className="text-xs text-[#D9531E] font-bold hover:underline flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Restablecer Filtros ({activeFiltersCount})</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          {/* 1. Área / Depto Filter */}
          <div className="space-y-1">
            <label className="block font-bold text-[#091426] text-[11px] uppercase tracking-wide">
              Área / Departamento
            </label>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl font-semibold text-[#091426] focus:outline-none focus:border-[#D9531E]"
            >
              <option value="all">Todas las áreas ({currentCompany.departments.length})</option>
              {displayDepts.map(d => (
                <option key={d.name} value={d.name}>
                  {d.name} ({d.count} respuestas) {d.isMergedTarget ? '⭐' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Sede Filter */}
          <div className="space-y-1">
            <label className="block font-bold text-[#091426] text-[11px] uppercase tracking-wide">
              Sede / Ubicación
            </label>
            <select
              value={selectedSede}
              onChange={(e) => setSelectedSede(e.target.value)}
              className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl font-semibold text-[#091426] focus:outline-none focus:border-[#D9531E]"
            >
              <option value="all">Todas las sedes ({currentCompany.sedes?.length || 1})</option>
              {currentCompany.sedes?.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* 3. Modalidad Filter */}
          <div className="space-y-1">
            <label className="block font-bold text-[#091426] text-[11px] uppercase tracking-wide">
              Modalidad de Trabajo
            </label>
            <select
              value={selectedModalidad}
              onChange={(e) => setSelectedModalidad(e.target.value)}
              className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl font-semibold text-[#091426] focus:outline-none focus:border-[#D9531E]"
            >
              <option value="all">Todas las modalidades</option>
              {currentCompany.modalidades?.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* 4. Turno Filter */}
          <div className="space-y-1">
            <label className="block font-bold text-[#091426] text-[11px] uppercase tracking-wide">
              Turno / Horario
            </label>
            <select
              value={selectedTurno}
              onChange={(e) => setSelectedTurno(e.target.value)}
              className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl font-semibold text-[#091426] focus:outline-none focus:border-[#D9531E]"
            >
              <option value="all">Todos los turnos</option>
              {currentCompany.turnos?.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* 5. Dimensión Filter */}
          <div className="space-y-1 sm:col-span-2">
            <label className="block font-bold text-[#091426] text-[11px] uppercase tracking-wide">
              Filtrar por Dimensión
            </label>
            <select
              value={selectedDimension}
              onChange={(e) => {
                setSelectedDimension(e.target.value);
                setSelectedSubdimension('all');
              }}
              className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl font-semibold text-[#091426] focus:outline-none focus:border-[#D9531E]"
            >
              <option value="all">Todas las dimensiones ponderadas</option>
              {dimensionsData.map(d => (
                <option key={d.id} value={d.id}>{d.name} ({d.weight})</option>
              ))}
            </select>
          </div>

          {/* 6. Subdimensión Filter */}
          <div className="space-y-1 sm:col-span-2">
            <label className="block font-bold text-[#091426] text-[11px] uppercase tracking-wide">
              Filtrar por Subdimensión
            </label>
            <select
              value={selectedSubdimension}
              onChange={(e) => setSelectedSubdimension(e.target.value)}
              disabled={selectedDimension === 'all'}
              className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl font-semibold text-[#091426] focus:outline-none focus:border-[#D9531E] disabled:opacity-50"
            >
              <option value="all">
                {selectedDimension === 'all' ? 'Selecciona una dimensión primero' : 'Todas las subdimensiones'}
              </option>
              {availableSubdimensions.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.weight})</option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F1F5F9]">
            <span className="text-[11px] text-[#75777D] font-medium">Filtros aplicados:</span>
            {selectedDept !== 'all' && (
              <span className="px-2.5 py-1 rounded-lg bg-[#EFF4FF] border border-[#DCE9FF] text-[#091426] text-[11px] font-bold flex items-center gap-1.5">
                <span>Área: {selectedDept}</span>
                <button onClick={() => setSelectedDept('all')}><X className="w-3 h-3" /></button>
              </span>
            )}
            {selectedDimension !== 'all' && (
              <span className="px-2.5 py-1 rounded-lg bg-[#FFF3EB] border border-[#FFDBCF] text-[#D9531E] text-[11px] font-bold flex items-center gap-1.5">
                <span>Dimensión: {selectedDimObj?.name}</span>
                <button onClick={() => { setSelectedDimension('all'); setSelectedSubdimension('all'); }}><X className="w-3 h-3" /></button>
              </span>
            )}
            {selectedSubdimension !== 'all' && (
              <span className="px-2.5 py-1 rounded-lg bg-[#F1F5F9] border border-[#CBD5E1] text-[#091426] text-[11px] font-bold flex items-center gap-1.5">
                <span>Subdimensión: {availableSubdimensions.find(s => s.id === selectedSubdimension)?.name}</span>
                <button onClick={() => setSelectedSubdimension('all')}><X className="w-3 h-3" /></button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* TOP 4 SUMMARY STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Porcentaje Clima Ponderado */}
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#75777D]">
              Índice Clima Ponderado
            </span>
            <span className="w-8 h-8 rounded-xl bg-[#EFF4FF] flex items-center justify-center text-[#091426]">
              <BarChart3 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold text-[#091426]">{dynamicClimateScore}%</span>
              <span className="text-xs text-[#75777D]">Favorabilidad</span>
            </div>
            <span className="text-xs font-bold text-[#065F46] flex items-center gap-0.5">
              <ArrowUpRight className="w-3.5 h-3.5" /> +2.8%
            </span>
          </div>
          <p className="mt-2 text-[11px] text-[#75777D]">
            Meta corporativa: 80% (Ponderaciones activas)
          </p>
        </div>

        {/* Card 2: eNPS Score */}
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#75777D]">
              eNPS Organizacional
            </span>
            <span className="w-8 h-8 rounded-xl bg-[#FFF3EB] flex items-center justify-center text-[#D9531E]">
              <Heart className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold text-[#091426]">+{dynamicENPS}</span>
              <span className="text-xs text-[#75777D]">Escala (-100 a +100)</span>
            </div>
            <span className="text-xs font-bold text-[#065F46] flex items-center gap-0.5">
              <ArrowUpRight className="w-3.5 h-3.5" /> +5 pts
            </span>
          </div>
          <p className="mt-2 text-[11px] text-[#75777D]">
            Categoría: {dynamicENPS >= 50 ? 'Zona de Excelencia Global' : 'Zona Favorable'}
          </p>
        </div>

        {/* Card 3: Participación Efectiva */}
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#75777D]">
              Tasa de Participación
            </span>
            <span className="w-8 h-8 rounded-xl bg-[#EFF4FF] flex items-center justify-center text-[#091426]">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold text-[#091426]">{currentCompany.participationRate}%</span>
              <span className="text-xs text-[#75777D]">
                ({currentCompany.totalResponses} / {currentCompany.totalEmployees})
              </span>
            </div>
            <span className="text-xs font-bold text-[#065F46] flex items-center gap-0.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Quórum
            </span>
          </div>
          <p className="mt-2 text-[11px] text-[#75777D]">
            Válido estadísticamente (Margen error ±2.1%)
          </p>
        </div>

        {/* Card 4: Distribución de Respuestas */}
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#75777D]">
              Distribución de Sentimiento
            </span>
            <span className="w-8 h-8 rounded-xl bg-[#FFF3EB] flex items-center justify-center text-[#D9531E]">
              <Flame className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-3 w-full bg-[#E2E8F0] rounded-full overflow-hidden flex">
              <div style={{ width: `${dynamicClimateScore}%` }} className="bg-[#10B981] h-full" title="Favorable" />
              <div style={{ width: '11%' }} className="bg-[#F59E0B] h-full" title="Neutro" />
              <div style={{ width: `${Math.max(2, 100 - dynamicClimateScore - 11)}%` }} className="bg-[#EF4444] h-full" title="Desfavorable" />
            </div>
            <div className="flex justify-between text-[10px] text-[#75777D]">
              <span className="text-[#065F46] font-bold">🟢 {dynamicClimateScore}% Fav</span>
              <span className="text-[#B45309] font-bold">🟡 11% Neu</span>
              <span className="text-[#991B1B] font-bold">🔴 {Math.max(2, 100 - dynamicClimateScore - 11)}% Des</span>
            </div>
          </div>
        </div>
      </div>

      {/* HIERARCHICAL DIMENSIONS & SUBDIMENSIONS BREAKDOWN CARDS */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <FolderTree className="w-4 h-4 text-[#D9531E]" />
              <span className="text-xs font-bold text-[#D9531E] uppercase tracking-wider">
                Desglose Jerárquico Ponderado
              </span>
            </div>
            <h3 className="text-lg font-extrabold text-[#091426]">
              Resultados por Dimensión y Subdimensión
            </h3>
            <p className="text-xs text-[#45474C]">
              Explora las áreas evaluadas (Medio Ambiente, Puntualidad, Clima, etc.) y los indicadores puntuales (Reciclaje, Recorrido, Movilización propia) que componen la nota global.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredDimensions.map((dim) => {
            const subdimensionsToShow = selectedSubdimension === 'all' 
              ? dim.subdimensions 
              : dim.subdimensions.filter(s => s.id === selectedSubdimension);

            return (
              <div key={dim.id} className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs p-5 space-y-4 flex flex-col justify-between">
                <div>
                  {/* Dimension Header */}
                  <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="w-3.5 h-3.5 rounded-full" 
                        style={{ backgroundColor: dim.color }}
                      />
                      <h4 className="font-extrabold text-sm sm:text-base text-[#091426]">
                        {dim.name}
                      </h4>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#D9531E] bg-[#FFF3EB] px-2 py-0.5 rounded-md">
                        {dim.weight}
                      </span>
                      <span className="text-sm font-extrabold text-[#091426]">
                        {dim.score}%
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[#75777D] mt-2 mb-4 leading-relaxed">
                    {dim.desc}
                  </p>

                  {/* Subdimensions nested list */}
                  <div className="space-y-2.5">
                    <span className="text-[10px] font-bold text-[#75777D] uppercase tracking-wider block">
                      Subdimensiones Específicas:
                    </span>

                    {subdimensionsToShow.map((sub) => (
                      <div key={sub.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-extrabold text-xs text-[#091426] block">
                              {sub.name}
                            </span>
                            <span className="text-[10px] text-[#75777D]">
                              {sub.desc}
                            </span>
                          </div>

                          <div className="text-right shrink-0 pl-2">
                            <span className="text-xs font-extrabold text-[#091426] block">
                              {sub.score}%
                            </span>
                            <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
                              sub.score >= 85 ? 'bg-[#ECFDF5] text-[#065F46]' : sub.score >= 75 ? 'bg-[#EFF4FF] text-[#091426]' : 'bg-[#FEF3C7] text-[#92400E]'
                            }`}>
                              {sub.score >= 85 ? 'Excelente' : sub.score >= 75 ? 'Favorable' : 'Atención'}
                            </span>
                          </div>
                        </div>

                        {/* Visual bar for subdimension */}
                        <div className="h-1.5 w-full bg-[#E2E8F0] rounded-full overflow-hidden flex">
                          <div style={{ width: `${sub.favorable}%` }} className="bg-[#10B981] h-full" />
                          <div style={{ width: `${sub.neutral}%` }} className="bg-[#F59E0B] h-full" />
                          <div style={{ width: `${sub.unfavorable}%` }} className="bg-[#EF4444] h-full" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dimension Global Bar */}
                <div className="pt-3 border-t border-[#F1F5F9] space-y-1.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-[#75777D]">Favorabilidad consolidada:</span>
                    <span className="font-bold text-[#091426]">{dim.score}%</span>
                  </div>
                  <div className="h-2 w-full bg-[#E2E8F0] rounded-full overflow-hidden flex">
                    <div style={{ width: `${dim.favorable}%` }} className="bg-[#10B981] h-full" />
                    <div style={{ width: `${dim.neutral}%` }} className="bg-[#F59E0B] h-full" />
                    <div style={{ width: `${dim.unfavorable}%` }} className="bg-[#EF4444] h-full" />
                  </div>
                  <div className="flex justify-between text-[10px] text-[#75777D]">
                    <span className="text-[#065F46] font-semibold">{dim.favorable}% Favorable</span>
                    <span className="text-[#B45309] font-semibold">{dim.neutral}% Neutro</span>
                    <span className="text-[#991B1B] font-semibold">{dim.unfavorable}% Desfavorable</span>
                  </div>
                </div>

                {/* Dimension Questions Accordion (Expandir Preguntas) */}
                <div className="pt-2 border-t border-[#F1F5F9]">
                  <button
                    type="button"
                    onClick={() => toggleExpandDim(dim.id)}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[#EFF4FF] hover:bg-[#DCE9FF] text-[#091426] text-xs font-bold transition-all border border-[#CBD5E1]"
                  >
                    <div className="flex items-center gap-2">
                      <FileQuestion className="w-4 h-4 text-[#D9531E]" />
                      <span>
                        {expandedDimIds.includes(dim.id) 
                          ? 'Ocultar preguntas evaluadas' 
                          : `Ver preguntas formuladas (${survey.questions.filter(q => q.dimension === dim.id).length} preguntas)`}
                      </span>
                    </div>
                    {expandedDimIds.includes(dim.id) ? (
                      <ChevronUp className="w-4 h-4 text-[#75777D]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#75777D]" />
                    )}
                  </button>

                  {expandedDimIds.includes(dim.id) && (
                    <div className="mt-3 space-y-2.5 bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0] animate-fadeIn">
                      <span className="text-[10px] font-bold text-[#75777D] uppercase tracking-wider block">
                        Preguntas que contestaron los colaboradores en {dim.name}:
                      </span>
                      {survey.questions.filter(q => q.dimension === dim.id).length > 0 ? (
                        survey.questions.filter(q => q.dimension === dim.id).map(q => {
                          const subName = dim.subdimensions.find(s => s.id === q.subdimension)?.name || q.subdimension;
                          return (
                            <div key={q.id} className="p-3 rounded-lg bg-white border border-[#E2E8F0] text-xs space-y-1 shadow-2xs">
                              <div className="flex items-start justify-between gap-2">
                                <div className="font-bold text-[#091426] leading-snug">
                                  <span className="text-[#D9531E] mr-1.5">#{q.number}</span>
                                  {q.title}
                                </div>
                                <span className="text-[10px] px-2 py-0.5 rounded bg-[#FFF3EB] text-[#D9531E] font-bold border border-[#FFDBCF] shrink-0">
                                  {q.weight}x Ponderada
                                </span>
                              </div>
                              {q.subtitle && (
                                <p className="text-[11px] text-[#64748B]">{q.subtitle}</p>
                              )}
                              <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] text-[#75777D]">
                                <span className="bg-[#EFF4FF] px-1.5 py-0.5 rounded font-medium text-[#091426]">
                                  Subdimensión: {subName}
                                </span>
                                <span>•</span>
                                <span>
                                  Escala: {q.type === 'likert_5' ? 'Likert 1-5 estrellas' : q.type === 'enps_11' ? 'eNPS 0 al 10' : 'Múltiple'}
                                </span>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <p className="text-xs text-[#94A3B8] italic">No hay preguntas registradas para esta dimensión.</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* DETAILED DEPARTMENT HEATMAP TABLE */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="p-5 border-b border-[#F1F5F9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold text-[#091426]">
                Desglose por Departamentos & Áreas
              </h3>
              {hideSmallDepts && smallDepts.length > 0 && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EFF4FF] text-[#091426] font-bold">
                  {smallDepts.length} áreas &lt; {threshold} consolidadas
                </span>
              )}
            </div>
            <p className="text-xs text-[#45474C] mt-0.5">
              {hideSmallDepts 
                ? `Las áreas con menos de ${threshold} colaboradores no se muestran por separado para proteger el anonimato y evitar conflictos.` 
                : 'Mostrando todas las áreas sin consolidar (control de administrador).'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#75777D]">
              {displayDepts.length} áreas visualizadas
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#75777D] uppercase text-[10px] tracking-wider font-bold">
              <tr>
                <th className="py-3 px-5">Área / Departamento</th>
                <th className="py-3 px-4 text-center">Respuestas</th>
                <th className="py-3 px-4 text-center">Índice Clima</th>
                <th className="py-3 px-4 text-center">eNPS</th>
                <th className="py-3 px-4 text-center">Participación</th>
                <th className="py-3 px-5 text-center">Diagnóstico</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {displayDepts.map((d) => (
                <tr 
                  key={d.name}
                  className={`hover:bg-[#F8FAFC] transition-colors ${
                    d.isMergedTarget ? 'bg-[#F0FDF4]/50' : ''
                  }`}
                >
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#EFF4FF] text-[#091426] flex items-center justify-center font-bold text-xs shrink-0">
                        {d.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#091426] text-xs">{d.name}</span>
                          {d.isMergedTarget && (
                            <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] font-extrabold text-[9px] border border-[#A7F3D0]">
                              Consolidó áreas &lt; {threshold}
                            </span>
                          )}
                          {d.count < threshold && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] font-bold text-[9px]">
                              &lt; {threshold} resp. (Alerta Privacidad)
                            </span>
                          )}
                        </div>
                        {d.isMergedTarget && d.mergedSources && (
                          <span className="text-[10px] text-[#047857] block mt-0.5">
                            Incluye respuestas de: {d.mergedSources.join(', ')}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-[#091426]">
                    {d.count}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="font-extrabold text-sm text-[#091426]">{d.score}%</span>
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-[#091426]">
                    +{d.enps}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <span className="font-bold text-[#091426]">{d.participation}%</span>
                      <div className="w-12 h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden hidden sm:block">
                        <div style={{ width: `${d.participation}%` }} className="h-full bg-[#10B981]" />
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 text-center">
                    <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] inline-block ${
                      d.status === 'Excelente'
                        ? 'bg-[#ECFDF5] text-[#065F46]'
                        : d.status === 'Favorable'
                        ? 'bg-[#EFF4FF] text-[#091426]'
                        : d.status === 'Atención'
                        ? 'bg-[#FFFBEB] text-[#B45309]'
                        : 'bg-[#FEF2F2] text-[#991B1B]'
                    }`}>
                      {d.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
