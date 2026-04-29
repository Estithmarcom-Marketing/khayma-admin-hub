import Pusher from "pusher-js";

let instance: Pusher | null = null;

export function getPusherClient(): Pusher {
  if (!instance) {
    instance = new Pusher(import.meta.env.VITE_PUSHER_APP_KEY as string, {
      cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER as string,
      channelAuthorization: {
        endpoint: "/broadcasting/auth",
        transport: "ajax",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
        customHandler: async ({ socketId, channelName }, callback) => {
          try {
            const response = await fetch(import.meta.env.VITE_PUSHER_BASE_URL + "/broadcasting/auth", {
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
  }
  return instance;
}

export function disconnectPusher(): void {
  if (instance) {
    instance.disconnect();
    instance = null;
  }
}
