import type { ThemeMode } from "@/config/theme";

export type { ThemeMode };

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: PaginationMeta;
}

export interface ApiErrorPayload {
  success: false;
  message: string;
  errors?: Array<{ field?: string; message: string }>;
}
