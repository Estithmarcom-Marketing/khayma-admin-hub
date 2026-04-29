import api, { ADMIN_V1 } from "@/lib/axios";
import {
  ApiResponse,
  DeliveryMethod,
  CreateDeliveryMethodRequest,
  UpdateDeliveryMethodRequest,
} from "@/types/api";
import { PaginationMeta } from "@/types/pagination";

const BASE_PATH = `${ADMIN_V1}/delivery-methods`;

const prepareFormData = (
  data: CreateDeliveryMethodRequest | UpdateDeliveryMethodRequest,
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

export interface DeliveryMethodPaginatedResponse {
  deliveryMethods: DeliveryMethod[];
  meta: PaginationMeta;
  links?: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  message?: string;
}

export const deliveryMethodService = {
  getAll: async (
    page: number = 1,
  ): Promise<DeliveryMethodPaginatedResponse> => {
    const response = await api.get(`${BASE_PATH}?page=${page}`);
    const data = response.data?.data || response.data;

    return {
      deliveryMethods: data.data || data.delivery_methods || [],
      meta: data.meta || {
        current_page: 1,
        from: 0,
        last_page: 1,
        per_page: 10,
        to: 0,
        total: 0,
      },
      links: data.links || {
        first: null,
        last: null,
        prev: null,
        next: null,
      },
      message: data.message,
    };
  },

  getById: async (id: number): Promise<DeliveryMethod> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    const data = response.data?.data || response.data;
    return data.delivery_method || data.data || data;
  },

  getActive: async (): Promise<ApiResponse<DeliveryMethod[]>> => {
    const response = await api.get(`${BASE_PATH}/active`);
    return response.data;
  },

  create: async (
    data: CreateDeliveryMethodRequest,
  ): Promise<ApiResponse<DeliveryMethod>> => {
    const formData = prepareFormData(data);
    const response = await api.post(BASE_PATH, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data?.data || response.data;
  },

  update: async (
    id: number,
    data: UpdateDeliveryMethodRequest,
  ): Promise<ApiResponse<DeliveryMethod>> => {
    const formData = prepareFormData({ ...data, _method: "patch" });
    const response = await api.post(`${BASE_PATH}/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data?.data || response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },
};
