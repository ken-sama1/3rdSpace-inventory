import { API_ERROR_CODE_TO_STATUS, type API_ERROR_CODE } from "@repo/shared";

export interface AppErrorOptions<T = unknown> {
  message: string;
  // statusCode?: number;
  errors?: T[];
  code: API_ERROR_CODE;
}

export class AppError<T = unknown> extends Error {
  statusCode: number;
  errors: T[];
  code: API_ERROR_CODE;

  constructor({
    message,
    // statusCode = 500,
    code,
    errors = [],
  }: AppErrorOptions<T>) {
    super(message);
    this.statusCode = API_ERROR_CODE_TO_STATUS[code];
    this.errors = errors || [];
    this.code = code;

    Error.captureStackTrace(this, this.constructor);
  }
}
