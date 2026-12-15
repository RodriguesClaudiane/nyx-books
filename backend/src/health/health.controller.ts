import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { HealthResponseDto } from './health-response.dto';
import { Sequelize } from 'sequelize-typescript';

@ApiTags('Monitoramento')
@Controller('health')
export class HealthController {
  constructor(private readonly sequelize: Sequelize) {}

  @Get()
  @ApiOperation({ summary: 'Estado da API e da conexão com o PostgreSQL' })
  @ApiOkResponse({ type: HealthResponseDto })
  @ApiServiceUnavailableResponse({ description: 'Banco de dados indisponível', type: HealthResponseDto })
  async check() {
    const started = Date.now();
    let database: 'up' | 'down' = 'up';
    try {
      await this.sequelize.authenticate();
    } catch {
      database = 'down';
    }

    const body = {
      status: database === 'up' ? 'ok' : 'error',
      api: 'up',
      // Commit da imagem (build-arg APP_VERSION no pipeline); o pós deploy confere este valor.
      version: process.env.APP_VERSION ?? 'dev',
      database,
      databaseLatencyMs: Date.now() - started,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };
    if (database === 'down') throw new ServiceUnavailableException(body);
    return body;
  }
}
