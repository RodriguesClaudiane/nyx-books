import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/sequelize';
import { Test } from '@nestjs/testing';
import { Sequelize } from 'sequelize-typescript';
import { Loan } from '../loans/loan.model';
import { Book } from './book.model';
import { BooksService } from './books.service';

describe('BooksService', () => {
  const books = { create: jest.fn(), findByPk: jest.fn(), findAndCountAll: jest.fn() };
  const loans = { count: jest.fn() };
  const transaction = { LOCK: { UPDATE: 'UPDATE' } };
  // Executa o callback da transação na hora, sem banco.
  const sequelize = { transaction: jest.fn((cb: (t: unknown) => unknown) => cb(transaction)) };
  let service: BooksService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        BooksService,
        { provide: getModelToken(Book), useValue: books },
        { provide: getModelToken(Loan), useValue: loans },
        { provide: Sequelize, useValue: sequelize },
      ],
    }).compile();
    service = moduleRef.get(BooksService);
  });

  function storedBook(total: number, available: number) {
    return { id: 1, total, available, update: jest.fn((c) => ({ ...c })), destroy: jest.fn() };
  }

  it('cadastra o livro com todos os exemplares disponíveis', async () => {
    books.create.mockImplementation(async (data) => data);
    const dto = { title: 'O Hobbit', author: 'Tolkien', category: 'Fantasia', year: 1937, total: 5 };

    const created = await service.create(dto);

    expect(created).toMatchObject({ ...dto, available: 5 });
  });

  it('calcula offset e metadados da paginação', async () => {
    books.findAndCountAll.mockResolvedValue({ rows: [], count: 25 });

    const result = await service.findAll({ page: 3, limit: 10 } as never);

    expect(books.findAndCountAll).toHaveBeenCalledWith(expect.objectContaining({ limit: 10, offset: 20 }));
    expect(result.meta).toEqual({ page: 3, limit: 10, total: 25, totalPages: 3 });
  });

  it('lança 404 quando o livro não existe', async () => {
    books.findByPk.mockResolvedValue(null);

    await expect(service.findOne(99)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('recalcula os disponíveis ao mudar o total', async () => {
    const book = storedBook(5, 3); // 2 emprestados
    books.findByPk.mockResolvedValue(book);

    await service.update(1, { total: 8 });

    expect(book.update).toHaveBeenCalledWith({ total: 8, available: 6 }, { transaction });
  });

  it('não deixa o total ficar menor que os exemplares emprestados', async () => {
    books.findByPk.mockResolvedValue(storedBook(5, 1)); // 4 emprestados

    await expect(service.update(1, { total: 3 })).rejects.toBeInstanceOf(ConflictException);
  });

  it('não exclui livro com empréstimo em aberto', async () => {
    const book = storedBook(5, 4);
    books.findByPk.mockResolvedValue(book);
    loans.count.mockResolvedValue(1);

    await expect(service.remove(1)).rejects.toBeInstanceOf(ConflictException);
    expect(book.destroy).not.toHaveBeenCalled();
  });

  it('exclui livro sem empréstimos em aberto', async () => {
    const book = storedBook(5, 5);
    books.findByPk.mockResolvedValue(book);
    loans.count.mockResolvedValue(0);

    await service.remove(1);

    expect(book.destroy).toHaveBeenCalledWith({ transaction });
  });
});
