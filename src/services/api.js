
/* =========================================================
   MULTISTREAMS API SERVICE
   ========================================================= */

// Development may use the local backend. Production always uses the
// current website origin (https://multistreams.id) through the Nginx proxy.
const API_BASE_URL = import.meta.env.DEV
  ? (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000")
  : "";

/* =========================================================
   API REQUEST HELPER
   ========================================================= */

async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,

      // Mengirim session cookie ke backend
      credentials: "include",

      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "API request failed");
    }

    return data;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
}

/* =========================================================
   API
   ========================================================= */

export const api = {
  /* =========================================================
     SYSTEM STATUS
     ========================================================= */

  async getStatus() {
    return apiRequest("/api/status");
  },

  async sendPresenceHeartbeat() {
    return apiRequest("/api/auth/heartbeat", { method: "POST" });
  },

  async getAdminUsers() {
    return apiRequest("/api/admin/users");
  },

  async deleteAdminUser(userId) {
    if (!userId) throw new Error("User ID tidak valid.");
    return apiRequest(`/api/admin/users/${encodeURIComponent(userId)}`, {
      method: "DELETE",
    });
  },

  /* =========================================================
     UPDATE USER PROFILE
     ========================================================= */

  async getUserPreferences() {
    return apiRequest("/api/auth/preferences");
  },

  async updateUserPreferences(preferences) {
    return apiRequest("/api/auth/preferences", { method: "PUT", body: JSON.stringify(preferences) });
  },

  async updateProfile(profileData) {
    return apiRequest("/api/auth/profile", {
      method: "PUT",
      body: JSON.stringify(profileData),
    });
  },

  async requestEmailChange(data) {
    return apiRequest("/api/auth/email-change/request", { method: "POST", body: JSON.stringify(data) });
  },

  async verifyEmailChange(token) {
    return apiRequest("/api/auth/email-change/verify", { method: "POST", body: JSON.stringify({ token }) });
  },

  /* =========================================================
     DESTINATIONS API
     ========================================================= */

  async getDestinations() {
    return apiRequest("/api/destinations");
  },

  async getDestinationById(id) {
    return apiRequest(`/api/destinations/${id}`);
  },

  async createDestination(destinationData) {
    return apiRequest("/api/destinations", {
      method: "POST",
      body: JSON.stringify(destinationData),
    });
  },

  async updateDestination(id, destinationData) {
    return apiRequest(`/api/destinations/${id}`, {
      method: "PUT",
      body: JSON.stringify(destinationData),
    });
  },

  async deleteDestination(id) {
    return apiRequest(`/api/destinations/${id}`, {
      method: "DELETE",
    });
  },
    /* -------------------------------------------------------
    GET CHANNEL LIMIT USAGE
    ------------------------------------------------------- */

    async getChannelLimitUsage() {
       return apiRequest("/api/destinations/channel-limit");
},

  /* =========================================================
     SOURCES API
     ========================================================= */

  async getSources() {
    return apiRequest("/api/sources");
  },

  async getAccountStreamKey() {
    return apiRequest("/api/sources/stream-key");
  },

  async resetAccountStreamKey() {
    return apiRequest("/api/sources/stream-key/reset", { method: "POST" });
  },

  async getSourceById(id) {
    return apiRequest(`/api/sources/${id}`);
  },

  async createSource(data) {
    return apiRequest("/api/sources", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async updateSource(id, data) {
    return apiRequest(`/api/sources/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async deleteSource(id) {
    return apiRequest(`/api/sources/${id}`, {
      method: "DELETE",
    });
  },

  /* =========================================================
     ACTIVITY LOG API
     ========================================================= */

  async getActivityLogs() {
    return apiRequest("/api/activity-logs");
  },

  async createActivityLog(logData) {
    return apiRequest("/api/activity-logs", {
      method: "POST",
      body: JSON.stringify(logData),
    });
  },

  async clearActivityLogs() {
    return apiRequest("/api/activity-logs", {
      method: "DELETE",
    });
  },

  /* =========================================================
     FORWARDER STATUS API
     ========================================================= */

  async getForwarderStatuses() {
    return apiRequest("/api/forwarders/status");
  },

  /* =========================================================
     NOTIFICATION API
     ========================================================= */

  async getNotifications() {
    return apiRequest("/api/notifications");
  },

  async markNotificationAsRead(id) {
    return apiRequest(`/api/notifications/${id}/read`, {
      method: "PATCH",
    });
  },

  async markAllNotificationsAsRead() {
    return apiRequest("/api/notifications/read-all", {
      method: "PATCH",
    });
  },

  async clearNotifications() {
    return apiRequest("/api/notifications", {
      method: "DELETE",
    });
  },

  /* =========================================================
     CHANNEL LIMIT REQUEST API
     ========================================================= */

  /* ---------------------------------------------------------
     USER: GET CHANNEL LIMIT STATUS
     --------------------------------------------------------- */

  async getChannelLimitStatus() {
    return apiRequest("/api/channel-limit-requests/my/status");
  },

  /* ---------------------------------------------------------
     USER: GET MY REQUEST HISTORY
     --------------------------------------------------------- */

  async getMyChannelLimitRequests() {
    return apiRequest("/api/channel-limit-requests/my");
  },

  /* ---------------------------------------------------------
     USER: CREATE CHANNEL LIMIT REQUEST
     --------------------------------------------------------- */

  async createChannelLimitRequest(requestData) {
    return apiRequest("/api/channel-limit-requests", {
      method: "POST",
      body: JSON.stringify(requestData),
    });
  },

  /* ---------------------------------------------------------
     USER: CANCEL CHANNEL LIMIT REQUEST
     --------------------------------------------------------- */

  async cancelChannelLimitRequest(id) {
    return apiRequest(`/api/channel-limit-requests/${id}/cancel`, {
      method: "PATCH",
    });
  },

  /* ---------------------------------------------------------
     ADMIN: GET ALL CHANNEL LIMIT REQUESTS
     --------------------------------------------------------- */

  async getAllChannelLimitRequests() {
    return apiRequest("/api/channel-limit-requests/admin");
  },

    /* ---------------------------------------------------------
     ADMIN: APPROVE CHANNEL LIMIT REQUEST
     --------------------------------------------------------- */

  async approveChannelLimitRequest(id, approvalData = {}) {
    if (!id) {
      throw new Error("Request ID is required.");
    }

    const {
      duration,
      durationDays,
    } = approvalData;

    if (!duration) {
      throw new Error("Grant duration is required.");
    }

    return apiRequest(
      `/api/channel-limit-requests/${id}/approve`,
      {
        method: "PATCH",
        body: JSON.stringify({
          duration,
          ...(duration === "custom"
            ? { durationDays: Number(durationDays) }
            : {}),
        }),
      }
    );
  },

  /* ---------------------------------------------------------
     ADMIN: REJECT CHANNEL LIMIT REQUEST
     --------------------------------------------------------- */

  async rejectChannelLimitRequest(id, rejectionNote = "") {
    return apiRequest(`/api/channel-limit-requests/${id}/reject`, {
      method: "PATCH",
      body: JSON.stringify({
        note: rejectionNote,
      }),
    });
  },

  /* =========================================================
     YOUTUBE OAUTH & LIVE API
     ========================================================= */

  async getYouTubeStatus() {
    return apiRequest("/api/oauth/status");
  },

  async disconnectYouTube() {
    return apiRequest("/api/oauth/youtube", { method: "DELETE" });
  },

  async createYouTubeLive(configuration) {
    return apiRequest("/api/youtube/live/configuration", {
      method: "POST",
      body: JSON.stringify(configuration),
    });
  },

  /* =========================================================
     FACEBOOK OAUTH & LIVE API
     ========================================================= */

  async getFacebookStatus() {
    return apiRequest("/api/oauth/facebook/status");
  },

  async getFacebookPages() {
    return apiRequest("/api/oauth/facebook/pages");
  },

  async disconnectFacebook() {
    return apiRequest("/api/oauth/facebook/disconnect", {
      method: "DELETE",
    });
  },

  async createFacebookLive(configuration) {
    return apiRequest("/api/facebook/live/configuration", {
      method: "POST",
      body: JSON.stringify(configuration),
    });
  },

  /* =========================================================
     TIKTOK LIVE MONITOR API
     ========================================================= */

  async getTikTokMonitorStatus() {
    return apiRequest("/api/tiktok/monitor/status");
  },

  async connectTikTokMonitor(username) {
    return apiRequest("/api/tiktok/monitor/connect", {
      method: "POST",
      body: JSON.stringify({ username }),
    });
  },

  async disconnectTikTokMonitor() {
    return apiRequest("/api/tiktok/monitor/disconnect", {
      method: "DELETE",
    });
  },

  /* =========================================================
     DUITKU BILLING & ADMIN PAYMENT API
     ========================================================= */

  async getMyBilling() {
    return apiRequest("/api/payments/me");
  },

  async createPaymentCheckout() {
    return apiRequest("/api/payments/checkout", { method: "POST", body: JSON.stringify({}) });
  },

  async downloadPaymentInvoice(referenceId) {
    if (!referenceId) throw new Error("Nomor transaksi tidak valid.");
    const response = await fetch(
      `${API_BASE_URL}/api/payments/invoice/${encodeURIComponent(referenceId)}`,
      { credentials: "include" }
    );
    if (!response.ok) {
      let message = "Nota pembayaran tidak dapat diunduh.";
      try {
        const payload = await response.json();
        message = payload.message || message;
      } catch { /* Response may be a PDF or an empty error body. */ }
      throw new Error(message);
    }
    return response.blob();
  },

  async getAdminPaymentTransactions() {
    return apiRequest("/api/payments/admin/transactions");
  },

  async getAdminPaymentGatewayStatus() {
    return apiRequest("/api/payments/admin/gateway-status");
  },

  /* =========================================================
     SYSTEM INFORMATION API
     ========================================================= */

  async getSystemInfo() {
    return apiRequest("/api/system/info");
  },
};
