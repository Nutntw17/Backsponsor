export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

export function success<T>(message: string, data?: T): ApiResponse<T> {
  return { success: true, message, data };
}

export function error(message: string): ApiResponse {
  return { success: false, message };
}
