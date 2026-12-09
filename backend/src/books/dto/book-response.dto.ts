import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../common/dto/page-meta.dto';

export class BookResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'O Hobbit' })
  title: string;

  @ApiProperty({ example: 'J. R. R. Tolkien' })
  author: string;

  @ApiProperty({ example: 'Fantasia' })
  category: string;

  @ApiProperty({ example: 1937 })
  year: number;

  @ApiProperty({ example: 5, description: 'Total de exemplares' })
  total: number;

  @ApiProperty({ example: 3, description: 'Exemplares disponíveis para empréstimo' })
  available: number;

  @ApiProperty({ example: '2026-12-08T20:50:25.953Z' })
  createdAt: string;

  @ApiProperty({ example: '2026-12-08T20:50:25.953Z' })
  updatedAt: string;

  @ApiProperty({ example: null, nullable: true, type: String })
  deletedAt: string | null;
}

export class PaginatedBooksDto {
  @ApiProperty({ type: [BookResponseDto] })
  data: BookResponseDto[];

  @ApiProperty({ type: PageMetaDto })
  meta: PageMetaDto;
}
