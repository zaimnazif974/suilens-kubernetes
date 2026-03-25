type NotificationEventData = {
  orderId: string;
  customerName: string;
  customerEmail: string;
  lensName: string;
  message: string;
  notificationId?: string;
};

type WsClient = {
  send: (data: string) => void;
};

const clients = new Set<WsClient>();

export function registerWsClient(client: WsClient) {
  clients.add(client);
}

export function unregisterWsClient(client: WsClient) {
  clients.delete(client);
}

export function broadcastOrderPlaced(data: NotificationEventData) {
  const payload = JSON.stringify({
    event: "order.placed",
    timestamp: new Date().toISOString(),
    data,
  });

  for (const client of clients) {
    try {
      client.send(payload);
    } catch (error) {
      console.error("Failed to send websocket notification:", error);
      clients.delete(client);
    }
  }
}
