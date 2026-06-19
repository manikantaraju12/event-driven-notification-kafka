const { Kafka } = require('kafkajs');
const express = require('express');
const config = require('./config/env');
const { processEvent } = require('./services/notificationProcessor');
const repository = require('./repositories/notificationRepository');

const app = express();
let consumerReady = false;

app.get('/health', (req, res) => {
  return res.status(consumerReady ? 200 : 503).json({ status: consumerReady ? 'ok' : 'starting' });
});

async function start() {
  const kafka = new Kafka({ clientId: 'consumer-service', brokers: config.kafkaBrokers });
  const consumer = kafka.consumer({ groupId: config.kafkaGroupId });
  await consumer.connect();
  await consumer.subscribe({ topic: config.kafkaTopic, fromBeginning: false });
  consumerReady = true;

  await consumer.run({
    eachMessage: async ({ message }) => {
      try {
        const event = JSON.parse(message.value.toString());
        await processEvent(event, repository);
      } catch (error) {
        console.error('Failed to process kafka message', error);
        throw error;
      }
    }
  });
}

if (require.main === module) {
  const healthPort = Number(process.env.CONSUMER_HEALTH_PORT || 3001);
  app.listen(healthPort, () => {
    console.log(`consumer-service health endpoint listening on ${healthPort}`);
  });
  start().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

module.exports = { start, app };
