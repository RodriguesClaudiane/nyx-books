'use strict';

// Mesmos dados de demonstração exibidos hoje pelo frontend.
const books = [
  { id: 1, title: 'O Hobbit', author: 'J. R. R. Tolkien', category: 'Fantasia', year: 1937, total: 5, available: 3 },
  { id: 2, title: '1984', author: 'George Orwell', category: 'Distopia', year: 1949, total: 4, available: 3 },
  { id: 3, title: 'Dom Casmurro', author: 'Machado de Assis', category: 'Romance', year: 1899, total: 3, available: 2 },
  { id: 4, title: 'Duna', author: 'Frank Herbert', category: 'Ficção científica', year: 1965, total: 3, available: 3 },
  { id: 5, title: 'A Biblioteca da Meia-Noite', author: 'Matt Haig', category: 'Fantasia', year: 2020, total: 2, available: 2 },
  { id: 6, title: 'O Pequeno Príncipe', author: 'Antoine de Saint-Exupéry', category: 'Literatura', year: 1943, total: 6, available: 6 },
];

const loans = [
  { id: 1, book_id: 1, borrower: 'Pedro Xavier', loan_date: '2026-11-27', due_date: '2026-12-11', return_date: null },
  { id: 2, book_id: 1, borrower: 'Lucas Lima', loan_date: '2026-11-26', due_date: '2026-12-10', return_date: null },
  { id: 3, book_id: 2, borrower: 'Maria Silva', loan_date: '2026-11-25', due_date: '2026-12-09', return_date: null },
  { id: 4, book_id: 3, borrower: 'João Santos', loan_date: '2026-11-20', due_date: '2026-11-27', return_date: null },
  { id: 5, book_id: 4, borrower: 'Ana Costa', loan_date: '2026-11-15', due_date: '2026-11-20', return_date: '2026-11-20' },
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('books', books);
    await queryInterface.bulkInsert('loans', loans);
    // Ajusta as sequences, já que os ids foram inseridos explicitamente.
    await queryInterface.sequelize.query(
      "SELECT setval(pg_get_serial_sequence('books', 'id'), (SELECT MAX(id) FROM books))",
    );
    await queryInterface.sequelize.query(
      "SELECT setval(pg_get_serial_sequence('loans', 'id'), (SELECT MAX(id) FROM loans))",
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('loans', { id: loans.map((l) => l.id) });
    await queryInterface.bulkDelete('books', { id: books.map((b) => b.id) });
  },
};
