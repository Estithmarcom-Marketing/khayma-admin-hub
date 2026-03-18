export interface TrendStats {
  total: number;
  percentage_change: number;
  trend: 'up' | 'down' | 'neutral';
}

export interface SimpleStats {
  total: number;
}

export interface SalesChartItem {
  month: string;
  sales: number;
}
