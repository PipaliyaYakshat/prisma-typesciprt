import { Prisma } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import { ZodError } from 'zod';
import handleZodError, { TErrorSource } from '../../errors/handleZodError';
import parsePrismaValidationError from '../../errors/parsePrismaValidationError';
import ApiError from '../../errors/ApiErrors';

const config = {
  NODE_ENV: process.env.NODE_ENV || 'development',
};

interface IErrorResponse {
  success: boolean;
  message: string;
  errorSources: TErrorSource[];
  stack?: string | null;
}

const globalErrorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('🔥 GlobalErrorHandler:', err);

  let statusCode = httpStatus.INTERNAL_SERVER_ERROR;
  let message = 'Something went wrong!';
  let errorSources: TErrorSource[] = [];

  if (err instanceof ZodError) {
    const simplified = handleZodError(err);
    statusCode = simplified.statusCode;
    message = simplified.message;
    errorSources = simplified.errorSources;
  }

  else if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errorSources.push({ type: 'ApiError', message: err.message });
  }

  else if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = httpStatus.BAD_REQUEST;
    message = parsePrismaValidationError(err.message);
    errorSources.push({ type: 'PrismaClientValidationError', message });
  }

  else if (err instanceof Prisma.PrismaClientInitializationError) {
    statusCode = httpStatus.INTERNAL_SERVER_ERROR;
    message =
      'Failed to initialize Prisma Client. Check your database connection or configuration.';
    errorSources.push({ type: 'PrismaClientInitializationError', message });
  }

  else if (err instanceof Prisma.PrismaClientRustPanicError) {
    statusCode = httpStatus.INTERNAL_SERVER_ERROR;
    message =
      'A critical error occurred in the Prisma engine. Please try again later.';
    errorSources.push({ type: 'PrismaClientRustPanicError', message });
  }

  else if (err instanceof Prisma.PrismaClientUnknownRequestError) {
    statusCode = httpStatus.INTERNAL_SERVER_ERROR;
    message = 'An unknown error occurred while processing the Prisma request.';
    errorSources.push({ type: 'PrismaClientUnknownRequestError', message });
  }

  else if (err instanceof SyntaxError) {
    statusCode = httpStatus.BAD_REQUEST;
    message = 'Syntax error in the request.';
    errorSources.push({ type: 'SyntaxError', message });
  } else if (err instanceof TypeError) {
    statusCode = httpStatus.BAD_REQUEST;
    message = 'Type error occurred.';
    errorSources.push({ type: 'TypeError', message });
  } else if (err instanceof ReferenceError) {
    statusCode = httpStatus.BAD_REQUEST;
    message = 'Reference error occurred.';
    errorSources.push({ type: 'ReferenceError', message });
  }

  else if (err instanceof Error) {
    message = err.message || message;
    errorSources.push({ type: 'UnknownError', message: err.message });
  }

  else {
    errorSources.push({ type: 'UnhandledError', message });
  }

  const response: IErrorResponse = {
    success: false,
    message,
    errorSources,
    stack: config.NODE_ENV === 'development' ? (err as Error)?.stack ?? null : null,
  };

  res.status(statusCode).json(response);
};

export default globalErrorHandler;