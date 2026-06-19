const { Kafka } = require('kafkajs');
const config = require('./env');

let producer;
let connected = false;

async function getKafkaProducer() {
  if (!producer) {
    const kafka = new Kafka({ clientId: 'api-service', brokers: config.kafkaBrokers });
    producer = kafka.producer();
  }
  if (!connected) {
    await producer.connect();
    connected = true;
  }
  return producer;
}

async function publishEvent(topic, event) {
  const kafkaProducer = await getKafkaProducer();
  await kafkaProducer.send({
    topic,
    messages: [{ key: event.event_id, value: JSON.stringify(event) }]
  });
  return event.event_id;
}

module.exports = { getKafkaProducer, publishEvent };
