const chalk = require('chalk');

const timestamp = () => new Date().toISOString();

module.exports = {
  info: (msg) => console.log(`[${timestamp()}] ${chalk.bgBlue(' INFO ')} ${msg}`),
  warn: (msg) => console.log(`[${timestamp()}] ${chalk.bgYellow(' WARN ')} ${msg}`),
  error: (msg) => console.error(`[${timestamp()}] ${chalk.bgRed(' ERROR ')} ${msg}`),
  debug: (msg) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[${timestamp()}] ${chalk.gray('DEBUG')} ${msg}`);
    }
  },
};
