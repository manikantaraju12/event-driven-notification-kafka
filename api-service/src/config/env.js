const dotenv = require('dotenv');

dotenv.config();

module.exports = {
  port: Number(process.env.API_PORT || 3000),
  kafkaBrokers: (process.env.KAFKA_BROKER_LIST || 'kafka:9093').split(','),
  kafkaTopic: process.env.KAFKA_TOPIC || 'user-activity',
  serviceName: 'api-service',
  mysql: {
    host: process.env.MYSQL_HOST || 'mysql',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || 'root',
    database: process.env.MYSQL_DATABASE || 'notification_db'
  }
};
