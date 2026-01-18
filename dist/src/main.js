"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));
    app.enableCors({
        origin: [
            'http://localhost:3000',
            'http://localhost:5173',
            'capacitor://localhost',
            'http://localhost',
        ],
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
        credentials: true,
    });
    app.setGlobalPrefix('api/v1');
    const port = process.env.PORT || 3000;
    await app.listen(port);
    console.log(`
  ╔═══════════════════════════════════════════════════════════╗
  ║                                                           ║
  ║   Forever Foundation Charitable Trust - API Server        ║
  ║                                                           ║
  ║   Server running on: http://localhost:${port}               ║
  ║   API Prefix: /api/v1                                     ║
  ║                                                           ║
  ║   Endpoints:                                              ║
  ║   - GET  /api/v1/auth/health     (Health check)           ║
  ║   - GET  /api/v1/campaigns       (List campaigns)         ║
  ║   - GET  /api/v1/campaigns/:id   (Campaign details)       ║
  ║   - POST /api/v1/donations       (Initiate donation)      ║
  ║   - GET  /api/v1/volunteers      (List missions)          ║
  ║                                                           ║
  ╚═══════════════════════════════════════════════════════════╝
  `);
}
bootstrap();
//# sourceMappingURL=main.js.map