import api, { ADMIN_V1 } from "@/lib/axios";
import { TrendStats, SimpleStats, SalesChartItem } from "@/types/stats";

const BASE_PATH = `${ADMIN_V1}/stats`;

export const statsService = {
  getOrdersStats: async (): Promise<TrendStats> => {
    const response = await api.get(`${BASE_PATH}/orders`);
    return response.data?.data || response.data;
  },

  getRevenueStats: async (): Promise<TrendStats> => {
    const response = await api.get(`${BASE_PATH}/revenue`);
    return response.data?.data || response.data;
  },

  getProductsStats: async (): Promise<SimpleStats> => {
    const response = await api.get(`${BASE_PATH}/products`);
    return response.data?.data || response.data;
  },

  getCustomersStats: async (): Promise<TrendStats> => {
    const response = await api.get(`${BASE_PATH}/customers`);
    return response.data?.data || response.data;
  },

  getPendingOrdersStats: async (): Promise<SimpleStats> => {
    const response = await api.get(`${BASE_PATH}/pending-orders`);
    return response.data?.data || response.data;
  },

  getSalesChartData: async (): Promise<SalesChartItem[]> => {
    const response = await api.get(`${BASE_PATH}/sales-chart`);
    return response.data?.data || response.data;
  },

  getOutOfStockCount: async (): Promise<SimpleStats> => {
    const response = await api.get(`${BASE_PATH}/variations/out-of-stock`);
    return { total: response.data?.data?.count || 0 };
  },
};
