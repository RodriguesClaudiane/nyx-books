import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../common/dto/page-meta.dto';
import { LoanStatus } from '../loan-status';

export class LoanBookDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'O Hobbit' })
  title: string;

  @ApiProperty({ example: 'J. R. R. Tolkien' })
  author: string;

  @ApiProperty({ example: 'Fantasia' })
  category: string;
}

export class LoanResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ enum: LoanStatus, example: LoanStatus.BORROWED, description: 'Calculado a partir das datas' })
  status: LoanStatus;

  @ApiProperty({ example: 1 })
  bookId: number;

  @ApiProperty({ example: 'Pedro Xavier' })
  borrower: string;

  @ApiProperty({ example: '2026-11-27', format: 'date' })
  loanDate: string;

  @ApiProperty({ example: '2026-12-11', format: 'date', description: 'Data prevista para devolução' })
  dueDate: string;

  @ApiProperty({ example: null, format: 'date', nullable: true, type: String })
  returnDate: string | null;

  @ApiProperty({ example: '2026-12-08T20:50:25.960Z' })
  createdAt: string;

  @ApiProperty({ example: '2026-12-08T20:50:25.960Z' })
  updatedAt: string;

  @ApiProperty({ type: LoanBookDto, description: 'Livro emprestado (mesmo que já excluído)' })
  book: LoanBookDto;
}

export class PaginatedLoansDto {
  @ApiProperty({ type: [LoanResponseDto] })
  data: LoanResponseDto[];

  @ApiProperty({ type: PageMetaDto })
  meta: PageMetaDto;
}
