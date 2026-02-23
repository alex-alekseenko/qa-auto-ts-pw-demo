export interface ApiResponse<T = unknown> {
  status: number;
  data: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  results: T[];
  count: number;
  next: string | null;
  previous: string | null;
}
