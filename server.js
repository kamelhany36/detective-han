'use strict';

const { createApp } = require('./src/app');

const port = Number.parseInt(process.env.PORT, 10) || 3000;
const app = createApp();

app.listen(port, () => {
  console.log('Detective Han on http://localhost:' + port);
});
