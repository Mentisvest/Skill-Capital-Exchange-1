import { Project, Investment, User } from './types';

const PROJECTS_KEY = 'mentisvest_projects';
const USER_KEY = 'mentisvest_user';
const AUTH_KEY = 'mentisvest_auth';

export interface AuthProfile {
  name: string;
  email: string;
}

export function getAuth(): AuthProfile | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuth(name: string, email: string): AuthProfile {
  const profile: AuthProfile = { name, email };
  localStorage.setItem(AUTH_KEY, JSON.stringify(profile));
  // Also update the display user name
  const user = getUser();
  user.name = name;
  saveUser(user);
  return profile;
}

export function clearAuth(): void {
  localStorage.removeItem(AUTH_KEY);
}

const SEED_PROJECTS: Project[] = [
  {
    id: 'proj_1',
    name: 'EcoTrace',
    stage: 'MVP',
    mission: 'Carbon tracking platform for SMEs to measure and offset their footprint in real time.',
    skillRequired: 'Full-Stack Development',
    estimatedHours: 120,
    hoursRemaining: 120,
    totalTokenPool: 18000,
    tokensRemaining: 18000,
    founderId: 'founder_1',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 'proj_2',
    name: 'LegalMind AI',
    stage: 'Ideation',
    mission: 'AI-powered legal document analysis for startup founders and early-stage companies.',
    skillRequired: 'Machine Learning Engineering',
    estimatedHours: 200,
    hoursRemaining: 200,
    totalTokenPool: 30000,
    tokensRemaining: 30000,
    founderId: 'founder_2',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'proj_3',
    name: 'Pulse Health',
    stage: 'Growth',
    mission: 'Wearable-integrated health analytics bringing clinical-grade insights to everyday users.',
    skillRequired: 'Product Design (UX/UI)',
    estimatedHours: 80,
    hoursRemaining: 80,
    totalTokenPool: 12000,
    tokensRemaining: 12000,
    founderId: 'founder_3',
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
  {
    id: 'proj_4',
    name: 'Nexus Finance',
    stage: 'MVP',
    mission: 'Decentralized treasury management for DAOs and Web3-native organizations.',
    skillRequired: 'Smart Contract Development',
    estimatedHours: 160,
    hoursRemaining: 160,
    totalTokenPool: 24000,
    tokensRemaining: 24000,
    founderId: 'founder_4',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'proj_5',
    name: 'Storycraft',
    stage: 'Ideation',
    mission: 'AI co-writing platform empowering independent authors to scale their creative output.',
    skillRequired: 'Growth Marketing',
    estimatedHours: 60,
    hoursRemaining: 60,
    totalTokenPool: 9000,
    tokensRemaining: 9000,
    founderId: 'founder_5',
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 'proj_6',
    name: 'FarmLink',
    stage: 'Scale',
    mission: 'Connecting small-scale African farmers to global commodity markets through mobile-first tech.',
    skillRequired: 'Mobile Development',
    estimatedHours: 100,
    hoursRemaining: 100,
    totalTokenPool: 15000,
    tokensRemaining: 15000,
    founderId: 'founder_6',
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
];

const SEED_USER: User = {
  id: 'user_current',
  name: 'Alex Kim',
  totalTokens: 0,
  investments: [],
};

export function getProjects(): Project[] {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (!raw) {
      localStorage.setItem(PROJECTS_KEY, JSON.stringify(SEED_PROJECTS));
      return SEED_PROJECTS;
    }
    return JSON.parse(raw) as Project[];
  } catch {
    return SEED_PROJECTS;
  }
}

export function saveProjects(projects: Project[]): void {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}

export function addProject(project: Omit<Project, 'id' | 'createdAt' | 'hoursRemaining' | 'tokensRemaining'>): Project {
  const projects = getProjects();
  const newProject: Project = {
    ...project,
    id: `proj_${Date.now()}`,
    hoursRemaining: project.estimatedHours,
    tokensRemaining: project.totalTokenPool,
    createdAt: new Date().toISOString(),
  };
  projects.unshift(newProject);
  saveProjects(projects);
  return newProject;
}

export function getUser(): User {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) {
      localStorage.setItem(USER_KEY, JSON.stringify(SEED_USER));
      return SEED_USER;
    }
    return JSON.parse(raw) as User;
  } catch {
    return SEED_USER;
  }
}

export function saveUser(user: User): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function recordInvestment(investment: Omit<Investment, 'id' | 'investedAt'>): { user: User; updatedProject: Project } {
  const user = getUser();
  const projects = getProjects();

  const newInvestment: Investment = {
    ...investment,
    id: `inv_${Date.now()}`,
    investedAt: new Date().toISOString(),
  };

  user.totalTokens += investment.tokensEarned;
  user.investments.unshift(newInvestment);
  saveUser(user);

  const projectIndex = projects.findIndex(p => p.id === investment.projectId);
  if (projectIndex >= 0) {
    projects[projectIndex].hoursRemaining = Math.max(0, projects[projectIndex].hoursRemaining - investment.hoursInvested);
    projects[projectIndex].tokensRemaining = Math.max(0, projects[projectIndex].tokensRemaining - investment.tokensEarned);
    saveProjects(projects);
    return { user, updatedProject: projects[projectIndex] };
  }

  return { user, updatedProject: projects[0] };
}
