import api, { ADMIN_V1 } from "@/lib/axios";
import { ApiResponse, ContactMessage, MarkContactedRequest } from "@/types/api";

const BASE_PATH = `${ADMIN_V1}/contact-us`;

export interface ContactUsListResponse {
  contact_us: ContactMessage[];
  message?: string;
}

export const contactUsService = {
  // Get all messages with optional filter and search
  getAll: async (
    contacted?: boolean,
    search?: string,
  ): Promise<ContactUsListResponse> => {
    // ✅ Fix: use axios `params` option instead of manually building URL strings
    const params: Record<string, string> = {};

    if (contacted !== undefined) {
      params.contacted = contacted ? "1" : "0";
    }

    if (search) {
      params.search = search;
    }

    const response = await api.get(BASE_PATH, { params });
    const data = response.data?.data || response.data;

    return {
      contact_us: data.contact_us || data.data || [],
      message: data.message,
    };
  },

  // Get single message by ID
  getById: async (id: string): Promise<ContactMessage> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    const data = response.data?.data || response.data;
    return data.message || data.data || data;
  },

  // Mark message as contacted
  markAsContacted: async (id: string): Promise<ApiResponse<ContactMessage>> => {
    // ✅ Fix: both mark/cancel were identical — split into separate clear payloads
    const payload: MarkContactedRequest = {
      _method: "patch",
      contacted: true,
    };

    const response = await api.post(`${BASE_PATH}/${id}`, payload);
    return response.data?.data || response.data;
  },

  // Cancel contacted status
  cancelContacted: async (id: string): Promise<ApiResponse<ContactMessage>> => {
    const payload: MarkContactedRequest = {
      _method: "patch",
      contacted: false,
    };

    const response = await api.post(`${BASE_PATH}/${id}`, payload);
    return response.data?.data || response.data;
  },

  // Delete a message
  delete: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },
};
