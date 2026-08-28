/**
 * Structured request logging middleware
 * Logs Method, URL, Status Code, Duration in ms, and ISO Timestamp
 */
export function requestLogger(req, res, next) {
  const start = Date.now();
  const timestamp = new Date().toISOString();

  // Listen to response finish event
  res.on('finish', () => {
    const duration = Date.now() - start;
    const status = res.statusCode;
    const color =
      status >= 500 ? '\x1b[31m' : // Red
      status >= 400 ? '\x1b[33m' : // Yellow
      status >= 300 ? '\x1b[36m' : // Cyan
      '\x1b[32m';                 // Green
    const reset = '\x1b[0m';

    console.log(
      `[${timestamp}] ${req.method.padEnd(6)} ${req.originalUrl.padEnd(32)} ${color}${status}${reset} ${duration}ms - ${req.ip || req.socket.remoteAddress}`
    );
  });

  next();
}
