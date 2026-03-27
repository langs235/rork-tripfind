import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_STORAGE_KEY = 'tripfind_token';
const API_BASE_URL = 'https://api.tripfind.app';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  errorCode?: string;
  statusCode?: number;
}

export interface ApiError {
  message: string;
  code: string;
  statusCode: number;
  retryable: boolean;
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface RequestConfig {
  method?: HttpMethod;
  body?: unknown;
  headers?: Record<string, string>;
  timeout?: number;
  skipAuth?: boolean;
  retries?: number;
}

const DEFAULT_TIMEOUT = 30000;
const DEFAULT_RETRIES = 2;
const RETRY_DELAY = 1000;

class ApiClient {
  private baseUrl: string;
  private defaultHeaders: Record<string, string>;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
  }

  private async getAuthToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
    } catch (error) {
      console.error('[ApiClient] Error getting auth token:', error);
      return null;
    }
  }

  private async buildHeaders(
    customHeaders?: Record<string, string>,
    skipAuth?: boolean
  ): Promise<Record<string, string>> {
    const headers = { ...this.defaultHeaders, ...customHeaders };

    if (!skipAuth) {
      const token = await this.getAuthToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  private isRetryableError(statusCode: number): boolean {
    return statusCode >= 500 || statusCode === 408 || statusCode === 429;
  }

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private parseError(statusCode: number, responseData?: unknown): ApiError {
    const errorMessages: Record<number, { message: string; code: string }> = {
      400: { message: 'Invalid request. Please check your input.', code: 'BAD_REQUEST' },
      401: { message: 'Please log in to continue.', code: 'UNAUTHORIZED' },
      403: { message: 'You do not have permission to perform this action.', code: 'FORBIDDEN' },
      404: { message: 'The requested resource was not found.', code: 'NOT_FOUND' },
      408: { message: 'Request timed out. Please try again.', code: 'TIMEOUT' },
      409: { message: 'A conflict occurred. Please refresh and try again.', code: 'CONFLICT' },
      422: { message: 'Unable to process your request.', code: 'UNPROCESSABLE' },
      429: { message: 'Too many requests. Please wait a moment.', code: 'RATE_LIMITED' },
      500: { message: 'Server error. Please try again later.', code: 'SERVER_ERROR' },
      502: { message: 'Service temporarily unavailable.', code: 'BAD_GATEWAY' },
      503: { message: 'Service temporarily unavailable.', code: 'SERVICE_UNAVAILABLE' },
      504: { message: 'Request timed out. Please try again.', code: 'GATEWAY_TIMEOUT' },
    };

    const defaultError = { message: 'An unexpected error occurred.', code: 'UNKNOWN_ERROR' };
    const errorInfo = errorMessages[statusCode] || defaultError;

    const serverMessage = typeof responseData === 'object' && responseData !== null
      ? (responseData as Record<string, unknown>).message || (responseData as Record<string, unknown>).error
      : null;

    return {
      message: typeof serverMessage === 'string' ? serverMessage : errorInfo.message,
      code: errorInfo.code,
      statusCode,
      retryable: this.isRetryableError(statusCode),
    };
  }

  async request<T>(
    endpoint: string,
    config: RequestConfig = {}
  ): Promise<ApiResponse<T>> {
    const {
      method = 'GET',
      body,
      headers: customHeaders,
      timeout = DEFAULT_TIMEOUT,
      skipAuth = false,
      retries = DEFAULT_RETRIES,
    } = config;

    const url = `${this.baseUrl}${endpoint}`;
    const headers = await this.buildHeaders(customHeaders, skipAuth);

    let lastError: ApiError | null = null;
    let attempts = 0;

    while (attempts <= retries) {
      try {
        console.log(`[ApiClient] ${method} ${endpoint} (attempt ${attempts + 1})`);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(url, {
          method,
          headers,
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        let responseData: unknown;
        const contentType = response.headers.get('content-type');
        if (contentType?.includes('application/json')) {
          responseData = await response.json();
        } else {
          responseData = await response.text();
        }

        if (!response.ok) {
          const error = this.parseError(response.status, responseData);
          console.error(`[ApiClient] Error ${response.status}:`, error.message);

          if (error.retryable && attempts < retries) {
            lastError = error;
            attempts++;
            await this.delay(RETRY_DELAY * attempts);
            continue;
          }

          return {
            success: false,
            error: error.message,
            errorCode: error.code,
            statusCode: response.status,
          };
        }

        console.log(`[ApiClient] ${method} ${endpoint} success`);
        return {
          success: true,
          data: responseData as T,
          statusCode: response.status,
        };
      } catch (error) {
        const isAbortError = error instanceof Error && error.name === 'AbortError';
        const isNetworkError = error instanceof TypeError;

        console.error(`[ApiClient] Request failed:`, error);

        if (isAbortError) {
          lastError = {
            message: 'Request timed out. Please try again.',
            code: 'TIMEOUT',
            statusCode: 408,
            retryable: true,
          };
        } else if (isNetworkError) {
          lastError = {
            message: 'Network error. Please check your connection.',
            code: 'NETWORK_ERROR',
            statusCode: 0,
            retryable: true,
          };
        } else {
          lastError = {
            message: 'An unexpected error occurred.',
            code: 'UNKNOWN_ERROR',
            statusCode: 0,
            retryable: false,
          };
        }

        if (lastError.retryable && attempts < retries) {
          attempts++;
          await this.delay(RETRY_DELAY * attempts);
          continue;
        }

        return {
          success: false,
          error: lastError.message,
          errorCode: lastError.code,
          statusCode: lastError.statusCode,
        };
      }
    }

    return {
      success: false,
      error: lastError?.message || 'Request failed after multiple attempts.',
      errorCode: lastError?.code || 'MAX_RETRIES_EXCEEDED',
      statusCode: lastError?.statusCode || 0,
    };
  }

  async get<T>(endpoint: string, config?: Omit<RequestConfig, 'method' | 'body'>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'GET' });
  }

  async post<T>(endpoint: string, body?: unknown, config?: Omit<RequestConfig, 'method' | 'body'>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'POST', body });
  }

  async put<T>(endpoint: string, body?: unknown, config?: Omit<RequestConfig, 'method' | 'body'>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'PUT', body });
  }

  async patch<T>(endpoint: string, body?: unknown, config?: Omit<RequestConfig, 'method' | 'body'>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'PATCH', body });
  }

  async delete<T>(endpoint: string, config?: Omit<RequestConfig, 'method' | 'body'>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();

export default apiClient;
