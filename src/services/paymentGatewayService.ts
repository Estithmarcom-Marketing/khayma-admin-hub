import api, { ADMIN_V1 } from '@/lib/axios';
import {
  ApiResponse,
  PaymentGateway,
  CreatePaymentGatewayRequest,
  UpdatePaymentGatewayRequest,
} from '@/types/api';

const BASE_PATH = `${ADMIN_V1}/payment-gateways`;

const prepareFormData = (
  data: CreatePaymentGatewayRequest | UpdatePaymentGatewayRequest,
) => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      if (value instanceof File) {
        formData.append(key, value);
      } else {
        formData.append(key, String(value));
      }
    }
  });

  return formData;
};

export const paymentGatewayService = {
  getAll: async (): Promise<ApiResponse<PaymentGateway[]>> => {
    const response = await api.get(BASE_PATH);
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<PaymentGateway>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data;
  },

  getActive: async (): Promise<ApiResponse<PaymentGateway[]>> => {
    const response = await api.get(`${BASE_PATH}/active`);
    return response.data;
  },

  create: async (data: CreatePaymentGatewayRequest): Promise<ApiResponse<PaymentGateway>> => {
    const formData = prepareFormData(data);
    const response = await api.post(BASE_PATH, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  update: async (id: number, data: UpdatePaymentGatewayRequest): Promise<ApiResponse<PaymentGateway>> => {
    const formData = prepareFormData({ ...data, _method: 'patch' });
    const response = await api.post(`${BASE_PATH}/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
