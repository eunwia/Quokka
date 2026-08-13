import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'quokka-super-secret-key-2026-module2';

/**
 * Middleware to require authentication for protected routes
 */
export function requireAuth(req, res, next) {
  let token = null;

  // Check HTTP-only cookie first
  if (req.cookies && req.cookies.quokka_token) {
    token = req.cookies.quokka_token;
  } 
  // Fallback to Bearer token header
  else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    console.error('JWT Verification Error:', err.message);
    return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
  }
}

/**
 * Middleware for optional authentication (attaches req.user if logged in, but doesn't block)
 */
export function optionalAuth(req, res, next) {
  let token = null;

  if (req.cookies && req.cookies.quokka_token) {
    token = req.cookies.quokka_token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
    } catch (err) {
      // Ignore token verification error for optional auth
    }
  }
  next();
}

export { JWT_SECRET };
