class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly status: string;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.isOperational = true;

    this.status = statusCode >= 500 ? "error" : "fail";

    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
