import Pusher from 'pusher-js';

let instance: Pusher | null = null;

export function getPusherClient(): Pusher {
  if (!instance) {
    instance = new Pusher(import.meta.env.VITE_PUSHER_APP_KEY as string, {
      cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER as string,
      channelAuthorization: {
        endpoint: '/broadcasting/auth',
        transport: 'ajax',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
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