import Pusher from "pusher-js";

let instance: Pusher | null = null;

export function getPusherClient(): Pusher | null {
  if (instance) return instance;

  const key = import.meta.env.VITE_PUSHER_APP_KEY;
  const cluster = import.meta.env.VITE_PUSHER_APP_CLUSTER;
  const baseUrl = import.meta.env.VITE_PUSHER_BASE_URL;

  if (!key || !cluster || !baseUrl) {
    console.warn("Pusher is not configured — live notifications are disabled.");
    return null;
  }

  try {
    instance = new Pusher(key, {
      cluster,
      channelAuthorization: {
        endpoint: "/broadcasting/auth",
        transport: "ajax",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
        customHandler: async ({ socketId, channelName }, callback) => {
          try {
            const response = await fetch(`${baseUrl}/broadcasting/auth`, {
              method: "POST",
              headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
              },
              body: new URLSearchParams({
                socket_id: socketId,
                channel_name: channelName,
              }),
            });

            if (!response.ok) {
              callback(
                new Error(`Auth request failed: ${response.status}`),
                null,
              );
              return;
            }

            const data = await response.json();
            callback(null, data);
          } catch (error) {
            callback(error as Error, null);
          }
        },
      },
    });
  } catch (error) {
    console.warn("Failed to initialize Pusher — live notifications are disabled.", error);
    return null;
  }

  return instance;
}

export function disconnectPusher(): void {
  if (instance) {
    instance.disconnect();
    instance = null;
  }
}
