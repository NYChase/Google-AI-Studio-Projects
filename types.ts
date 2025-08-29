export interface Tutorial {
  id: number;
  title: string;
  url: string;
  content: string;
}

export interface AnalysisResult {
  suggestedTitle: string;
  stuckPoints: string[];
  commonErrors: string[];
  estimatedTime: string;
  estimatedMinutes: number;

  // New quantitative metrics based on UX research principles
  predictedAchievability: number; // 0-100%
  cognitiveLoad: number; // 1-10 (1=low, 10=high)
  predictedEnablement: number; // 1-10 (1=low, 10=high)
  errorPotential: number; // 1-10 (1=low, 10=high)
}

export interface RankedResult extends AnalysisResult {
  id: number;
  title: string;
  url: string;
  rank: number;
  overallScore: number;
  feedback?: 'up' | 'down' | null;
}