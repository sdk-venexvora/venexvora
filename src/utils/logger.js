const chalk = require('chalk');

const timestamp = () => new Date().toISOString();

module.exports = {
  info: (msg) => console.log(`[${timestamp()}] ${chalk.blue('INFO')}  ${msg}`),
  warn: (msg) => console.log(`[${timestamp()}] ${chalk.yellow('WARN')}  ${msg}`),
  error: (msg) => console.error(`[${timestamp()}] ${chalk.red('ERROR')} ${msg}`),
  debug: (msg) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[${timestamp()}] ${chalk.gray('DEBUG')} ${msg}`);
    }
  },
};
