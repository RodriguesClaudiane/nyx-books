import { Test } from '@nestjs/testing';
import { MetricsController } from './metrics.controller';
import { httpRequestDuration } from './metrics.registry';

describe('MetricsController', () => {
  let controller: MetricsController;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [MetricsController],
    }).compile();
    controller = moduleRef.get(MetricsController);
  });

  it('expõe as métricas do processo no formato do Prometheus', async () => {
    const body = await controller.metrics();

    expect(body).toContain('# TYPE process_cpu_user_seconds_total counter');
    expect(body).toContain('app="nyxbook-api"');
  });

  it('inclui o histograma de requisições HTTP por rota', async () => {
    httpRequestDuration.observe({ method: 'GET', route: '/api/books', status_code: '200' }, 0.02);

    const body = await controller.metrics();

    expect(body).toMatch(
      /http_request_duration_seconds_count\{.*method="GET".*route="\/api\/books".*status_code="200".*\} 1/,
    );
  });
});
