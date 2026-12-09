import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Book } from '../books/book.model';
import { Loan } from '../loans/loan.model';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';

@Module({
  imports: [SequelizeModule.forFeature([Book, Loan])],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
