// Cliente de la API PHP (public/api/index.php).
import type { AuditLog, Company, Survey } from './types';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: 'superadmin' | 'company_admin' | 'company_viewer';
  companyId?: string | null;
  companyName?: string | null;
  mustChangePassword?: boolean;
}

export interface BootstrapData {
  user: SessionUser;
  companies: Company[];
  surveys: Record<string, Survey>;
  auditLogs: AuditLog[];
}

export interface ResultsBlock {
  score: number;
  favorable: number;
  neutral: number;
  unfavorable: number;
  answers: number;
}

export interface CompanyResults {
  responses: number;
  threshold: number;
  suppressed: boolean;
  climate: number;
  enps: number;
  favorable: number;
  neutral: number;
  unfavorable: number;
  dimensions: Record<string, ResultsBlock & { subdimensions: Record<string, ResultsBlock> }>;
}

export interface PublicSurvey {
  company: Pick<Company, 'id' | 'name' | 'departments' | 'sedes' | 'modalidades' | 'turnos' | 'surveyLink' | 'minAnonymityThreshold'>;
  survey: Survey;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const BASE = '/api/index.php';

async function request<T>(route: string, opts: { method?: 'GET' | 'POST'; body?: unknown; query?: Record<string, string> } = {}): Promise<T> {
  const params = new URLSearchParams({ r: route, ...(opts.query || {}) });
  const method = opts.method || 'GET';
  let res: Response;
  try {
    res = await fetch(`${BASE}?${params.toString()}`, {
      method,
      credentials: 'same-origin',
      headers: method === 'POST' ? { 'Content-Type': 'application/json', 'X-Aura': '1' } : undefined,
      body: method === 'POST' ? JSON.stringify(opts.body ?? {}) : undefined,
    });
  } catch {
    throw new ApiError(0, 'No hay conexión con el servidor.');
  }
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    throw new ApiError(res.status, 'El servidor respondió algo inesperado. Revisa que la carpeta api esté subida.');
  }
  if (!res.ok) throw new ApiError(res.status, data?.error || 'Error del servidor.');
  return data as T;
}

export const api = {
  me: () => request<{ user: SessionUser | null }>('me'),
  login: (email: string, password: string) => request<{ user: SessionUser }>('login', { method: 'POST', body: { email, password } }),
  logout: () => request<{ ok: boolean }>('logout', { method: 'POST' }),
  changePassword: (current: string, next: string) =>
    request<{ user: SessionUser }>('change_password', { method: 'POST', body: { current, new: next } }),

  bootstrap: () => request<BootstrapData>('bootstrap'),
  results: (companyId: string, filters: Record<string, string>) =>
    request<CompanyResults>('results', { query: { companyId, ...filters } }),

  createCompany: (data: Record<string, unknown>) =>
    request<{ company: Company; mailSent: boolean }>('create_company', { method: 'POST', body: data }),
  updateCompany: (companyId: string, changes: Record<string, unknown>) =>
    request<{ company: Company }>('update_company', { method: 'POST', body: { companyId, ...changes } }),
  addUser: (companyId: string, user: { name: string; email: string; role: string; phone?: string }) =>
    request<{ company: Company; mailSent: boolean }>('add_user', { method: 'POST', body: { companyId, ...user } }),
  setUserStatus: (userId: string, status: 'active' | 'suspended') =>
    request<{ company: Company }>('set_user_status', { method: 'POST', body: { userId, status } }),
  resetPassword: (userId: string) =>
    request<{ company: Company; mailSent: boolean }>('reset_password', { method: 'POST', body: { userId } }),
  saveSurvey: (companyId: string, survey: Survey) =>
    request<{ survey: Survey }>('save_survey', { method: 'POST', body: { companyId, survey } }),
  logCheckin: (companyId: string, department: string) =>
    request<{ ok: boolean }>('log_checkin', { method: 'POST', body: { companyId, department } }),

  publicSurvey: (token: string) => request<PublicSurvey>('public_survey', { query: { t: token } }),
  submit: (token: string, data: Record<string, unknown>) =>
    request<{ score: number; receipt: string }>('submit', { method: 'POST', body: { t: token, ...data } }),
};
