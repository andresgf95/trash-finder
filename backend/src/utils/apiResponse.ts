import type { Response } from 'express';
import { HTTP_STATUS, ERROR_CODES } from './constants';

export interface PaginationMeta {
  nextCursor?: string;
  hasMore: boolean;
  total?: number;
}

export interface ResponseMeta {
  pagination?: PaginationMeta;
  timestamp?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    pagination?: PaginationMeta;
    timestamp: string;
  };
}

const galicianMessages = {
  // Success messages
  OBJECT_CREATED: 'Obxeto creado correctamente',
  OBJECT_UPDATED: 'Obxeto actualizado correctamente',
  OBJECT_DELETED: 'Obxeto eliminado correctamente',
  OBJECT_FOUND: 'Obxeto atopado',
  OBJECTS_LISTED: 'Lista de obxectos obtenida',
  USER_REGISTERED: 'Usuario rexistrado correctamente',
  USER_LOGGED_IN: 'Inicio de sesión correcto',
  USER_LOGGED_OUT: 'Peche de sesión correcto',
  TOKEN_REFRESHED: 'Token renovado correctamente',
  PROFILE_UPDATED: 'Perfil actualizado correctamente',
  FILE_UPLOADED: 'Ficheiro subido correctamente',
  FILE_DELETED: 'Ficheiro eliminado correctamente',
  SAVED_ADDED: 'Obxeto gardado na túa lista',
  SAVED_REMOVED: 'Obxeto eliminado da túa lista',
  SAVED_LISTED: 'Lista de gardados obtenida',
  REPORT_CREATED: 'Reporte enviado correctamente',
  REPORTS_LISTED: 'Lista de reportes obtenida',

  // Error messages
  VALIDATION_FAILED: 'Datos de entrada inválidos',
  UNAUTHORIZED: 'Non autorizado. Inicia sesión para continuar.',
  FORBIDDEN: 'Non tes permiso para realizar esta acción',
  NOT_FOUND: 'Recurso non atopado',
  CONFLICT: 'O recurso xa existe',
  RATE_LIMIT_EXCEEDED: 'Demasiadas peticiones. Inténtao de novo máis tarde.',
  INTERNAL_ERROR: 'Erro interno do servidor',
  FILE_UPLOAD_ERROR: 'Erro ao subir o ficheiro',
  FILE_TOO_LARGE: 'O ficheiro é demasiado grande (máx. 10MB)',
  INVALID_FILE_TYPE: 'Tipo de ficheiro non permitido. Só imaxes (JPG, PNG, WebP, GIF)',
  TOKEN_EXPIRED: 'Token expirado. Inicia sesión de novo.',
  TOKEN_INVALID: 'Token inválido',
  REFRESH_TOKEN_REVOKED: 'Sesión revocada. Inicia sesión de novo.',
  USER_ALREADY_EXISTS: 'O nome de usuario ou email xa están en uso',
  INVALID_CREDENTIALS: 'Credenciais incorrectas',
  PASSWORD_TOO_WEAK:
    'A contrasinal é moi feba. Debe ter 8+ caracteres, maiúscula, minúscula, número e símbolo.',
  OBJECT_NOT_OWNER: 'Non podes modificar un obxeto que non teu',
  ALREADY_SAVED: 'Este obxeto xa está na túa lista de gardados',
  NOT_SAVED: 'Este obxeto non está na túa lista de gardados',
} as const;

export type GalicianMessageKey = keyof typeof galicianMessages;

export function createResponse<T>(
  res: Response,
  statusCode: number,
  options: {
    success: boolean;
    data?: T;
    messageKey?: GalicianMessageKey;
    customMessage?: string;
    errorCode?: string;
    errorDetails?: unknown;
    meta?: ResponseMeta;
  }
): Response {
  // For 204 No Content, don't send a response body
  if (statusCode === HTTP_STATUS.NO_CONTENT) {
    return res.status(statusCode).send();
  }

  const { success, data, messageKey, customMessage, errorCode, errorDetails, meta } = options;

  const response: ApiResponse<T> = {
    success,
    data,
    message: customMessage || (messageKey ? galicianMessages[messageKey] : undefined),
    error: errorCode
      ? {
          code: errorCode,
          message: messageKey ? galicianMessages[messageKey] : customMessage || 'Erro descoñecido',
          details: errorDetails,
        }
      : undefined,
    meta: {
      ...meta,
      timestamp: meta?.timestamp ?? new Date().toISOString(),
    },
  };

  return res.status(statusCode).json(response);
}

export const successResponse = {
  ok: <T>(res: Response, data?: T, messageKey?: GalicianMessageKey, meta?: ResponseMeta) =>
    createResponse(res, HTTP_STATUS.OK, { success: true, data, messageKey, meta }),

  created: <T>(res: Response, data?: T, messageKey?: GalicianMessageKey, meta?: ResponseMeta) =>
    createResponse(res, HTTP_STATUS.CREATED, { success: true, data, messageKey, meta }),

  noContent: (res: Response, messageKey?: GalicianMessageKey) =>
    createResponse(res, HTTP_STATUS.NO_CONTENT, { success: true, messageKey }),
};

export const errorResponse = {
  badRequest: (
    res: Response,
    messageKey?: GalicianMessageKey,
    customMessage?: string,
    details?: unknown
  ) =>
    createResponse(res, HTTP_STATUS.BAD_REQUEST, {
      success: false,
      messageKey,
      customMessage,
      errorCode: ERROR_CODES.VALIDATION_ERROR,
      errorDetails: details,
    }),

  unauthorized: (res: Response, messageKey?: GalicianMessageKey, customMessage?: string) =>
    createResponse(res, HTTP_STATUS.UNAUTHORIZED, {
      success: false,
      messageKey,
      customMessage,
      errorCode: ERROR_CODES.AUTHENTICATION_ERROR,
    }),

  forbidden: (res: Response, messageKey?: GalicianMessageKey, customMessage?: string) =>
    createResponse(res, HTTP_STATUS.FORBIDDEN, {
      success: false,
      messageKey,
      customMessage,
      errorCode: ERROR_CODES.AUTHORIZATION_ERROR,
    }),

  notFound: (res: Response, messageKey?: GalicianMessageKey, customMessage?: string) =>
    createResponse(res, HTTP_STATUS.NOT_FOUND, {
      success: false,
      messageKey,
      customMessage,
      errorCode: ERROR_CODES.NOT_FOUND,
    }),

  conflict: (res: Response, messageKey?: GalicianMessageKey, customMessage?: string) =>
    createResponse(res, HTTP_STATUS.CONFLICT, {
      success: false,
      messageKey,
      customMessage,
      errorCode: ERROR_CODES.CONFLICT,
    }),

  rateLimited: (res: Response, messageKey?: GalicianMessageKey) =>
    createResponse(res, HTTP_STATUS.TOO_MANY_REQUESTS, {
      success: false,
      messageKey,
      errorCode: ERROR_CODES.RATE_LIMIT_EXCEEDED,
    }),

  internal: (
    res: Response,
    messageKey?: GalicianMessageKey,
    customMessage?: string,
    details?: unknown
  ) =>
    createResponse(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, {
      success: false,
      messageKey,
      customMessage,
      errorCode: ERROR_CODES.INTERNAL_ERROR,
      errorDetails: details,
    }),

  fileTooLarge: (res: Response) =>
    createResponse(res, HTTP_STATUS.BAD_REQUEST, {
      success: false,
      messageKey: 'FILE_TOO_LARGE',
      errorCode: ERROR_CODES.FILE_TOO_LARGE,
    }),

  invalidFileType: (res: Response) =>
    createResponse(res, HTTP_STATUS.BAD_REQUEST, {
      success: false,
      messageKey: 'INVALID_FILE_TYPE',
      errorCode: ERROR_CODES.INVALID_FILE_TYPE,
    }),

  tokenExpired: (res: Response) =>
    createResponse(res, HTTP_STATUS.UNAUTHORIZED, {
      success: false,
      messageKey: 'TOKEN_EXPIRED',
      errorCode: ERROR_CODES.TOKEN_EXPIRED,
    }),

  tokenInvalid: (res: Response) =>
    createResponse(res, HTTP_STATUS.UNAUTHORIZED, {
      success: false,
      messageKey: 'TOKEN_INVALID',
      errorCode: ERROR_CODES.TOKEN_INVALID,
    }),

  refreshTokenRevoked: (res: Response) =>
    createResponse(res, HTTP_STATUS.UNAUTHORIZED, {
      success: false,
      messageKey: 'REFRESH_TOKEN_REVOKED',
      errorCode: ERROR_CODES.REFRESH_TOKEN_REVOKED,
    }),
};
