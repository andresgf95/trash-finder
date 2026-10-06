import { jest } from '@jest/globals';
import { successResponse, errorResponse, createResponse } from '@utils/apiResponse';
import { Response } from 'express';

describe('API Response Utils', () => {
  let mockRes: Partial<Response>;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;

  beforeEach(() => {
    mockJson = jest.fn().mockReturnThis();
    mockStatus = jest.fn().mockReturnThis();
    mockSend = jest.fn().mockReturnThis();
    mockRes = {
      json: mockJson,
      status: mockStatus,
      setHeader: jest.fn(),
      send: mockSend
    };
  });

  describe('createResponse', () => {
    it('should create response with correct status and body', () => {
      createResponse(mockRes as Response, 200, { success: true, data: 'test' });

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: 'test'
      }));
    });

    it('should create response with custom message', () => {
      createResponse(mockRes as Response, 201, { success: true, customMessage: 'Created' });

      expect(mockStatus).toHaveBeenCalledWith(201);
      expect(mockJson).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        message: 'Created'
      }));
    });

    it('should include errorCode and errorDetails when provided', () => {
      createResponse(mockRes as Response, 400, {
        success: false,
        errorCode: 'VALIDATION_ERROR',
        errorDetails: { field: 'email' }
      });

      expect(mockJson).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'VALIDATION_ERROR',
          details: { field: 'email' }
        })
      }));
    });
  });

  describe('successResponse', () => {
    it('should create ok response', () => {
      successResponse.ok(mockRes as Response, { id: 1 }, 'OBJECT_FOUND');

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        message: 'Obxeto atopado',
        data: { id: 1 }
      }));
    });

    it('should create created response', () => {
      successResponse.created(mockRes as Response, { id: 1 }, 'OBJECT_CREATED');

      expect(mockStatus).toHaveBeenCalledWith(201);
      expect(mockJson).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        message: 'Obxeto creado correctamente',
        data: { id: 1 }
      }));
    });

    it('should create noContent response', () => {
      successResponse.noContent(mockRes as Response, 'OBJECT_DELETED');

      expect(mockStatus).toHaveBeenCalledWith(204);
      expect(mockJson).not.toHaveBeenCalled();
    });
  });

  describe('errorResponse', () => {
    it('should create badRequest response', () => {
      errorResponse.badRequest(mockRes as Response, 'VALIDATION_FAILED', 'Invalid input', [{ field: 'email' }]);

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'VALIDATION_ERROR',
          message: 'Datos de entrada inválidos',
          details: [{ field: 'email' }]
        })
      }));
    });

    it('should create unauthorized response', () => {
      errorResponse.unauthorized(mockRes as Response, 'UNAUTHORIZED', 'Not authorized');

      expect(mockStatus).toHaveBeenCalledWith(401);
      expect(mockJson).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'AUTHENTICATION_ERROR',
          message: 'Non autorizado. Inicia sesión para continuar.'
        })
      }));
    });

    it('should create forbidden response', () => {
      errorResponse.forbidden(mockRes as Response, 'FORBIDDEN', 'Access denied');

      expect(mockStatus).toHaveBeenCalledWith(403);
      expect(mockJson).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'AUTHORIZATION_ERROR',
          message: 'Non tes permiso para realizar esta acción'
        })
      }));
    });

    it('should create notFound response', () => {
      errorResponse.notFound(mockRes as Response, 'NOT_FOUND', 'Resource not found');

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'NOT_FOUND',
          message: 'Recurso non atopado'
        })
      }));
    });

    it('should create conflict response', () => {
      errorResponse.conflict(mockRes as Response, 'CONFLICT', 'Resource exists');

      expect(mockStatus).toHaveBeenCalledWith(409);
      expect(mockJson).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'CONFLICT',
          message: 'O recurso xa existe'
        })
      }));
    });

    it('should create rateLimited response', () => {
      errorResponse.rateLimited(mockRes as Response, 'RATE_LIMIT_EXCEEDED');

      expect(mockStatus).toHaveBeenCalledWith(429);
      expect(mockJson).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Demasiadas peticiones. Inténtao de novo máis tarde.'
        })
      }));
    });

    it('should create internal response', () => {
      errorResponse.internal(mockRes as Response, 'INTERNAL_ERROR', 'Server error', 'Debug info');

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'INTERNAL_ERROR',
          message: 'Erro interno do servidor',
          details: 'Debug info'
        })
      }));
    });

    it('should create tokenExpired response', () => {
      errorResponse.tokenExpired(mockRes as Response);

      expect(mockStatus).toHaveBeenCalledWith(401);
      expect(mockJson).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'TOKEN_EXPIRED',
          message: 'Token expirado. Inicia sesión de novo.'
        })
      }));
    });

    it('should create tokenInvalid response', () => {
      errorResponse.tokenInvalid(mockRes as Response);

      expect(mockStatus).toHaveBeenCalledWith(401);
      expect(mockJson).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'TOKEN_INVALID',
          message: 'Token inválido'
        })
      }));
    });
  });
});