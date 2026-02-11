import { FastifyReply } from 'fastify';

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  errors?: unknown[];
}

export const response = {
  success<T>(reply: FastifyReply, data: T, message?: string, statusCode = 200) {
    return reply.status(statusCode).send({
      success: true,
      message,
      data,
    } as ApiResponse<T>);
  },

  created<T>(reply: FastifyReply, data: T, message = 'Created successfully') {
    return this.success(reply, data, message, 201);
  },

  error(reply: FastifyReply, error: string, statusCode = 400) {
    return reply.status(statusCode).send({
      success: false,
      error,
    } as ApiResponse<null>);
  },

  validationError(reply: FastifyReply, errors: unknown[]) {
    return reply.status(400).send({
      success: false,
      error: 'Validation error',
      errors,
    } as ApiResponse<null>);
  },

  notFound(reply: FastifyReply, message = 'Resource not found') {
    return this.error(reply, message, 404);
  },

  unauthorized(reply: FastifyReply, message = 'Unauthorized') {
    return this.error(reply, message, 401);
  },

  forbidden(reply: FastifyReply, message = 'Forbidden') {
    return this.error(reply, message, 403);
  },

  serverError(reply: FastifyReply, message = 'Internal server error') {
    return this.error(reply, message, 500);
  },
};
