const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

dotenv.config();

const app = express();

// Middlewares
// Ensure secure cookies work behind proxies/load balancers
app.set('trust proxy', 1);
app.use(helmet());
// Configure CORS to allow frontend origin and credentials (cookies)
const allowedOrigin = process.env.CLIENT_ORIGIN || process.env.FRONTEND_URL || 'http://localhost:3000';
app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json());
app.use(cookieParser());
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

// Rate limiting (basic)
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use(limiter);

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Public root route for quick visibility
app.get('/', (req, res) => {
  res.json({ name: 'mini-backend', status: 'ok' });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/budgets', require('./routes/budgets'));
// Compatibility aliases to match requested architecture naming
app.use('/api/budget', require('./routes/budgets'));
app.use('/api/bills', require('./routes/bills'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/analytics', require('./routes/reports'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/goals', require('./routes/goals'));

// 404 and error handlers
app.use(notFound);
app.use(errorHandler);

module.exports = app;
