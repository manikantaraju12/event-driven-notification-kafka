const express = require('express');
const { router } = require('./routes/notificationRoutes');
const config = require('./config/env');

const app = express();
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use(router);

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) {
    return next(error);
  }
  return res.status(500).json({ message: 'Internal Server Error' });
});

if (require.main === module) {
  app.listen(config.port, () => {
    console.log(`api-service listening on ${config.port}`);
  });
}

module.exports = app;
