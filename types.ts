
export interface Stock {
  code: string;
  name: string;
  relevance: number; // 0-100
  upsidePotential: string;
  reason: string;
  technicalSignal: 'Breakout' | 'Support' | 'Resistance' | 'Consolidation' | 'Overbought' | 'TrendFollowing';
  capitalPosition: string;
  stopLoss: string;
  todayPerformance: string; // 最新交易数据描述，如 "当前 15.23 (+4.5%)，成交显著放量"
}

export interface HotSector {
  name: string;
  logic: string;
  heat: number; // 0-100
}

export interface HotEvent {
  id: string;
  title: string;
  category: 'Policy' | 'Technology' | 'Meeting' | 'Macro';
  type: 'Positive' | 'Neutral' | 'Speculative';
  summary: string;
  shortTermImpact: string;
  longTermImpact: string;
  marketReaction: string;
  keyFactors: string[];
  policyIntent?: string; 
  impactScore: number;
  credibilityScore: number; 
  sentiment: 'Bullish' | 'Neutral' | 'Bearish'; 
  sourceTypes: ('Official' | 'Forum' | 'Social' | 'VerticalMedia')[]; 
  historicalAnalogy: string;
  crowdingScore: number;
  invalidatingPoint: string; // Detailed risk scenarios
  stocks: Stock[];
  sourceUrls: string[];
}

export interface AnalysisResult {
  events: HotEvent[];
  sectors: HotSector[];
  masterLogic: string;
  timestamp: string;
  marketSentiment: 'Bullish' | 'Neutral' | 'Bearish';
}
