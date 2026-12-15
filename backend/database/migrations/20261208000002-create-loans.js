'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('loans', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      book_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'books', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      borrower: { type: Sequelize.STRING(150), allowNull: false },
      loan_date: { type: Sequelize.DATEONLY, allowNull: false },
      due_date: { type: Sequelize.DATEONLY, allowNull: false },
      return_date: { type: Sequelize.DATEONLY, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await queryInterface.sequelize.query(
      'ALTER TABLE loans ADD CONSTRAINT loans_due_after_loan CHECK (due_date >= loan_date)',
    );
    await queryInterface.sequelize.query(
      'ALTER TABLE loans ADD CONSTRAINT loans_return_after_loan CHECK (return_date IS NULL OR return_date >= loan_date)',
    );

    await queryInterface.addIndex('loans', ['book_id'], { name: 'loans_book_id_idx' });
    await queryInterface.addIndex('loans', ['return_date', 'due_date'], { name: 'loans_return_due_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('loans');
  },
};
