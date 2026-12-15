import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Book } from '../books/book.model';
import { today } from '../common/date.util';
import { Loan } from '../loans/loan.model';

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Book) private readonly books: typeof Book,
    @InjectModel(Loan) private readonly loans: typeof Loan,
  ) {}

  async summary() {
    const now = today();
    const [copies, activeLoans, overdueLoans, returnedLoans, byCategory] = await Promise.all([
      this.books.findOne({
        attributes: [
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'titles'],
          [Sequelize.fn('COALESCE', Sequelize.fn('SUM', Sequelize.col('total')), 0), 'total'],
          [Sequelize.fn('COALESCE', Sequelize.fn('SUM', Sequelize.col('available')), 0), 'available'],
        ],
        raw: true,
      }) as unknown as Promise<{ titles: string; total: string; available: string }>,
      this.loans.count({ where: { returnDate: null } }),
      this.loans.count({ where: { returnDate: null, dueDate: { [Op.lt]: now } } }),
      this.loans.count({ where: { returnDate: { [Op.ne]: null } } }),
      this.books.findAll({
        attributes: [
          'category',
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'titles'],
          [Sequelize.fn('SUM', Sequelize.col('total')), 'copies'],
        ],
        group: ['category'],
        order: [['category', 'ASC']],
        raw: true,
      }) as unknown as Promise<{ category: string; titles: string; copies: string }[]>,
    ]);

    const total = Number(copies.total);
    const available = Number(copies.available);
    return {
      books: {
        titles: Number(copies.titles),
        copies: total,
        availableCopies: available,
        borrowedCopies: total - available,
      },
      loans: {
        active: activeLoans,
        overdue: overdueLoans,
        returned: returnedLoans,
      },
      categories: byCategory.map((c) => ({
        category: c.category,
        titles: Number(c.titles),
        copies: Number(c.copies),
      })),
      generatedAt: new Date().toISOString(),
    };
  }
}
