import api, { ADMIN_V1 } from '@/lib/axios';
import { SalesReportItem, ReportPeriod } from '@/types/report';

const BASE_PATH = `${ADMIN_V1}/reports`;

export const reportService = {
  getSalesByDate: async (period?: ReportPeriod): Promise<SalesReportItem[]> => {
    const params = new URLSearchParams();
    if (period) params.append('period', period);
    const response = await api.get(`${BASE_PATH}/sales/by-date?${params.toString()}`);
    return response.data?.data || response.data;
  },
};
