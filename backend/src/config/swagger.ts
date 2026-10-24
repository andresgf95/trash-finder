import swaggerJSDoc from 'swagger-jsdoc';
import { getEnv } from '@config/env';

const env = getEnv();

const swaggerDefinition = {
  openapi: '3.0.3',
  info: {
    title: 'Trash Finder API',
    version: '1.0.0',
    description:
      'API para a aplicación comunitaria Trash Finder de localización e compartición de obxectos abandonados',
    contact: {
      name: 'Equipo Trash Finder',
      email: 'dev@trash-finder.app',
    },
    license: {
      name: 'ISC',
      url: 'https://opensource.org/licenses/ISC',
    },
  },
  servers: [
    {
      url: `http://localhost:${env.PORT}${env.API_PREFIX}`,
      description: 'Servidor de desenvolvemento',
    },
    {
      url: `https://api.trash-finder.app${env.API_PREFIX}`,
      description: 'Servidor de produción',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Access Token JWT (expira en 15 min)',
      },
      refreshAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Refresh Token JWT (expira en 7 días)',
      },
    },
    schemas: {
      // Auth schemas
      RegisterRequest: {
        type: 'object',
        required: ['userName', 'email', 'password'],
        properties: {
          userName: {
            type: 'string',
            minLength: 3,
            maxLength: 30,
            pattern: '^[a-zA-Z0-9_]+$',
            description: 'Nome de usuario (só letras, números e guións baixos)',
          },
          email: {
            type: 'string',
            format: 'email',
            maxLength: 100,
            description: 'Enderezo de correo electrónico',
          },
          password: {
            type: 'string',
            minLength: 8,
            maxLength: 128,
            description: 'Contrasinal (mín. 8 chars, maiúscula, minúscula, número, símbolo)',
          },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 1 },
        },
      },
      RefreshRequest: {
        type: 'object',
        required: ['refreshToken'],
        properties: {
          refreshToken: { type: 'string' },
        },
      },
      LogoutRequest: {
        type: 'object',
        properties: {
          refreshToken: { type: 'string' },
        },
      },
      TokensResponse: {
        type: 'object',
        properties: {
          accessToken: { type: 'string', description: 'Access Token JWT (15 min)' },
          refreshToken: { type: 'string', description: 'Refresh Token JWT (7 días)' },
        },
      },
      UserResponse: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          userName: { type: 'string' },
          email: { type: 'string' },
          karma: { type: 'integer' },
          createdAt: { type: 'string', format: 'date-time' },
          profile: {
            type: 'object',
            properties: {
              theme: { type: 'string', enum: ['light', 'dark'] },
              customization: { type: 'object' },
              profileImage: {
                type: 'object',
                nullable: true,
                properties: {
                  id: { type: 'integer' },
                  filename: { type: 'string' },
                  path: { type: 'string' },
                  mimeType: { type: 'string' },
                  originalName: { type: 'string' },
                },
              },
            },
          },
        },
      },
      AuthResponse: {
        type: 'object',
        properties: {
          user: { $ref: '#/components/schemas/UserResponse' },
          tokens: { $ref: '#/components/schemas/TokensResponse' },
        },
      },

      // Object schemas
      LocationRequest: {
        type: 'object',
        required: ['description', 'latitude', 'longitude'],
        properties: {
          description: { type: 'string', minLength: 1, maxLength: 500 },
          latitude: { type: 'number', minimum: -90, maximum: 90 },
          longitude: { type: 'number', minimum: -180, maximum: 180 },
        },
      },
      CreateObjectRequest: {
        type: 'object',
        required: ['title', 'description', 'location'],
        properties: {
          title: { type: 'string', minLength: 1, maxLength: 100 },
          description: { type: 'string', minLength: 1, maxLength: 2000 },
          location: { $ref: '#/components/schemas/LocationRequest' },
        },
      },
      UpdateObjectRequest: {
        type: 'object',
        properties: {
          title: { type: 'string', minLength: 1, maxLength: 100 },
          description: { type: 'string', minLength: 1, maxLength: 2000 },
          location: { $ref: '#/components/schemas/LocationRequest' },
        },
      },
      FileResponse: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          filename: { type: 'string' },
          path: { type: 'string' },
          mimeType: { type: 'string' },
          originalName: { type: 'string' },
        },
      },
      AuthorResponse: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          userName: { type: 'string' },
          profileImage: {
            type: 'object',
            nullable: true,
            properties: {
              id: { type: 'integer' },
              filename: { type: 'string' },
              path: { type: 'string' },
              mimeType: { type: 'string' },
              originalName: { type: 'string' },
            },
          },
        },
      },
      LocationResponse: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          description: { type: 'string' },
          latitude: { type: 'number' },
          longitude: { type: 'number' },
        },
      },
      ObjectFeedItem: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          title: { type: 'string' },
          description: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
          author: { $ref: '#/components/schemas/AuthorResponse' },
          location: { $ref: '#/components/schemas/LocationResponse' },
          files: { type: 'array', items: { $ref: '#/components/schemas/FileResponse' } },
          isSaved: { type: 'boolean' },
        },
      },
      PaginatedObjectsResponse: {
        type: 'object',
        properties: {
          objects: { type: 'array', items: { $ref: '#/components/schemas/ObjectFeedItem' } },
          nextCursor: { type: 'string', nullable: true },
          hasMore: { type: 'boolean' },
        },
      },

      // Profile schemas
      UpdateProfileRequest: {
        type: 'object',
        properties: {
          theme: { type: 'string', enum: ['light', 'dark'] },
          customization: { type: 'object' },
          profileImageId: { type: 'integer', nullable: true },
        },
      },
      UpdateUserRequest: {
        type: 'object',
        properties: {
          userName: { type: 'string', minLength: 3, maxLength: 30, pattern: '^[a-zA-Z0-9_]+$' },
          email: { type: 'string', format: 'email', maxLength: 100 },
          currentPassword: { type: 'string' },
          newPassword: { type: 'string', minLength: 8, maxLength: 128 },
        },
      },

      // SavedList schemas
      SavedObjectResponse: {
        allOf: [
          { $ref: '#/components/schemas/ObjectFeedItem' },
          {
            type: 'object',
            properties: {
              savedAt: { type: 'string', format: 'date-time' },
            },
          },
        ],
      },

      // Report schemas
      ReportRequest: {
        type: 'object',
        required: ['reason'],
        properties: {
          reason: { type: 'string', minLength: 1, maxLength: 500 },
          details: { type: 'string', maxLength: 1000 },
        },
      },
      ReportResponse: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          objectId: { type: 'integer' },
          reporterId: { type: 'integer' },
          reason: { type: 'string' },
          details: { type: 'string', nullable: true },
          status: { type: 'string', enum: ['pending', 'reviewed', 'resolved', 'dismissed'] },
          reviewedBy: { type: 'integer', nullable: true },
          reviewedAt: { type: 'string', format: 'date-time', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          object: {
            type: 'object',
            properties: {
              id: { type: 'integer' },
              title: { type: 'string' },
              author: { $ref: '#/components/schemas/AuthorResponse' },
            },
          },
          reporter: { $ref: '#/components/schemas/AuthorResponse' },
        },
      },

      // Standard responses
      SuccessResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: { type: 'object' },
          message: { type: 'string' },
          meta: {
            type: 'object',
            properties: {
              timestamp: { type: 'string', format: 'date-time' },
              pagination: {
                type: 'object',
                properties: {
                  nextCursor: { type: 'string', nullable: true },
                  hasMore: { type: 'boolean' },
                },
              },
            },
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: {
            type: 'object',
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
              details: { type: 'object' },
            },
          },
          meta: {
            type: 'object',
            properties: {
              timestamp: { type: 'string', format: 'date-time' },
            },
          },
        },
      },
      ValidationErrorDetail: {
        type: 'object',
        properties: {
          field: { type: 'string' },
          message: { type: 'string' },
          code: { type: 'string' },
        },
      },
    },
    parameters: {
      CursorParam: {
        name: 'cursor',
        in: 'query',
        description: 'Cursor para paginación (base64 encoded)',
        schema: { type: 'string' },
      },
      LimitParam: {
        name: 'limit',
        in: 'query',
        description: 'Número de resultados por páxina (máx. 100)',
        schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
      },
      ObjectIdParam: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'ID do obxecto',
        schema: { type: 'integer' },
      },
      SearchQueryParam: {
        name: 'q',
        in: 'query',
        description: 'Texto para buscar no título e descrición',
        schema: { type: 'string', maxLength: 200 },
      },
      LatitudeParam: {
        name: 'latitude',
        in: 'query',
        description: 'Latitud para filtro xeográfico',
        schema: { type: 'number', minimum: -90, maximum: 90 },
      },
      LongitudeParam: {
        name: 'longitude',
        in: 'query',
        description: 'Lonxitude para filtro xeográfico',
        schema: { type: 'number', minimum: -180, maximum: 180 },
      },
      RadiusParam: {
        name: 'radius',
        in: 'query',
        description: 'Radio de busca en metros (100-100000, default 5000)',
        schema: { type: 'integer', minimum: 100, maximum: 100000, default: 5000 },
      },
      TagsParam: {
        name: 'tags',
        in: 'query',
        description: 'Etiquetas separadas por comas',
        schema: { type: 'string', maxLength: 500 },
      },
    },
  },
  security: [{ bearerAuth: [] }],
  tags: [
    {
      name: 'Autenticación',
      description: 'Rexistro, login, renovación de tokens e peche de sesión',
    },
    {
      name: 'Obxectos',
      description: 'Feed, busca, creación, actualización e eliminación de obxectos',
    },
    { name: 'Ficheiros', description: 'Servir e eliminar ficheiros subidos' },
    { name: 'Usuarios', description: 'Perfil de usuario e configuración' },
    { name: 'Gardados', description: 'Lista de obxectos gardados por usuario' },
    { name: 'Reportes', description: 'Reportes de obxectos e moderación' },
  ],
};

const options = {
  definition: swaggerDefinition,
  apis: ['./src/routes/*.ts', './src/controllers/*.ts', './src/validations/*.ts'],
};

export const swaggerSpec = swaggerJSDoc(options);
