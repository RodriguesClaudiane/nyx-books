import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import { Loan } from '../loans/loan.model';

@Table({ tableName: 'books', underscored: true, paranoid: true })
export class Book extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(200), allowNull: false })
  declare title: string;

  @Column({ type: DataType.STRING(150), allowNull: false })
  declare author: string;

  @Column({ type: DataType.STRING(80), allowNull: false })
  declare category: string;

  @Column({ type: DataType.INTEGER, allowNull: false })
  declare year: number;

  /** Quantidade total de exemplares. */
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare total: number;

  /** Exemplares disponíveis para empréstimo. */
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare available: number;

  @HasMany(() => Loan)
  declare loans?: Loan[];
}
