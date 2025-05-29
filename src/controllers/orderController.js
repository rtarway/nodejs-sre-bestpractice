// src/controllers/orderController.js - HTTP handlers with error handling
const orderService = require('../services/orderService');
const logger = require('../utils/logger');

class OrderController {
  async createOrder(req, res) {
    try {
      const result = await orderService.createOrder(req.body);
      res.status(201).json(result);
    } catch (error) {
      const statusCode = error.statusCode || 500;
      logger.error('Order creation failed in controller', error);
      res.status(statusCode).json({
        success: false,
        error: error.message
      });
    }
  }
  
  async getOrder(req, res) {
    try {
      const { orderId } = req.params;
      const result = await orderService.getOrder(orderId);
      res.json(result);
    } catch (error) {
      const statusCode = error.statusCode || 500;
      logger.error('Order fetch failed in controller', error);
      res.status(statusCode).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports =  OrderController;