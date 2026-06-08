/**
 * Logging Middleware
 *
 * A reusable Express middleware that logs every HTTP request with:
 *  - timestamp, method, URL, status code, response time, IP, user-agent
 *
 * Output format: structured JSON to stdout.
 *
 * Usage:
 *   const logger = require('logging_middleware');
 *   app.use(logger);
 */

'use strict';

/**
 * Creates a JSON log entry and writes it to stdout.
 * @param {object} data
 */
function writeLog(data) {
  process.stdout.write(JSON.stringify(data) + '\n');
}

/**
 * Express middleware function.
 * Captures request details, intercepts the response finish event,
 * and logs everything as a structured JSON object.
 *
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function loggingMiddleware(req, res, next) {
  const startTime = process.hrtime.bigint();
  const requestedAt = new Date().toISOString();

  // Capture original body for logging (read by later middleware)
  let requestBody = null;
  try {
    requestBody = req.body ? JSON.stringify(req.body) : null;
  } catch (_) {
    requestBody = '[unserializable]';
  }

  // Hook into the response "finish" event
  res.on('finish', () => {
    const endTime = process.hrtime.bigint();
    const responseTimeMs = Number(endTime - startTime) / 1_000_000;

    const logEntry = {
      timestamp: requestedAt,
      method: req.method,
      url: req.originalUrl || req.url,
      status: res.statusCode,
      responseTime: `${responseTimeMs.toFixed(2)}ms`,
      ip: req.ip || req.connection?.remoteAddress || 'unknown',
      userAgent: req.get('user-agent') || 'unknown',
      contentLength: res.get('content-length') || 0,
      requestBody: requestBody,
    };

    writeLog(logEntry);
  });

  next();
}

module.exports = loggingMiddleware;
