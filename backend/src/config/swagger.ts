import swaggerJSDoc from 'swagger-jsdoc';
import { env } from './env.js';

export const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'HanHoc API',
      version: '1.0.0',
      description: 'Backend API cho ứng dụng học tiếng Trung HanHoc (漢學)',
    },
    servers: [{ url: `${env.API_BASE_URL}/v1`, description: env.NODE_ENV }],
    components: {
      securitySchemes: {
        BearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
    security: [{ BearerAuth: [] }],
    tags: [
      { name: 'Auth', description: 'Đăng ký / đăng nhập / refresh token' },
      { name: 'Vocabulary', description: 'Từ điển HSK 1-6' },
      { name: 'SRS', description: 'Spaced repetition (SM-2)' },
      { name: 'Conversation', description: 'Hội thoại AI (Module 1)' },
      { name: 'Grammar', description: 'Sửa lỗi ngữ pháp (Module 2)' },
      { name: 'Pronunciation', description: 'Phân tích phát âm (Module 3)' },
      { name: 'Suggestion', description: 'Gợi ý học tập cá nhân hóa (Module 4)' },
      { name: 'User', description: 'Profile / progress / achievements' },
      { name: 'Leaderboard', description: 'Bảng xếp hạng tuần' },
    ],
  },
  apis: ['./src/routes/*.ts', './dist/routes/*.js'],
});
