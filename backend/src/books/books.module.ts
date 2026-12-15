import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Loan } from '../loans/loan.model';
import { Book } from './book.model';
import { BooksController } from './books.controller';
import { BooksService } from './books.service';

@Module({
  imports: [SequelizeModule.forFeature([Book, Loan])],
  controllers: [BooksController],
  providers: [BooksService],
  exports: [BooksService],
})
export class BooksModule {}
