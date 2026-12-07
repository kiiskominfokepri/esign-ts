import { EsignError } from './EsignError.js';

export type ApiErrorOptions = ErrorOptions & { timeout?: boolean };

export class ApiError extends EsignError {
  readonly httpStatus: number;
  readonly responseBody: unknown;
  readonly isTimeout: boolean;

  constructor(
    message: string,
    httpStatus = 0,
    responseBody: unknown = null,
    options?: ApiErrorOptions,
  ) {
    super(message, options);
    this.name = 'ApiError';
    this.httpStatus = httpStatus;
    this.responseBody = responseBody;
    this.isTimeout = options?.timeout ?? false;
  }

  getHttpStatus(): number {
    return this.httpStatus;
  }

  getResponseBody(): unknown {
    return this.responseBody;
  }

  getIsTimeout(): boolean {
    return this.isTimeout;
  }
}
