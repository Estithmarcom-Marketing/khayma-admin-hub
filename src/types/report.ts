export type ReportPeriod = 'day' | 'month' | 'year';

export interface SalesReportItem {
  period: string;
  total_revenue: number;
  orders_count: number;
  products_count: number;
}
