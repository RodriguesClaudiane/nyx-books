import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Transaction, WhereOptions } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { likeTerm, paginate, Paginated } from '../common/paginated';
import { Loan } from '../loans/loan.model';
import { Book } from './book.model';
import { CreateBookDto } from './dto/create-book.dto';
import { QueryBooksDto } from './dto/query-books.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(
    @InjectModel(Book) private readonly books: typeof Book,
    @InjectModel(Loan) private readonly loans: typeof Loan,
    private readonly sequelize: Sequelize,
  ) {}

  async findAll(query: QueryBooksDto): Promise<Paginated<Book>> {
    const where: WhereOptions<Book> & Record<string | symbol, unknown> = {};
    if (query.search?.trim()) {
      const term = likeTerm(query.search);
      where[Op.or] = [
        { title: { [Op.iLike]: term } },
        { author: { [Op.iLike]: term } },
        { category: { [Op.iLike]: term } },
      ];
    }
    if (query.category) where.category = { [Op.iLike]: query.category.trim() };
    if (query.available === true) where.available = { [Op.gt]: 0 };
    if (query.available === false) where.available = 0;

    const { rows, count } = await this.books.findAndCountAll({
      where,
      order: [['title', 'ASC'], ['id', 'ASC']],
      limit: query.limit,
      offset: (query.page - 1) * query.limit,
    });
    return paginate(rows, count, query.page, query.limit);
  }

  async findCategories(): Promise<string[]> {
    const rows = await this.books.findAll({
      attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('category')), 'category']],
      order: [['category', 'ASC']],
      raw: true,
    });
    return rows.map((r) => r.category);
  }

  async findOne(id: number, transaction?: Transaction): Promise<Book> {
    const book = await this.books.findByPk(id, {
      transaction,
      lock: transaction ? transaction.LOCK.UPDATE : undefined,
    });
    if (!book) throw new NotFoundException(`Livro ${id} não encontrado`);
    return book;
  }

  create(dto: CreateBookDto): Promise<Book> {
    return this.books.create({ ...dto, available: dto.total });
  }

  update(id: number, dto: UpdateBookDto): Promise<Book> {
    return this.sequelize.transaction(async (transaction) => {
      const book = await this.findOne(id, transaction);
      const changes: Partial<Book> = { ...dto };

      if (dto.total !== undefined && dto.total !== book.total) {
        const borrowed = book.total - book.available;
        if (dto.total < borrowed) {
          throw new ConflictException(
            `Não é possível reduzir para ${dto.total} exemplares: ${borrowed} estão emprestados`,
          );
        }
        changes.available = dto.total - borrowed;
      }

      return book.update(changes, { transaction });
    });
  }

  remove(id: number): Promise<void> {
    return this.sequelize.transaction(async (transaction) => {
      const book = await this.findOne(id, transaction);
      const activeLoans = await this.loans.count({
        where: { bookId: id, returnDate: null },
        transaction,
      });
      if (activeLoans > 0) {
        throw new ConflictException(
          `O livro possui ${activeLoans} empréstimo(s) em aberto e não pode ser excluído`,
        );
      }
      // Exclusão lógica (paranoid): o histórico de empréstimos continua apontando para o livro.
      await book.destroy({ transaction });
    });
  }
}
