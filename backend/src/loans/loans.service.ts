import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, WhereOptions } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Book } from '../books/book.model';
import { BooksService } from '../books/books.service';
import { today } from '../common/date.util';
import { likeTerm, paginate, Paginated } from '../common/paginated';
import { CreateLoanDto } from './dto/create-loan.dto';
import { QueryLoansDto } from './dto/query-loans.dto';
import { ReturnLoanDto } from './dto/return-loan.dto';
import { LoanStatus } from './loan-status';
import { Loan } from './loan.model';

/** Inclui o livro mesmo que ele tenha sido excluído (histórico). */
const bookInclude = {
  model: Book,
  attributes: ['id', 'title', 'author', 'category'],
  paranoid: false,
};

@Injectable()
export class LoansService {
  constructor(
    @InjectModel(Loan) private readonly loans: typeof Loan,
    private readonly booksService: BooksService,
    private readonly sequelize: Sequelize,
  ) {}

  async findAll(query: QueryLoansDto): Promise<Paginated<Loan>> {
    const where: WhereOptions<Loan> & Record<string | symbol, unknown> = {};
    const now = today();

    if (query.active === true) where.returnDate = null;
    if (query.active === false) where.returnDate = { [Op.ne]: null };

    switch (query.status) {
      case LoanStatus.RETURNED:
        where.returnDate = { [Op.ne]: null };
        break;
      case LoanStatus.OVERDUE:
        where.returnDate = null;
        where.dueDate = { [Op.lt]: now };
        break;
      case LoanStatus.BORROWED:
        where.returnDate = null;
        where.dueDate = { [Op.gte]: now };
        break;
    }

    if (query.bookId) where.bookId = query.bookId;

    if (query.search?.trim()) {
      const term = likeTerm(query.search);
      where[Op.or] = [{ borrower: { [Op.iLike]: term } }, { '$book.title$': { [Op.iLike]: term } }];
    }

    const { rows, count } = await this.loans.findAndCountAll({
      where,
      include: [bookInclude],
      order: [
        ['loanDate', 'DESC'],
        ['id', 'DESC'],
      ],
      limit: query.limit,
      offset: (query.page - 1) * query.limit,
      // Evita subquery com LIMIT, para o filtro em $book.title$ funcionar.
      subQuery: false,
    });
    return paginate(rows, count, query.page, query.limit);
  }

  async findOne(id: number): Promise<Loan> {
    const loan = await this.loans.findByPk(id, { include: [bookInclude] });
    if (!loan) throw new NotFoundException(`Empréstimo ${id} não encontrado`);
    return loan;
  }

  async create(dto: CreateLoanDto): Promise<Loan> {
    const loanDate = dto.loanDate ?? today();
    if (dto.dueDate < loanDate) {
      throw new BadRequestException('A data de devolução deve ser igual ou posterior à do empréstimo');
    }

    const id = await this.sequelize.transaction(async (transaction) => {
      // Bloqueia a linha do livro para evitar dois empréstimos do último exemplar.
      const book = await this.booksService.findOne(dto.bookId, transaction);
      if (book.available < 1) {
        throw new ConflictException(`Não há exemplares disponíveis de "${book.title}"`);
      }
      await book.decrement('available', { transaction });
      const loan = await this.loans.create(
        { bookId: book.id, borrower: dto.borrower, loanDate, dueDate: dto.dueDate },
        { transaction },
      );
      return loan.id;
    });
    return this.findOne(id);
  }

  async returnLoan(id: number, dto: ReturnLoanDto): Promise<Loan> {
    await this.sequelize.transaction(async (transaction) => {
      const loan = await this.loans.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
      if (!loan) throw new NotFoundException(`Empréstimo ${id} não encontrado`);
      if (loan.returnDate) {
        throw new ConflictException(`Empréstimo ${id} já foi devolvido em ${loan.returnDate}`);
      }

      const returnDate = dto.returnDate ?? today();
      if (returnDate < loan.loanDate) {
        throw new BadRequestException('A data de devolução não pode ser anterior à do empréstimo');
      }

      const book = await this.booksService.findOne(loan.bookId, transaction);
      await loan.update({ returnDate }, { transaction });
      await book.increment('available', { transaction });
    });
    return this.findOne(id);
  }
}
