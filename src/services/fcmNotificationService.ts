import api, { ADMIN_V1 } from "@/lib/axios";
import {
  ApiResponse,
  SendToAllRequest,
  SendToUsersRequest,
  SendNotificationResult,
} from "@/types/api";

const BASE_PATH = `${ADMIN_V1}/fcm-notifications`;

export const fcmNotificationService = {
  sendToUsers: async (
    data: SendToUsersRequest,
  ): Promise<ApiResponse<SendNotificationResult>> => {
    const response = await api.post(`${BASE_PATH}/users`, data);
    return response.data;
  },

  sendToTopic: async (
    data: SendToAllRequest,
  ): Promise<ApiResponse<SendNotificationResult>> => {
    const response = await api.post(`${BASE_PATH}/topic`, data);
    return response.data;
  },
};
