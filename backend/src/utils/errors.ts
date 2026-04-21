export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const BadRequest = (msg: string, details?: unknown) =>
  new AppError(400, 'BAD_REQUEST', msg, details);
export const Unauthorized = (msg = 'Chưa xác thực') =>
  new AppError(401, 'UNAUTHORIZED', msg);
export const Forbidden = (msg = 'Không có quyền') =>
  new AppError(403, 'FORBIDDEN', msg);
export const NotFound = (resource: string) =>
  new AppError(404, 'NOT_FOUND', `${resource} không tồn tại`);
export const Conflict = (msg: string) => new AppError(409, 'CONFLICT', msg);
export const TooManyRequests = (msg = 'Quá nhiều yêu cầu') =>
  new AppError(429, 'RATE_LIMITED', msg);
export const ServiceUnavailable = (msg = 'Dịch vụ tạm thời không khả dụng') =>
  new AppError(503, 'SERVICE_UNAVAILABLE', msg);
