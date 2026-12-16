import { 
  Company, 
  Employee, 
  Survey, 
  RecognitionKudo, 
  BurnoutAlert, 
  AuditLog, 
  DimensionDefinition,
  CompanyUser
} from '../types';

export const initialDimensionsConfig: DimensionDefinition[] = [
  {
    id: 'medio_ambiente',
    name: 'Medio Ambiente & Sostenibilidad',
    color: '#10B981',
    subdimensions: [
      { id: 'reciclaje', name: 'Reciclaje & Manejo de Residuos', description: 'Puntos limpios, separación de residuos y reducción de plásticos' },
      { id: 'eficiencia_energetica', name: 'Eficiencia Energética & Huella Verde', description: 'Ahorro de energía, papel y uso responsable de recursos' }
    ]
  },
  {
    id: 'puntualidad_movilidad',
    name: 'Puntualidad & Movilidad Laboral',
    color: '#D9531E',
    subdimensions: [
      { id: 'recorrido', name: 'Recorrido & Tiempos de Traslado', description: 'Rutas, conectividad vial y puntualidad en el arribo' },
      { id: 'movilizacion_propia', name: 'Movilización Propia & Transporte', description: 'Transporte corporativo, estacionamiento y facilidades para vehículos propios' }
    ]
  },
  {
    id: 'clima_pertenencia',
    name: 'Clima & Pertenencia',
    color: '#3B82F6',
    subdimensions: [
      { id: 'relaciones_equipo', name: 'Relaciones de Equipo & Respeto', description: 'Compañerismo, empatía y convivencia armónica' },
      { id: 'reconocimiento_orgullo', name: 'Reconocimiento & Orgullo', description: 'Sentido de pertenencia y eNPS laboral' }
    ]
  },
  {
    id: 'liderazgo_apoyo',
    name: 'Liderazgo & Gestión',
    color: '#8B5CF6',
    subdimensions: [
      { id: 'comunicacion_lider', name: 'Comunicación y Claridad Directiva', description: 'Objetivos claros, feedback continuo y escucha activa' },
      { id: 'soporte_recursos', name: 'Soporte y Recursos Operativos', description: 'Herramientas de trabajo y respaldo en contingencias' }
    ]
  }
];

export const initialCompanies: Company[] = [
  {
    id: 'comp-1',
    name: 'UPS Logistics & Supply Chain',
    slug: 'ups-logistics',
    industry: 'Logística Global & Envíos',
    totalEmployees: 1450,
    totalResponses: 1184,
    plan: 'Plan Corporativo Logistics Pro',
    surveyLink: 'https://aurahr.io/encuesta/ups-logistics-2026',
    hideSmallDeptsThreshold: true, // Regla de privacidad < 5 personas
    minAnonymityThreshold: 5,
    departments: [
      'Operaciones & Almacén',
      'Distribución & Choferes',
      'Atención al Cliente & Tracking',
      'Logística & Planificación Rutas',
      'Administración & Finanzas',
      'Seguridad e Higiene Industrial', // < 5 respuestas (4)
      'Innovación & Procesos Especiales' // < 5 respuestas (3)
    ],
    sedes: [
      'Hub Logístico Central (CDMX)',
      'Centro de Distribución Norte',
      'Terminal Aérea Carga',
      'Almacén Regional Pacífico'
    ],
    modalidades: [
      'Presencial (Almacén / Oficinas)',
      'En Terreno / Rutas de Reparto',
      'Híbrido',
      'Remoto (Soporte & Tracking)'
    ],
    turnos: [
      'Turno Mañana (06:00 - 14:00)',
      'Turno Tarde (14:00 - 22:00)',
      'Turno Nocturno (22:00 - 06:00)',
      'Jornada Administrativa Completa'
    ],
    departmentStats: [
      { name: 'Operaciones & Almacén', count: 485, score: 86, enps: 54, participation: 92, status: 'Excelente' },
      { name: 'Distribución & Choferes', count: 390, score: 81, enps: 45, participation: 88, status: 'Favorable' },
      { name: 'Atención al Cliente & Tracking', count: 175, score: 88, enps: 62, participation: 94, status: 'Excelente' },
      { name: 'Logística & Planificación Rutas', count: 95, score: 84, enps: 51, participation: 89, status: 'Favorable' },
      { name: 'Administración & Finanzas', count: 32, score: 89, enps: 65, participation: 91, status: 'Excelente' },
      { name: 'Seguridad e Higiene Industrial', count: 4, score: 75, enps: 25, participation: 80, status: 'Atención' }, // < 5
      { name: 'Innovación & Procesos Especiales', count: 3, score: 92, enps: 70, participation: 100, status: 'Excelente' }, // < 5
    ],
    climateIndex: 85,
    enpsScore: 56,
    participationRate: 90,

    // Control de Tiempo y Vigencia del Servicio
    accessStatus: 'active',
    accessExpiresAt: '2026-11-30',
    daysRemaining: 83,
    companyUsers: [
      {
        id: 'usr-ups-1',
        name: 'Carlos Valdés',
        email: 'carlos.valdes@ups.com',
        role: 'company_admin',
        status: 'active',
        createdDate: '15 Ene 2026',
        lastLogin: 'Hoy, 08:24 AM',
        tempPassword: 'UPS-Aura2026#Carlos',
        phone: '+52 55 4912 8841'
      },
      {
        id: 'usr-ups-2',
        name: 'Lorena Méndez',
        email: 'lorena.mendez@ups.com',
        role: 'company_viewer',
        status: 'active',
        createdDate: '02 Feb 2026',
        lastLogin: 'Ayer, 16:40 PM',
        tempPassword: 'UPS-Aura2026#Lorena',
        phone: '+52 55 3184 9022'
      }
    ],
    tokenExpirationDays: 14,
    emailSender: 'Aura Managed Cloud Mail (Seguridad TLS 1.3 & DKIM Firmado)',
    shaHashEnabled: true
  },
  {
    id: 'comp-2',
    name: 'FinTech Capital Hub',
    slug: 'fintech-capital',
    industry: 'Servicios Financieros Digitales',
    totalEmployees: 650,
    totalResponses: 546,
    plan: 'Plan Corporativo Pro',
    surveyLink: 'https://aurahr.io/encuesta/fintech-capital-2026',
    hideSmallDeptsThreshold: true,
    minAnonymityThreshold: 5,
    departments: [
      'Ingeniería & Producto',
      'Riesgos & Compliance',
      'Ventas & Growth',
      'Customer Care & Operaciones',
      'Personas & Cultura',
      'Auditoría Interna' // < 5 respuestas (2)
    ],
    sedes: ['Torre Reforma CDMX', 'WeWork Guadalajara', 'Hub Remoto LATAM'],
    modalidades: ['Remoto', 'Híbrido', 'Presencial'],
    turnos: ['Jornada Flexible', 'Horario Bancario Estándar'],
    departmentStats: [
      { name: 'Ingeniería & Producto', count: 240, score: 87, enps: 58, participation: 91, status: 'Excelente' },
      { name: 'Riesgos & Compliance', count: 98, score: 79, enps: 38, participation: 85, status: 'Favorable' },
      { name: 'Ventas & Growth', count: 112, score: 82, enps: 49, participation: 88, status: 'Favorable' },
      { name: 'Customer Care & Operaciones', count: 72, score: 76, enps: 31, participation: 81, status: 'Atención' },
      { name: 'Personas & Cultura', count: 22, score: 94, enps: 76, participation: 96, status: 'Excelente' },
      { name: 'Auditoría Interna', count: 2, score: 70, enps: 15, participation: 67, status: 'Atención' } // < 5
    ],
    climateIndex: 82,
    enpsScore: 51,
    participationRate: 84,

    // Control de Tiempo y Vigencia del Servicio
    accessStatus: 'active',
    accessExpiresAt: '2026-10-15',
    daysRemaining: 37,
    companyUsers: [
      {
        id: 'usr-fintech-1',
        name: 'Mariana Ríos',
        email: 'mariana.rios@fintechcapital.io',
        role: 'company_admin',
        status: 'active',
        createdDate: '10 Feb 2026',
        lastLogin: 'Hace 2 días',
        tempPassword: 'FinTech#Aura2026',
        phone: '+52 55 9012 3456'
      }
    ],
    tokenExpirationDays: 7,
    emailSender: 'Microsoft Exchange / Office 365 Relay',
    shaHashEnabled: true
  },
  {
    id: 'comp-3',
    name: 'Innova Retail & Logística',
    slug: 'innova-retail',
    industry: 'Retail & Centros Comerciales',
    totalEmployees: 980,
    totalResponses: 812,
    plan: 'Plan Empresa Retail',
    surveyLink: 'https://aurahr.io/encuesta/innova-retail-2026',
    hideSmallDeptsThreshold: false, // Regla inactiva por decisión del admin
    minAnonymityThreshold: 5,
    departments: [
      'Piso de Ventas & Cajas',
      'Bodega & Abastecimiento',
      'Atención a Clientes',
      'Visual Merchandising',
      'Seguridad Patrimonial',
      'Mantenimiento Técnico' // < 5 respuestas (4)
    ],
    sedes: ['Centro Comercial Santa Fe', 'Plaza Satélite', 'CEDI Tlalnepantla'],
    modalidades: ['Presencial en Tienda', 'Presencial Almacén'],
    turnos: ['Turno Apertura', 'Turno Cierre', 'Turno Intermedio'],
    departmentStats: [
      { name: 'Piso de Ventas & Cajas', count: 410, score: 78, enps: 34, participation: 84, status: 'Favorable' },
      { name: 'Bodega & Abastecimiento', count: 215, score: 74, enps: 28, participation: 80, status: 'Atención' },
      { name: 'Atención a Clientes', count: 98, score: 85, enps: 52, participation: 89, status: 'Excelente' },
      { name: 'Visual Merchandising', count: 52, score: 88, enps: 60, participation: 91, status: 'Excelente' },
      { name: 'Seguridad Patrimonial', count: 33, score: 72, enps: 22, participation: 75, status: 'Atención' },
      { name: 'Mantenimiento Técnico', count: 4, score: 68, enps: 10, participation: 60, status: 'Crítico' } // < 5
    ],
    climateIndex: 77,
    enpsScore: 36,
    participationRate: 83,

    // Control de Tiempo (Ejemplo: Licencia por Vencer / Vencida para probar)
    accessStatus: 'active',
    accessExpiresAt: '2026-09-20',
    daysRemaining: 12,
    companyUsers: [
      {
        id: 'usr-innova-1',
        name: 'Roberto Salgado',
        email: 'roberto.salgado@innovaretail.mx',
        role: 'company_admin',
        status: 'active',
        createdDate: '01 Mar 2026',
        lastLogin: 'Hace 5 días',
        tempPassword: 'Innova-Retail#2026',
        phone: '+52 55 7766 5544'
      }
    ],
    tokenExpirationDays: 21,
    emailSender: 'Google Workspace SMTP Relay',
    shaHashEnabled: true
  }
];

export const initialSurveys: Survey[] = [
  {
    id: 'surv-1',
    title: 'Evaluación Integral de Clima, Movilidad y Sostenibilidad 2026',
    companyId: 'comp-1',
    description: 'Diagnóstico corporativo ponderado con dimensiones de Medio Ambiente, Puntualidad/Movilidad, Clima Laboral y Liderazgo. 100% anónimo para los colaboradores.',
    status: 'active',
    revisionDate: '08 Sep 2026',
    estimatedMinutes: 4.0,
    anonymityThreshold: 5,
    targetAudience: 'all',
    targetDepartments: [],
    minTenureDays: 15,
    totalInvited: 1450,
    totalAnswered: 1184,
    reminderDays: [5, 10],
    dimensionsConfig: initialDimensionsConfig,
    questions: [
      // 1. DIMENSION: Medio Ambiente & Sostenibilidad
      // Subdimensión: Reciclaje
      {
        id: 'q-env-1',
        number: '01',
        title: '¿La empresa cuenta con puntos limpios adecuados y promueve activamente el reciclaje y separación de residuos?',
        subtitle: 'Evalúa la disponibilidad de contenedores diferenciados y cultura de reducción de plásticos en tu área.',
        type: 'likert_5',
        dimension: 'medio_ambiente',
        subdimension: 'reciclaje',
        required: true,
        weight: 1.5,
      },
      // Subdimensión: Eficiencia Energética
      {
        id: 'q-env-2',
        number: '02',
        title: '¿Consideras que en tu lugar de trabajo se fomenta el uso responsable de la energía eléctrica, agua y papel?',
        subtitle: 'Mide el compromiso tangible de la organización con la huella ecológica y sustentabilidad.',
        type: 'likert_5',
        dimension: 'medio_ambiente',
        subdimension: 'eficiencia_energetica',
        required: true,
        weight: 1.0,
      },

      // 2. DIMENSION: Puntualidad & Movilidad Laboral
      // Subdimensión: Recorrido & Tiempos de Traslado
      {
        id: 'q-mov-1',
        number: '03',
        title: '¿El tiempo de traslado y las rutas habituales hacia tu sede o ruta asignada te permiten llegar puntualmente?',
        subtitle: 'Evalúa la accesibilidad de las vías, tráfico cotidiano y previsibilidad de los tiempos de llegada.',
        type: 'likert_5',
        dimension: 'puntualidad_movilidad',
        subdimension: 'recorrido',
        required: true,
        weight: 1.5,
      },
      // Subdimensión: Movilización Propia & Transporte
      {
        id: 'q-mov-2',
        number: '04',
        title: '¿Cuentas con facilidades adecuadas para tu traslado diario (buses corporativos, estacionamiento seguro o facilidades para movilización propia)?',
        subtitle: 'Considera tanto transporte público, privado como unidades provistas por la empresa.',
        type: 'likert_5',
        dimension: 'puntualidad_movilidad',
        subdimension: 'movilizacion_propia',
        required: true,
        weight: 2.0, // Factor de alta relevancia
      },

      // 3. DIMENSION: Clima & Pertenencia
      // Subdimensión: Relaciones de equipo
      {
        id: 'q-cli-1',
        number: '05',
        title: '¿Sientes que en tu equipo de trabajo prevalece el respeto mutuo, compañerismo y apoyo sincero ante momentos de alta carga?',
        subtitle: 'Califica la calidad de la convivencia diaria entre compañeros.',
        type: 'likert_5',
        dimension: 'clima_pertenencia',
        subdimension: 'relaciones_equipo',
        required: true,
        weight: 1.5,
      },
      // Subdimensión: Reconocimiento & eNPS
      {
        id: 'q-cli-2',
        number: '06',
        title: '¿Qué tan probable es que recomiendes a esta empresa como un excelente lugar para trabajar a un amigo o colega?',
        subtitle: 'Puntúa de 0 (Nada probable) a 10 (Totalmente probable) para computar el eNPS organizacional.',
        type: 'enps_11',
        dimension: 'clima_pertenencia',
        subdimension: 'reconocimiento_orgullo',
        required: true,
        weight: 2.0,
      },

      // 4. DIMENSION: Liderazgo & Gestión
      // Subdimensión: Comunicación con el líder
      {
        id: 'q-lid-1',
        number: '07',
        title: '¿Tu líder directo comunica los objetivos con claridad y te brinda retroalimentación constructiva?',
        subtitle: 'Evalúa la frecuencia y calidad del diálogo con tu jefatura directa.',
        type: 'likert_5',
        dimension: 'liderazgo_apoyo',
        subdimension: 'comunicacion_lider',
        required: true,
        weight: 1.5,
      },
      // Pregunta abierta para sugerencias
      {
        id: 'q-lid-2',
        number: '08',
        title: 'Comentarios o propuestas de mejora en movilidad, sustentabilidad o clima laboral',
        subtitle: 'Tus comentarios son 100% anónimos y permiten sugerir soluciones directas a la gerencia.',
        type: 'open_text',
        dimension: 'liderazgo_apoyo',
        subdimension: 'soporte_recursos',
        required: false,
        weight: 1.0,
      }
    ]
  }
];

export const initialEmployees: Employee[] = [
  {
    id: 'admin-master',
    name: 'Planificación & Administración General',
    email: 'planificacion@jarygom.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
    companyId: 'comp-1',
    department: 'Dirección Corporativa',
    role: 'superadmin',
    roleTitle: 'Administrador Maestro Aura HR',
    status: 'active',
    manager: 'Junta Directiva',
    joinedDate: '01 Ene 2024',
    lastActivity: 'En línea ahora',
    uniqueSurveyToken: 'AURA-TK-MASTER',
    surveyCompleted: true,
    kudosCount: 42
  }
];

export const initialBurnoutAlerts: BurnoutAlert[] = [
  {
    id: 'alert-1',
    title: 'Fatiga por tiempos de traslado y rutas de reparto',
    level: 'high',
    department: 'Distribución & Choferes',
    description: '45% de los colaboradores reportan más de 90 minutos de recorrido por congestión vial en turno tarde.',
    detectedAgo: 'Hace 3 horas',
    actionText: 'Optimizar rutas y evaluar turnos escalonados'
  },
  {
    id: 'alert-2',
    title: 'Baja adopción en separación de reciclaje en almacén',
    level: 'medium',
    department: 'Operaciones & Almacén',
    description: 'Solicitud de mayores contenedores para plásticos de embalaje y cartón.',
    detectedAgo: 'Ayer',
    actionText: 'Instalar 4 nuevos puntos limpios de acopio'
  }
];

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'log-1',
    user: 'planificacion@jarygom.com (SuperAdmin)',
    role: 'superadmin',
    action: 'Creación de dimensiones jerárquicas: Medio Ambiente (Reciclaje, Eficiencia) y Puntualidad (Recorrido, Movilización).',
    time: 'Hace 5 minutos',
    status: 'success'
  },
  {
    id: 'log-2',
    user: 'Sistema de Licenciamiento',
    role: 'Sistema',
    action: 'Verificación de vigencia de contratos: UPS Logistics (83 días restantes), FinTech Capital (37 días), Innova Retail (12 días).',
    time: 'Hace 1 hora',
    status: 'info'
  },
  {
    id: 'log-3',
    user: 'Anonimato Garantizado (k-Anonimato)',
    role: 'Seguridad',
    action: 'Consolidación automática aplicada: Áreas con < 5 respuestas protegidas y agrupadas en área mayoritaria.',
    time: 'Hace 2 horas',
    status: 'success'
  }
];

export const initialKudos: RecognitionKudo[] = [];
