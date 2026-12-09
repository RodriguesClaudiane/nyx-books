import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsISO8601, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateLoanDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  bookId: number;

  @ApiProperty({ example: 'Pedro Xavier', description: 'Nome do solicitante' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  borrower: string;

  @ApiProperty({ example: '2026-12-22', description: 'Data prevista para devolução (YYYY-MM-DD)' })
  @IsISO8601({ strict: true, strictSeparator: true })
  dueDate: string;

  @ApiPropertyOptional({ example: '2026-12-08', description: 'Data do empréstimo; padrão: hoje' })
  @IsOptional()
  @IsISO8601({ strict: true, strictSeparator: true })
  loanDate?: string;
}
