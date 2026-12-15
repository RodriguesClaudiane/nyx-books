import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { BooksService } from './books.service';
import { BookResponseDto, PaginatedBooksDto } from './dto/book-response.dto';
import { CreateBookDto } from './dto/create-book.dto';
import { QueryBooksDto } from './dto/query-books.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@ApiTags('Livros')
@ApiBadRequestResponse({ description: 'Dados inválidos', type: ErrorResponseDto })
@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  @ApiOperation({ summary: 'Lista/pesquisa livros (título, autor ou categoria)' })
  @ApiOkResponse({ type: PaginatedBooksDto })
  findAll(@Query() query: QueryBooksDto) {
    return this.booksService.findAll(query);
  }

  @Get('categories')
  @ApiOperation({ summary: 'Lista as categorias existentes no acervo' })
  @ApiOkResponse({ type: [String], schema: { example: ['Distopia', 'Fantasia', 'Romance'] } })
  findCategories() {
    return this.booksService.findCategories();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca um livro pelo id' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ type: BookResponseDto })
  @ApiNotFoundResponse({ description: 'Livro não encontrado', type: ErrorResponseDto })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Cadastra um livro (todos os exemplares ficam disponíveis)' })
  @ApiCreatedResponse({ type: BookResponseDto })
  create(@Body() dto: CreateBookDto) {
    return this.booksService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Edita um livro; ao mudar o total, os disponíveis são recalculados' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ type: BookResponseDto })
  @ApiNotFoundResponse({ description: 'Livro não encontrado', type: ErrorResponseDto })
  @ApiConflictResponse({ description: 'Total menor que a quantidade emprestada', type: ErrorResponseDto })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBookDto) {
    return this.booksService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Exclui um livro sem empréstimos em aberto' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiNoContentResponse({ description: 'Livro excluído' })
  @ApiNotFoundResponse({ description: 'Livro não encontrado', type: ErrorResponseDto })
  @ApiConflictResponse({ description: 'Livro com empréstimos em aberto', type: ErrorResponseDto })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.remove(id);
  }
}
