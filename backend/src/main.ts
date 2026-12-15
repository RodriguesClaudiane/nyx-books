import { Logger, ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import { httpRequestDuration } from "./metrics/metrics.registry";

async function bootstrap() {
  // bodyParser: false -> o parser JSON é registrado abaixo.
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
    {
      bodyParser: false,
    },
  );
  const config = app.get(ConfigService);

  // Aceita corpo vazio com Content-Type: application/json (ex.: DELETE/PATCH sem body),
  // que por padrão o Fastify rejeita com 400.
  const fastify = app.getHttpAdapter().getInstance();
  fastify.removeContentTypeParser("application/json");
  fastify.addContentTypeParser(
    "application/json",
    { parseAs: "string" },
    (_req, body, done) => {
      const text = (body as string).trim();
      if (!text) return done(null, undefined);
      try {
        done(null, JSON.parse(text));
      } catch {
        done(
          Object.assign(new Error("JSON inválido no corpo da requisição"), {
            statusCode: 400,
          }),
          undefined,
        );
      }
    },
  );

  // Mede todas as respostas, inclusive erros e 404. A rota sem correspondência vira
  // "unmatched", para URLs aleatórias não criarem séries novas no Prometheus.
  fastify.addHook("onResponse", (request, reply, done) => {
    const route = request.routeOptions.url ?? "unmatched";
    if (route !== "/metrics") {
      httpRequestDuration.observe(
        {
          method: request.method,
          route,
          status_code: String(reply.statusCode),
        },
        reply.elapsedTime / 1000,
      );
    }
    done();
  });

  // /metrics fica fora do /api: o Nginx não o publica, só o Prometheus o lê pela rede interna.
  app.setGlobalPrefix("api", { exclude: ["metrics"] });
  app.enableShutdownHooks();
  app.enableCors({
    origin: (config.get<string>("CORS_ORIGIN") ?? "http://localhost:5173")
      .split(",")
      .map((o) => o.trim()),
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swagger = new DocumentBuilder()
    .setTitle("NyxBook API")
    .setDescription(
      "Gerenciamento do acervo de livros, empréstimos e devoluções.\n\n" +
        "- Datas no formato `YYYY-MM-DD`.\n" +
        "- Listagens paginadas: `page` e `limit` (máx. 100), resposta `{ data, meta }`.\n" +
        "- O status do empréstimo (`Emprestado`, `Atrasado`, `Devolvido`) é calculado pelas datas.\n\n" +
        "Especificação OpenAPI em JSON: `/api/docs-json`.",
    )
    .setVersion("0.1.0")
    .addTag("Livros", "Cadastro, edição, exclusão e pesquisa do acervo")
    .addTag("Empréstimos", "Empréstimos e devoluções")
    .addTag("Relatórios", "Indicadores para o painel")
    .addTag("Monitoramento", "Saúde da API e do banco")
    .build();
  SwaggerModule.setup(
    "api/docs",
    app,
    () => SwaggerModule.createDocument(app, swagger),
    {
      customSiteTitle: "NyxBook API - Swagger",
      jsonDocumentUrl: "api/docs-json",
      swaggerOptions: {
        tryItOutEnabled: true, // campos já editáveis, sem clicar em "Try it out"
        displayRequestDuration: true,
        filter: true,
        docExpansion: "list",
        defaultModelsExpandDepth: 0,
      },
    },
  );

  const port = config.get<number>("PORT") ?? 9000;
  await app.listen(port, "0.0.0.0");
  Logger.log(
    `NyxBook API ouvindo em http://localhost:${port}/api (docs em /api/docs)`,
    "Bootstrap",
  );
}

void bootstrap();
