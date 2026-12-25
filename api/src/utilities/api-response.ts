export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: Record<string, unknown>;
}

export function ok<T>(data: T, message?: string, meta?: Record<string, unknown>): ApiResponse<T> {
  return { success: true, ...(message ? { message } : {}), data, ...(meta ? { meta } : {}) };
}

export function fail(message: string, meta?: Record<string, unknown>): ApiResponse<never> {
  return { success: false, message, ...(meta ? { meta } : {}) };
}
