<template>
  <v-container class="py-8" max-width="800">
    <v-card>
      <v-card-title>Live Order Notifications</v-card-title>
      <v-divider></v-divider>
      <v-card-subtitle class="pt-3">
        WebSocket: {{ wsStatus }}
      </v-card-subtitle>

      <v-card-text class="py-6" style="min-height: 500px">
        <div
          v-if="notifications.length === 0"
          class="text-center text-grey py-8"
        >
          <p class="text-sm">No notifications yet</p>
        </div>

        <div v-else>
          <div
            v-for="(notification, index) in notifications"
            :key="index"
            class="mb-4 pb-4"
            :style="
              index < notifications.length - 1
                ? 'border-bottom: 1px solid #eee;'
                : ''
            "
          >
            <p class="text-sm ma-0">
              Order placed for {{ notification.data.lensName }} by
              {{ notification.data.customerName }}
            </p>
            <p class="text-xs text-grey-darken-1 mt-1">
              {{ formatTime(notification.timestamp) }}
            </p>
          </div>
        </div>
      </v-card-text>

      <v-divider v-if="notifications.length > 0"></v-divider>
      <v-card-actions v-if="notifications.length > 0">
        <v-spacer></v-spacer>
        <v-btn size="small" variant="text" @click="clearNotifications">
          Clear
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-container>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";

const notifications = ref([]);
const wsStatus = ref("connecting");

const WS_URL =
  import.meta.env.VITE_NOTIFICATION_WS || "ws://localhost:3003/ws/notifications";

let socket = null;
let reconnectTimer = null;

function connectWebSocket() {
  wsStatus.value = "connecting";
  socket = new WebSocket(WS_URL);

  socket.onopen = () => {
    wsStatus.value = "connected";
  };

  socket.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data);
      if (payload.event !== "order.placed") return;

      notifications.value.unshift({
        timestamp: payload.timestamp,
        data: payload.data,
      });
    } catch (error) {
      console.error("Failed to parse websocket payload:", error);
    }
  };

  socket.onclose = () => {
    wsStatus.value = "disconnected";
    reconnectTimer = window.setTimeout(() => {
      connectWebSocket();
    }, 2000);
  };

  socket.onerror = () => {
    wsStatus.value = "error";
  };
}

function formatTime(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function clearNotifications() {
  notifications.value = [];
}

onMounted(() => {
  connectWebSocket();
});

onBeforeUnmount(() => {
  if (reconnectTimer) {
    window.clearTimeout(reconnectTimer);
  }
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.close();
  }
});
</script>
