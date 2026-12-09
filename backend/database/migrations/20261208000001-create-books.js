'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('books', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      title: { type: Sequelize.STRING(200), allowNull: false },
      author: { type: Sequelize.STRING(150), allowNull: false },
      category: { type: Sequelize.STRING(80), allowNull: false },
      year: { type: Sequelize.INTEGER, allowNull: false },
      total: { type: Sequelize.INTEGER, allowNull: false },
      available: { type: Sequelize.INTEGER, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });

    await queryInterface.addConstraint('books', {
      type: 'check',
      fields: ['total'],
      where: { total: { [Sequelize.Op.gte]: 1 } },
      name: 'books_total_positive',
    });
    await queryInterface.sequelize.query(
      'ALTER TABLE books ADD CONSTRAINT books_available_range CHECK (available >= 0 AND available <= total)',
    );

    await queryInterface.addIndex('books', ['category'], { name: 'books_category_idx' });
    await queryInterface.addIndex('books', ['deleted_at'], { name: 'books_deleted_at_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('books');
  },
};
