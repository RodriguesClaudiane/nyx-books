import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';
import { Book } from '../books/book.model';
import { today } from '../common/date.util';
import { LoanStatus } from './loan-status';

@Table({ tableName: 'loans', underscored: true })
export class Loan extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => Book)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare bookId: number;

  @BelongsTo(() => Book)
  declare book?: Book;

  @Column({ type: DataType.STRING(150), allowNull: false })
  declare borrower: string;

  /** YYYY-MM-DD */
  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare loanDate: string;

  /** Data prevista para devolução (YYYY-MM-DD). */
  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare dueDate: string;

  /** Data em que o livro foi devolvido; null enquanto o empréstimo estiver em aberto. */
  @Column({ type: DataType.DATEONLY, allowNull: true })
  declare returnDate: string | null;

  /** Calculado a partir das datas, nunca persistido. */
  @Column({
    type: DataType.VIRTUAL,
    get(this: Loan) {
      if (this.getDataValue('returnDate')) return LoanStatus.RETURNED;
      const due = this.getDataValue('dueDate');
      if (due && due < today()) return LoanStatus.OVERDUE;
      return LoanStatus.BORROWED;
    },
  })
  declare status: LoanStatus;
}
