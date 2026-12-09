import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: 'http://localhost:5173',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Warehouse API')
    .setDescription('API для системы учёта складских остатков и заявок')
    .setVersion('1.0')
    .addServer('http://127.0.0.1:3000', 'Local Development')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  const customCss = `
    /* Общий фон */
    html, body {
      background-color: #ffffff !important;
      color: #333333 !important;
    }
    .swagger-ui {
      background-color: #ffffff !important;
      color: #333333 !important;
    }

    /* Верхняя панель */
    .swagger-ui .topbar {
      background-color: #ffffff !important;
      border-bottom: 2px solid #e0e0e0 !important;
    }

    /* Инфо-блок */
    .swagger-ui .info .title { color: #333333 !important; }
    .swagger-ui .info .description { color: #555555 !important; }

    /* Контейнер схем */
    .swagger-ui .scheme-container {
      background-color: #ffffff !important;
      box-shadow: none !important;
      border-bottom: 1px solid #e0e0e0 !important;
    }

    /* Блоки операций */
    .swagger-ui .opblock {
      background-color: #ffffff !important;
      border: 1px solid #e0e0e0 !important;
    }
    .swagger-ui .opblock .opblock-summary {
      background-color: #f8f9fa !important;
      border-bottom: 1px solid #e0e0e0 !important;
    }
    .swagger-ui .opblock-body {
      background-color: #ffffff !important;
    }

    /* Заголовки */
    .swagger-ui h1, .swagger-ui h2, .swagger-ui h3, .swagger-ui h4, .swagger-ui h5 {
      color: #333333 !important;
    }

    /* Текст */
    .swagger-ui .markdown p,
    .swagger-ui .renderedMarkdown p {
      color: #333333 !important;
    }

    /* Таблицы */
    .swagger-ui table thead tr th {
      color: #333333 !important;
      background-color: #f8f9fa !important;
      border-bottom: 2px solid #e0e0e0 !important;
    }
    .swagger-ui table tbody tr td {
      color: #333333 !important;
      border-bottom: 1px solid #e0e0e0 !important;
    }

    /* Кнопки */
    .swagger-ui .btn {
      background-color: #ffffff !important;
      color: #333333 !important;
      border: 1px solid #e0e0e0 !important;
    }
    .swagger-ui .execute {
      background-color: #49cc90 !important;
      color: #ffffff !important;
    }

    /* Поля ввода */
    .swagger-ui input[type="text"],
    .swagger-ui textarea {
      background-color: #ffffff !important;
      color: #333333 !important;
      border: 1px solid #e0e0e0 !important;
    }

    /* === БЛОКИ КОДА (JSON, модели, примеры) === */
    .swagger-ui .highlight-code {
      background-color: #f8f9fa !important;
      border: 1px solid #e0e0e0 !important;
      border-radius: 4px !important;
    }
    .swagger-ui .highlight-code code,
    .swagger-ui .highlight-code pre {
      background-color: #f8f9fa !important;
      color: #24292e !important;
      font-family: 'Consolas', 'Monaco', 'Courier New', monospace !important;
    }

    /* Подсветка синтаксиса JSON */
    .swagger-ui .highlight-code .microlight .attr { color: #0550ae !important; }
    .swagger-ui .highlight-code .microlight .string { color: #0a3069 !important; }
    .swagger-ui .highlight-code .microlight .number { color: #0550ae !important; }
    .swagger-ui .highlight-code .microlight .literal { color: #cf222e !important; }
    .swagger-ui .highlight-code .microlight .punctuation { color: #57606a !important; }

    /* Модели (Schemas) */
    .swagger-ui .model-box {
      background-color: #ffffff !important;
    }
    .swagger-ui .model {
      background-color: #ffffff !important;
      color: #24292e !important;
    }
    .swagger-ui .model-title { color: #24292e !important; }
    .swagger-ui .model .property { color: #0550ae !important; }
    .swagger-ui .model .property-type { color: #57606a !important; }

    /* === RESPONSE HEADERS И REQUEST URL === */
    .swagger-ui .response-col_description .microlight,
    .swagger-ui .response-col_description pre.microlight {
      background-color: #f8f9fa !important;
      color: #24292e !important;
    }
    
    .swagger-ui .headerline {
      color: #24292e !important;
      background-color: #f8f9fa !important;
    }

    /* Curl block - Request URL */
    .swagger-ui .curl {
      background-color: #f8f9fa !important;
      color: #24292e !important;
    }
    .swagger-ui .curl .microlight {
      background-color: #f8f9fa !important;
      color: #24292e !important;
    }
    .swagger-ui .curl code {
      background-color: #f8f9fa !important;
      color: #24292e !important;
    }

    /* === ТЁМНО-ЗЕЛЁНЫЙ ЦВЕТ ДЛЯ СТРОК (вместо светлого rgb(162, 252, 162)) === */
    .swagger-ui .microlight span[style*="162, 252, 162"],
    .swagger-ui .curl .microlight span[style*="162, 252, 162"],
    .swagger-ui .highlight-code .microlight span[style*="162, 252, 162"] {
      color: #22863a !important; /* тёмно-зелёный */
    }

    /* Общий зелёный для строк в коде */
    .swagger-ui .microlight .string {
      color: #22863a !important;
    }

    /* Методы (GET, POST) — цветные бейджи на белом фоне */
    .swagger-ui .opblock.opblock-get .opblock-summary-method {
      background-color: #61affe !important;
      color: #ffffff !important;
    }
    .swagger-ui .opblock.opblock-post .opblock-summary-method {
      background-color: #49cc90 !important;
      color: #ffffff !important;
    }
    .swagger-ui .opblock.opblock-put .opblock-summary-method {
      background-color: #fca130 !important;
      color: #ffffff !important;
    }
    .swagger-ui .opblock.opblock-delete .opblock-summary-method {
      background-color: #f93e3e !important;
      color: #ffffff !important;
    }
    .swagger-ui .opblock.opblock-patch .opblock-summary-method {
      background-color: #50e3c2 !important;
      color: #ffffff !important;
    }
  `;

  SwaggerModule.setup('api', app, document, {
    customCss: customCss,
    customSiteTitle: 'Warehouse API Documentation',
  });

  await app.listen(3000, '0.0.0.0');
  console.log('Application is running on: http://127.0.0.1:3000');
  console.log('Swagger is available on: http://127.0.0.1:3000/api');
}

bootstrap();