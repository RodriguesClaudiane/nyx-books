import { ServiceUnavailableException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Sequelize } from 'sequelize-typescript';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  const authenticate = jest.fn();
  let controller: HealthController;

  beforeEach(async () => {
    authenticate.mockReset();
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [{ provide: Sequelize, useValue: { authenticate } }],
    }).compile();
    controller = moduleRef.get(HealthController);
  });

  it('responde ok quando o banco está acessível', async () => {
    authenticate.mockResolvedValue(undefined);

    const body = await controller.check();

    expect(body.status).toBe('ok');
    expect(body.api).toBe('up');
    expect(body.database).toBe('up');
    expect(typeof body.version).toBe('string');
    expect(typeof body.databaseLatencyMs).toBe('number');
  });

  it('responde 503 quando o banco está fora do ar', async () => {
    authenticate.mockRejectedValue(new Error('connection refused'));

    await expect(controller.check()).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
