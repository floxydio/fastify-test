import { FastifyInstance } from 'fastify';
import { authService } from '../services/auth.service';
import { registerSchema, loginSchema } from '../schemas/user.schema';
import { response } from '../utils/response';
import { ZodError } from 'zod';

export async function authRoutes(fastify: FastifyInstance) {
  fastify.post('/auth/register', async (request, reply) => {
    try {
      const data = registerSchema.parse(request.body);
      const user = await authService.register(data);

      return response.created(reply, { user }, 'User registered successfully');
    } catch (error) {
      if (error instanceof ZodError) {
        return response.validationError(reply, error.errors);
      }

      if (error instanceof Error) {
        if (error.message === 'Email already registered') {
          return response.error(reply, error.message, 409);
        }
        return response.serverError(reply, error.message);
      }

      return response.serverError(reply);
    }
  });

  fastify.post('/auth/login', async (request, reply) => {
    try {
      const data = loginSchema.parse(request.body);
      const user = await authService.login(data);

      const token = fastify.jwt.sign(
        { id: user.id, email: user.email },
        { expiresIn: '7d' }
      );

      return response.success(reply, {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          photo: user.photo,
        },
      }, 'Login successful');
    } catch (error) {
      if (error instanceof ZodError) {
        return response.validationError(reply, error.errors);
      }

      if (error instanceof Error) {
        if (error.message === 'Invalid credentials') {
          return response.unauthorized(reply, error.message);
        }
        return response.serverError(reply, error.message);
      }

      return response.serverError(reply);
    }
  });
}
