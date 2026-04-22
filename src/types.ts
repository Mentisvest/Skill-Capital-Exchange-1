export interface Project {
  id: string;
  name: string;
  stage: 'Ideation' | 'MVP' | 'Growth' | 'Scale';
  mission: string;
  skillRequired: string;
  estimatedHours: number;
  hoursRemaining: number;
  totalTokenPool: number;
  tokensRemaining: number;
  founderId: string;
  createdAt: string;
}

export interface Investment {
  id: string;
  projectId: string;
  projectName: string;
  skillRequired: string;
  hourlyRate: number;
  hoursInvested: number;
  riskMultiplier: number;
  tokensEarned: number;
  investedAt: string;
}

export interface User {
  id: string;
  name: string;
  totalTokens: number;
  investments: Investment[];
}
