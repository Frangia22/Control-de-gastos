'use strict'

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert('Categories', [
      {
        name: 'Salario',
        type: 'income',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Ventas',
        type: 'income',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Ingresos extras',
        type: 'income',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Reembolsos',
        type: 'income',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Intereses / Rendimientos',
        type: 'income',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Alimentación / Supermercado',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Servicios',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Vivienda',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Compras del hogar',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Transporte',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Ocio / Personal',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Suscripciones',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Salud',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Educación',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Ropa / Calzado',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Tarjetas de crédito',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Deudas / Prestamos',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Seguros',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Mascotas',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Regalos',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Combustible',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Mantenimiento del vehículo',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Otros',
        type: 'expense',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {})
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Categories', null, {})
  }
}
