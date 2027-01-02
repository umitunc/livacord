import type { Response } from 'express';

export interface ApiSuccessResponse<T> {
  readonly success: true;
  readonly data: T;
  readonly message: string;
}

export interface ApiErrorResponse {
  readonly success: false;
  readonly data: null;
  readonly code: string;
  readonly message: string;
  readonly errors?: readonly string[];
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export function sendSuccess<T>(
  res: Response,
  statusCode: number,
  data: T,
  message: string,
): Response {
  const payload: ApiSuccessResponse<T> = { success: true, data, message };
  return res.status(statusCode).json(payload);
}

export function sendError(
  res: Response,
  statusCode: number,
  code: string,
  message: string,
  errors?: readonly string[],
): Response {
  const payload: ApiErrorResponse = {
    success: false,
    data: null,
    code,
    message,
    ...(errors && errors.length > 0 ? { errors } : {}),
  };
  return res.status(statusCode).json(payload);
}
