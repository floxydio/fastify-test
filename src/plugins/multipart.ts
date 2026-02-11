import { FastifyInstance } from 'fastify';
import fastifyMultipart from '@fastify/multipart';

export async function multipartPlugin(fastify: FastifyInstance) {
  await fastify.register(fastifyMultipart, {
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB max file size
    },
  });
}
