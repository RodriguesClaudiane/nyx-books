import { ApiProperty } from '@nestjs/swagger';

class BooksSummaryDto {
  @ApiProperty({ example: 6, description: 'Quantidade de títulos' })
  titles: number;

  @ApiProperty({ example: 23 })
  copies: number;

  @ApiProperty({ example: 19 })
  availableCopies: number;

  @ApiProperty({ example: 4 })
  borrowedCopies: number;
}

class LoansSummaryDto {
  @ApiProperty({ example: 4, description: 'Em aberto (Emprestado + Atrasado)' })
  active: number;

  @ApiProperty({ example: 1 })
  overdue: number;

  @ApiProperty({ example: 1 })
  returned: number;
}

class CategorySummaryDto {
  @ApiProperty({ example: 'Fantasia' })
  category: string;

  @ApiProperty({ example: 2 })
  titles: number;

  @ApiProperty({ example: 7 })
  copies: number;
}

export class SummaryResponseDto {
  @ApiProperty({ type: BooksSummaryDto })
  books: BooksSummaryDto;

  @ApiProperty({ type: LoansSummaryDto })
  loans: LoansSummaryDto;

  @ApiProperty({ type: [CategorySummaryDto] })
  categories: CategorySummaryDto[];

  @ApiProperty({ example: '2026-12-08T20:54:34.033Z' })
  generatedAt: string;
}
