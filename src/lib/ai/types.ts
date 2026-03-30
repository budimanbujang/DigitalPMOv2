export interface RiskScore {
  projectId: string;
  projectName: string;
  score: number; // 0-100
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  factors: string[];
}

export interface BudgetForecast {
  projectId: string;
  projectName: string;
  totalBudget: number;
  currentSpend: number;
  forecastAtCompletion: number;
  variance: number;
  burnRate: number;
  status: 'ON_TRACK' | 'AT_RISK' | 'OVER_BUDGET';
}

export interface InsightResult {
  type: 'GAP_ANALYSIS' | 'RISK_ASSESSMENT' | 'RECOMMENDATION' | 'TREND' | 'FORECAST';
  title: string;
  content: string;
  confidence: number; // 0.6-0.95
  projectId?: string;
  metadata?: Record<string, unknown>;
}

export interface ChaseMessage {
  taskId: string;
  taskTitle: string;
  projectName: string;
  stakeholderId: string;
  stakeholderName: string;
  stakeholderEmail: string;
  message: string;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface AnalysisResult {
  risks: RiskScore[];
  budgetForecasts: BudgetForecast[];
  insights: InsightResult[];
  chaseMessages: ChaseMessage[];
  generatedAlerts: number;
  timestamp: Date;
}
