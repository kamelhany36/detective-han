'use strict';

const { createApp } = require('./src/app');

const port = Number.parseInt(process.env.PORT, 10) || 3000;

createApp()
  .then((app) => {
    app.listen(port, () => {
      console.log('Detective Han on http://localhost:' + port);
    });
  })
  .catch((err) => {
    console.error('could not start:', err);
    process.exit(1);
  });
