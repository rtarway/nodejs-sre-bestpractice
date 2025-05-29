// src/services/orderService.js - Business logic with proper logging
const { v4: uuidv4 } = require('uuid');
const db = require('../database/db');
const kafka = require('../kafka/kafka');
const logger = require('../utils/logger');

class OrderService {
  async createOrder(orderData) {
    const orderId = uuidv4();
    const startTime = Date.now();
    
    try {
      logger.info('Creating order', { orderId, customerId: orderData.customerId });
      
      // Insert order into database
      const result = await db.query(
        'INSERT INTO orders (id, customer_id, total_amount, status) VALUES ($1, $2, $3, $4) RETURNING *',
        [orderId, orderData.customerId, orderData.totalAmount, 'pending']
      );
      
      const order = result.rows[0];
      
      // Publish order created event
      await kafka.publishMessage('orders', {
        id: uuidv4(),
        type: 'order.created',
        orderId,
        customerId: orderData.customerId,
        totalAmount: orderData.totalAmount,
        timestamp: new Date().toISOString()
      });
      
      const duration = Date.now() - startTime;
      logger.info('Order created successfully', { 
        orderId, 
        duration: `${duration}ms` 
      });
      
      return { success: true, order };
      
    } catch (error) {
      logger.error('Order creation failed', error, { orderId });
      throw error;
    }
  }
  
  async getOrder(orderId) {
    try {
      logger.info('Fetching order', { orderId });
      
      const result = await db.query(
        'SELECT * FROM orders WHERE id = $1',
        [orderId]
      );
      
      if (result.rows.length === 0) {
        const error = new Error('Order not found');
        error.statusCode = 404;
        throw error;
      }
      
      return { success: true, order: result.rows[0] };
      
    } catch (error) {
      logger.error('Failed to fetch order', error, { orderId });
      throw error;
    }
  }
}

module.exports = new OrderService();