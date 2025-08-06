export interface ApiError {
  message: string;
  status: string;
  source?: string;
  statusCode?: number;
  details?: Record<string, any>;
}