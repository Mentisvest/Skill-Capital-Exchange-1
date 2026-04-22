const API = '';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'investor' | 'founder';
  portfolioSubmitted: boolean;
  bio?: string | null;
  skills?: string[] | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  portfolioUrl?: string | null;
  yearsExperience?: number | null;
}

export interface ApiProject {
  id: string;
  name: string;
  stage: 'Ideation' | 'MVP' | 'Growth' | 'Scale';
  mission: string;
  description: string;
  skillRequired: string;
  estimatedHours: number;
  hoursRemaining: number;
  totalTokenPool: number;
  tokensRemaining: number;
  tokenPrice: string;
  teamMembers: { name: string; role: string }[];
  founderId: string | null;
  createdAt: string;
  investmentCount?: number;
}

export interface ApiInvestment {
  id: string;
  projectId: string;
  investorId: string;
  projectName: string;
  skillRequired: string;
  hourlyRate: number;
  hoursInvested: number;
  riskMultiplier: string;
  tokensEarned: number;
  investedAt: string;
}

async function req<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API}/api${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as any).error || `HTTP ${res.status}`);
  return data as T;
}

export const auth = {
  me: () => req<AuthUser>('/auth/me'),
  register: (body: { email: string; password: string; name: string; role: string }) =>
    req<AuthUser>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    req<AuthUser>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => req<{ ok: boolean }>('/auth/logout', { method: 'POST' }),
};

export const projects = {
  list: () => req<ApiProject[]>('/projects'),
  get: (id: string) => req<ApiProject>(`/projects/${id}`),
  create: (body: {
    name: string; stage: string; mission: string; description: string;
    skillRequired: string; estimatedHours: number; totalTokenPool: number;
    teamMembers: { name: string; role: string }[];
  }) => req<ApiProject>('/projects', { method: 'POST', body: JSON.stringify(body) }),
};

export const portfolio = {
  submit: (body: {
    bio: string;
    skills: string[];
    linkedinUrl?: string;
    githubUrl?: string;
    portfolioUrl?: string;
    yearsExperience?: number;
  }) => req<AuthUser>('/auth/portfolio', { method: 'PUT', body: JSON.stringify(body) }),
};

export const investments = {
  me: () => req<ApiInvestment[]>('/investments/me'),
  create: (body: {
    projectId: string; hourlyRate: number; hoursInvested: number;
    riskMultiplier: number; tokensEarned: number;
  }) => req<{ investment: ApiInvestment; project: ApiProject }>('/investments', { method: 'POST', body: JSON.stringify(body) }),
};
