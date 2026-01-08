import { ZodError, ZodIssue } from 'zod';

export interface TErrorSource {
  path?: string | number;
  message: string;
  type?: string;
  details?: string;
}

interface TGenericErrorResponse {
  statusCode: number;
  message: string;
  errorSources: TErrorSource[];
}

const handleZodError = (err: ZodError): TGenericErrorResponse => {
  const errorSources: TErrorSource[] = err.issues.map((issue: ZodIssue) => ({
    path: String(issue.path[issue.path.length - 1] ?? 'unknown'),
    message: issue.message,
  }));

  return {
    statusCode: 400,
    message: 'Validation Error',
    errorSources,
  };
};

export default handleZodError;