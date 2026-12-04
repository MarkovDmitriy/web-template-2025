import axios from "axios";

export const API_URL = import.meta.env?.VITE_API_URL ?? "http://localhost:5174";

export class ApiError extends Error {
  constructor(code, { status = null, cause } = {}) {
    super(code, { cause });
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

export class HttpClient {
  constructor(baseURL, { timeout = 8000 } = {}) {
    this.instance = axios.create({
      baseURL,
      timeout,
      // Readable repeated params (workType=Remote&workType=Hybrid) instead of axios's workType[]=…
      paramsSerializer: { indexes: null }
    });
    this.instance.interceptors.response.use(
      (response) => response,
      (error) => Promise.reject(HttpClient.normalize(error))
    );
  }

  static normalize(error) {
    if (axios.isCancel(error)) {
      return new ApiError("cancelled", { cause: error });
    }
    if (error.response) {
      const { status } = error.response;
      return new ApiError(status === 404 ? "notFound" : "status", { status, cause: error });
    }
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return new ApiError("timeout", { cause: error });
    }
    return new ApiError("network", { cause: error });
  }

  get(url, config) {
    return this.instance.get(url, config);
  }

  post(url, data, config) {
    return this.instance.post(url, data, config);
  }

  patch(url, data, config) {
    return this.instance.patch(url, data, config);
  }
}

export const http = new HttpClient(API_URL);
