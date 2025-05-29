// src/kafka/kafka.js - Simple Kafka client with auto-instrumentation
const { Kafka } = require('kafkajs');
const logger = require('../utils/logger');

const kafka = new Kafka({
  clientId: 'sre-microservice',
  brokers: ['localhost:9092']
});

const producer = kafka.producer();
const consumer = kafka.consumer({ groupId: 'sre-consumer-group' });

// Initialize connections
async function connect() {
  await producer.connect();
  await consumer.connect();
  logger.info('Kafka connected successfully');
}

// Publish message - automatically instrumented
async function publishMessage(topic, message) {
  try {
    await producer.send({
      topic,
      messages: [{
        value: JSON.stringify(message),
        timestamp: Date.now().toString()
      }]
    });
    logger.info('Message published', { topic, messageId: message.id });
  } catch (error) {
    logger.error('Failed to publish message', error, { topic });
    throw error;
  }
}

// Subscribe to topic - automatically instrumented
async function subscribe(topic, messageHandler) {
  await consumer.subscribe({ topic });
  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      try {
        const data = JSON.parse(message.value.toString());
        logger.info('Processing message', { topic, messageId: data.id });
        await messageHandler(data);
      } catch (error) {
        logger.error('Message processing failed', error, { topic });
        throw error;
      }
    }
  });
}

// Health check for Kafka
async function healthCheck() {
  try {
    const admin = kafka.admin();
    await admin.connect();
    await admin.listTopics();
    await admin.disconnect();
    return { status: 'healthy', component: 'kafka' };
  } catch (error) {
    return { status: 'unhealthy', component: 'kafka', error: error.message };
  }
}

module.exports = { connect, publishMessage, subscribe, healthCheck };