
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Retry settings
const MAX_RETRIES = 3;
const BASE_DELAY = 1000;

// Only retry requests that are safe to repeat.
const retryableMethods = ["get", "head", "options", "put", "delete"];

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

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log("API Request:", config.method, config.url);
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor with retry handling
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const config = error.config;

    if (!config || config.signal?.aborted) {
      return Promise.reject(error);
    }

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
      console.error("API Error:", error.message);
      return Promise.reject(error);
    }

    const delay = getRetryDelay(error, config.__retryCount);

    config.__retryCount += 1;

    console.log(
      `Retrying ${method.toUpperCase()} ${config.url}. Attempt ${config.__retryCount}/${MAX_RETRIES}`
    );

    await new Promise((resolve) => setTimeout(resolve, delay));

    if (config.signal?.aborted) {
      return Promise.reject(error);
    }

    return api(config);
  }
);

export default api;
