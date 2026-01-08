import { Response } from "express";

interface MetaData {
  page: number;
  limit: number;
  total: number;
}

interface JsonResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  meta?: MetaData;
  data?: T | null;
}

const sendResponse = <T>(res: Response, jsonData: JsonResponse<T>): void => {
  const { statusCode, success, message, meta, data } = jsonData;

  const response: Record<string, unknown> = {
    success,
    message,
  };

  if (meta) {
    response.meta = meta;
  }

  if (data !== undefined) {
    response.data = data;
  }

  res.status(statusCode).json(response);
};

export default sendResponse;
