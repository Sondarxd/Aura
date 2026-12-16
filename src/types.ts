export type UserRole = 'superadmin' | 'company_admin' | 'company_viewer' | 'employee';

export type UserStatus = 'active' | 'invited' | 'inactive' | 'suspended';

export type CompanyAccessStatus = 'active' | 'suspended' | 'expired';

export interface CompanyUser {
  id: string;
  name: string;
  email: string;
  role: 'company_admin' | 'company_viewer';
  status: 'active' | 'suspended';
  createdDate: string;
  lastLogin?: string;
  tempPassword?: string;
  phone?: string;
}

export interface DepartmentStat {
  name: string;
  count: number;
  score: number;
  enps: number;
  participation: number;
  status: 'Excelente' | 'Favorable' | 'Atención' | 'Crítico';
}

export interface SubdimensionStat {
  id: string;
  name: string;
  dimensionId: string;
  dimensionName: string;
  score: number;
  responsesCount: number;
  status: 'Excelente' | 'Favorable' | 'Atención' | 'Crítico';
  trend: string;
}

export interface DimensionStat {
  id: string;
  name: string;
  score: number;
  weight: number;
  responsesCount: number;
  subdimensions: SubdimensionStat[];
}

export interface Company {
  id: string;
  name: string;
  slug: string;
  industry: string;
  totalEmployees: number;
  totalResponses: number;
  plan: string;
  surveyLink: string;
  // Admin toggle: whether departments with < 5 responses are hidden and merged into the department with most responses
  hideSmallDeptsThreshold: boolean;
  minAnonymityThreshold: number; // default 5
  departments: string[];
  sedes: string[];
  modalidades: string[];
  turnos: string[];
  departmentStats: DepartmentStat[];
  climateIndex: number;
  enpsScore: number;
  participationRate: number;
  
  // Time and Access Control
  accessStatus: CompanyAccessStatus;
  accessExpiresAt: string; // e.g., '2026-12-31'
  daysRemaining: number;
  companyUsers: CompanyUser[];

  // Individual Security & Cryptographic Settings per Company
  tokenExpirationDays?: number; // e.g. 14 days
  emailSender?: string;
  shaHashEnabled?: boolean;
}

export interface AnonymousSurveySubmission {
  id: string;
  companyId: string;
  surveyId: string;
  department: string;
  tenure: string;
  sede: string;
  modalidad: string;
  edad: string;
  turno: string;
  answers: Record<string, any>;
  calculatedScore: number;
  submittedAt: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  avatar: string;
  companyId: string;
  department: string;
  role: UserRole;
  roleTitle: string;
  status: UserStatus;
  manager: string;
  joinedDate: string;
  lastActivity: string;
  tempPassword?: string;
  uniqueSurveyToken: string;
  surveyCompleted: boolean;
  surveyCompletedAt?: string;
  kudosCount: number;
  dailyMood?: string;
}

export type QuestionType = 'likert_5' | 'enps_11' | 'multiple_choice' | 'open_text';

export interface SubdimensionDefinition {
  id: string;
  name: string;
  description?: string;
}

export interface DimensionDefinition {
  id: string;
  name: string;
  color?: string;
  subdimensions: SubdimensionDefinition[];
}

export interface SurveyQuestion {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  type: QuestionType;
  dimension: string; // e.g. 'medio_ambiente', 'puntualidad_movilidad', 'clima_pertenencia', 'liderazgo'
  subdimension: string; // e.g. 'reciclaje', 'recorrido', 'movilizacion_propia'
  required: boolean;
  weight: number; // Factor de ponderación para el cálculo de porcentaje (e.g., 1.0, 1.2, 1.5, 2.0)
  options?: string[];
  maxSelections?: number;
}

export interface Survey {
  id: string;
  title: string;
  companyId: string;
  description: string;
  status: 'active' | 'draft' | 'closed';
  revisionDate: string;
  estimatedMinutes: number;
  anonymityThreshold: number; // Mínimo de respuestas para desagregar (e.g. 5)
  targetAudience: 'all' | 'departments';
  targetDepartments: string[];
  minTenureDays: number;
  totalInvited: number;
  totalAnswered: number;
  dimensionsConfig: DimensionDefinition[];
  questions: SurveyQuestion[];
  reminderDays: number[];
}

export interface SurveySubmission {
  id: string;
  surveyId: string;
  companyId: string;
  tokenHash: string;
  department: string;
  answers: Record<string, any>;
  calculatedScorePercent: number;
  submittedAt: string;
}

export interface RecognitionKudo {
  id: string;
  fromName: string;
  fromRole: string;
  fromAvatar: string;
  toName: string;
  toRole?: string;
  badge: string;
  badgeColor?: string;
  message: string;
  likes: number;
  commentsCount: number;
  timestamp: string;
  likedByCurrentUser?: boolean;
}

export interface BurnoutAlert {
  id: string;
  title: string;
  level: 'high' | 'medium' | 'low';
  department: string;
  description: string;
  detectedAgo: string;
  actionText: string;
}

export interface AuditLog {
  id: string;
  user: string;
  role: string;
  action: string;
  time: string;
  status: 'success' | 'warning' | 'info';
}
