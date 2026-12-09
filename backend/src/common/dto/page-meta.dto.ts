import { ApiProperty } from '@nestjs/swagger';

export class PageMetaDto {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 6, description: 'Total de registros encontrados' })
  total: number;

  @ApiProperty({ example: 1 })
  totalPages: number;
}
