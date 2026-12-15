import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { BooksModule } from '../books/books.module';
import { Loan } from './loan.model';
import { LoansController } from './loans.controller';
import { LoansService } from './loans.service';

@Module({
  imports: [SequelizeModule.forFeature([Loan]), BooksModule],
  controllers: [LoansController],
  providers: [LoansService],
})
export class LoansModule {}
