import { FastifyInstance } from 'fastify';
import { userService } from '../services/user.service';
import { updateUserSchema } from '../schemas/user.schema';
import { response } from '../utils/response';
import { ZodError } from 'zod';

export async function userRoutes(fastify: FastifyInstance) {
  // Get current user profile
  fastify.get(
    '/users/me',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      try {
        const user = await userService.findById(request.user.id);

        if (!user) {
          return response.notFound(reply, 'User not found');
        }

        return response.success(reply, { user });
      } catch (error) {
        if (error instanceof Error) {
          return response.serverError(reply, error.message);
        }
        return response.serverError(reply);
      }
    }
  );

  // Update current user profile
  fastify.put(
    '/users/me',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      try {
        const data = updateUserSchema.parse(request.body);
        const user = await userService.update(request.user.id, data);

        return response.success(reply, { user }, 'Profile updated successfully');
      } catch (error) {
        if (error instanceof ZodError) {
          return response.validationError(reply, error.errors);
        }

        if (error instanceof Error) {
          if (error.message === 'User not found') {
            return response.notFound(reply, error.message);
          }
          if (error.message === 'Email already in use') {
            return response.error(reply, error.message, 409);
          }
          return response.serverError(reply, error.message);
        }

        return response.serverError(reply);
      }
    }
  );

  // Upload photo
  fastify.post(
    '/users/me/photo',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      try {
        const data = await request.file();

        if (!data) {
          return response.error(reply, 'No file uploaded');
        }

        // Validate file type
        const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!allowedMimeTypes.includes(data.mimetype)) {
          return response.error(reply, 'Invalid file type. Allowed: jpeg, png, gif, webp');
        }

        const user = await userService.uploadPhoto(request.user.id, {
          filename: data.filename,
          file: data.file,
        });

        return response.success(reply, { user }, 'Photo uploaded successfully');
      } catch (error) {
        if (error instanceof Error) {
          if (error.message === 'User not found') {
            return response.notFound(reply, error.message);
          }
          return response.serverError(reply, error.message);
        }

        return response.serverError(reply);
      }
    }
  );
}
