import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { CreateLoanDto } from './dto/create-loan.dto';
import { LoanResponseDto, PaginatedLoansDto } from './dto/loan-response.dto';
import { QueryLoansDto } from './dto/query-loans.dto';
import { ReturnLoanDto } from './dto/return-loan.dto';
import { LoansService } from './loans.service';

@ApiTags('Empréstimos')
@ApiBadRequestResponse({ description: 'Dados inválidos', type: ErrorResponseDto })
@Controller('loans')
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  @Get()
  @ApiOperation({
    summary: 'Lista/pesquisa empréstimos (solicitante ou título), mais recentes primeiro',
  })
  @ApiOkResponse({ type: PaginatedLoansDto })
  findAll(@Query() query: QueryLoansDto) {
    return this.loansService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca um empréstimo pelo id' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ type: LoanResponseDto })
  @ApiNotFoundResponse({ description: 'Empréstimo não encontrado', type: ErrorResponseDto })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.loansService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Registra um empréstimo e reduz os exemplares disponíveis' })
  @ApiCreatedResponse({ type: LoanResponseDto })
  @ApiNotFoundResponse({ description: 'Livro não encontrado', type: ErrorResponseDto })
  @ApiConflictResponse({ description: 'Sem exemplares disponíveis', type: ErrorResponseDto })
  create(@Body() dto: CreateLoanDto) {
    return this.loansService.create(dto);
  }

  @Patch(':id/return')
  @ApiOperation({
    summary: 'Registra a devolução e devolve o exemplar ao acervo',
    description: 'O corpo é opcional: sem `returnDate`, usa a data de hoje.',
  })
  @ApiParam({ name: 'id', example: 1 })
  @ApiBody({ type: ReturnLoanDto, required: false })
  @ApiOkResponse({ type: LoanResponseDto })
  @ApiNotFoundResponse({ description: 'Empréstimo não encontrado', type: ErrorResponseDto })
  @ApiConflictResponse({ description: 'Empréstimo já devolvido', type: ErrorResponseDto })
  returnLoan(@Param('id', ParseIntPipe) id: number, @Body() dto: ReturnLoanDto) {
    return this.loansService.returnLoan(id, dto ?? {});
  }
}
