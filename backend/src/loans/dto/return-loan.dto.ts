import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsISO8601, IsOptional } from 'class-validator';

export class ReturnLoanDto {
  @ApiPropertyOptional({ example: '2026-12-08', description: 'Data da devolução; padrão: hoje' })
  @IsOptional()
  @IsISO8601({ strict: true, strictSeparator: true })
  returnDate?: string;
}
