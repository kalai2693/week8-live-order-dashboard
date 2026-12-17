
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

const authApi = axios.create({
  baseURL: "http://localhost:5000/api/auth",
  timeout: 10000,
});

const MAX_RETRIES = 3;
const BASE_DELAY = 1000;

const retryableMethods = ["get", "head", "options", "put", "delete"];

let refreshPromise = null;

function getRetryDelay(error, retryCount) {
  const retryAfter = error.response?.headers?.["retry-after"];

  if (retryAfter) {
    const seconds = Number(retryAfter);

    if (Number.isFinite(seconds)) {
      return Math.max(0, seconds * 1000);
    }

    const dateDelay = new Date(retryAfter).getTime() - Date.now();

    if (Number.isFinite(dateDelay) && dateDelay > 0) {
      return dateDelay;
    }
  }

  return BASE_DELAY * Math.pow(2, retryCount);
}

// Attach access token
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Refresh access token
async function refreshAccessToken() {
  const refreshToken = sessionStorage.getItem("refreshToken");

  if (!refreshToken) {
    throw new Error("Refresh token missing");
  }

  const response = await authApi.post("/refresh", {
    refreshToken,
  });

  const newAccessToken = response.data.accessToken;
  const newRefreshToken = response.data.refreshToken;

  sessionStorage.setItem("accessToken", newAccessToken);
  sessionStorage.setItem("refreshToken", newRefreshToken);

  return newAccessToken;
}

// Response interceptor
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const config = error.config;

    if (!config || config.signal?.aborted) {
      return Promise.reject(error);
    }

    // Handle expired access token
    if (
      error.response?.status === 401 &&
      !config.__isRetryAfterRefresh
    ) {
      config.__isRetryAfterRefresh = true;

      try {
        if (!refreshPromise) {
          refreshPromise = refreshAccessToken().finally(() => {
            refreshPromise = null;
          });
        }

        const newToken = await refreshPromise;

        config.headers.Authorization = `Bearer ${newToken}`;

        return api(config);
      } catch (refreshError) {
        sessionStorage.removeItem("accessToken");
        sessionStorage.removeItem("refreshToken");

        window.location.reload();

        return Promise.reject(refreshError);
      }
    }

    // Existing retry handling
    const method = (config.method || "get").toLowerCase();

    const retryableStatus =
      !error.response ||
      error.response.status === 429 ||
      error.response.status >= 500;

    config.__retryCount = config.__retryCount || 0;

    if (
      !retryableMethods.includes(method) ||
      !retryableStatus ||
      config.__retryCount >= MAX_RETRIES
    ) {
      return Promise.reject(error);
    }

    const delay = getRetryDelay(error, config.__retryCount);

    config.__retryCount += 1;

    await new Promise((resolve) => setTimeout(resolve, delay));

    if (config.signal?.aborted) {
      return Promise.reject(error);
    }

    return api(config);
  }
);

export default api;
