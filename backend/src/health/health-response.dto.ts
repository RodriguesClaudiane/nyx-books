import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({ enum: ['ok', 'error'], example: 'ok' })
  status: 'ok' | 'error';

  @ApiProperty({ enum: ['up'], example: 'up' })
  api: 'up';

  @ApiProperty({ enum: ['up', 'down'], example: 'up' })
  database: 'up' | 'down';

  @ApiProperty({ example: 2 })
  databaseLatencyMs: number;

  @ApiProperty({ example: 120 })
  uptimeSeconds: number;

  @ApiProperty({ example: '2026-12-08T20:54:27.600Z' })
  timestamp: string;
}
