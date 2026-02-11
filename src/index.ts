import 'reflect-metadata';
import 'dotenv/config';
import Fastify from 'fastify';
import { AppDataSource } from './config/database';
import { jwtPlugin } from './plugins/jwt';
import { multipartPlugin } from './plugins/multipart';
import { staticPlugin } from './plugins/static';
import { authRoutes } from './routes/auth.routes';
import { userRoutes } from './routes/user.routes';

const fastify = Fastify({
  logger: true,
});

async function bootstrap() {
  try {
    // Initialize database
    await AppDataSource.initialize();
    fastify.log.info('Database connected');

    // Register plugins
    await fastify.register(jwtPlugin);
    await fastify.register(multipartPlugin);
    await fastify.register(staticPlugin);

    // Register routes
    await fastify.register(authRoutes);
    await fastify.register(userRoutes);

    // Health check
    fastify.get('/health', async () => {
      return { status: 'ok', timestamp: new Date().toISOString() };
    });

    // Start server
    const port = parseInt(process.env.PORT || '3000');
    await fastify.listen({ port, host: '0.0.0.0' });

    fastify.log.info(`Server running on http://localhost:${port}`);
  } catch (error) {
    fastify.log.error(error);
    process.exit(1);
  }
}

bootstrap();
