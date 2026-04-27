import api, { ADMIN_V1 } from "@/lib/axios";
import {
  ApiResponse,
  Setting,
  CreateOrUpdateSettingRequest,
} from "@/types/api";

const BASE_PATH = `${ADMIN_V1}/settings`;

export const settingService = {
  get: async (): Promise<Setting> => {
    const response = await api.get(BASE_PATH);
    const data = response.data?.data || response.data;
    return data.data || data.setting || data;
  },

  createOrUpdate: async (
    data: CreateOrUpdateSettingRequest,
  ): Promise<ApiResponse<Setting>> => {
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

    const response = await api.post(BASE_PATH, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data?.data || response.data;
  },
};
