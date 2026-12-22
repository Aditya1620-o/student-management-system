const { rateLimit } = require('express-rate-limit');

// Stops password guessing: after too many FAILED logins from one IP address,
// that address must wait before trying again. Successful logins don't count.
function createLoginLimiter({ windowMs = 15 * 60 * 1000, max = 10 } = {}) {
  return rateLimit({
    windowMs,                     // time window (default 15 minutes)
    limit: max,                   // failed attempts allowed per window
    skipSuccessfulRequests: true, // only count failed attempts (status 400+)
    standardHeaders: 'draft-7',   // send RateLimit headers so clients know the limit
    legacyHeaders: false,
    message: { msg: 'Too many failed login attempts. Please try again in 15 minutes.' },
  });
}

module.exports = createLoginLimiter;
