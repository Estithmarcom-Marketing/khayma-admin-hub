import api, { ADMIN_V1 } from "@/lib/axios";
import {
  ApiResponse,
  PaymentMethod,
  CreatePaymentMethodRequest,
  UpdatePaymentMethodRequest,
} from "@/types/api";

const BASE_PATH = `${ADMIN_V1}/payment-methods`;

const prepareFormData = (
  data: CreatePaymentMethodRequest | UpdatePaymentMethodRequest,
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

export const paymentMethodService = {
  getAll: async (): Promise<ApiResponse<PaymentMethod[]>> => {
    const response = await api.get(BASE_PATH);
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<PaymentMethod>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data;
  },

  getActive: async (): Promise<ApiResponse<PaymentMethod[]>> => {
    const response = await api.get(`${BASE_PATH}/active`);
    return response.data;
  },

  create: async (
    data: CreatePaymentMethodRequest,
  ): Promise<ApiResponse<PaymentMethod>> => {
    const formData = prepareFormData(data);
    const response = await api.post(BASE_PATH, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  update: async (
    id: number,
    data: UpdatePaymentMethodRequest,
  ): Promise<ApiResponse<PaymentMethod>> => {
    const formData = prepareFormData({ ...data, _method: "patch" });
    const response = await api.post(`${BASE_PATH}/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
