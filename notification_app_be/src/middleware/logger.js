'use strict';

/**
 * Re-exports the logging middleware from the shared package.
 * In production this would be: require('logging-middleware')
 */
const loggingMiddleware = require('../../../logging_middleware/index');

module.exports = loggingMiddleware;
