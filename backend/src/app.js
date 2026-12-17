const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

const env = require('./config/env');
const ApiError = require('./utils/ApiError');
const { originCheck } = require('./middleware/originCheck');
const { requireCsrf } = require('./middleware/csrf');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const testRoutes = require('./routes/testRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));

// Credentialed CORS: only the configured frontend origins may call the API
// with cookies. Requests without an Origin header (tools, curl) are allowed.
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.clientOrigins.includes(origin)) return callback(null, true);
      return callback(new ApiError(403, 'Origin is not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '25kb' }));
app.use(cookieParser());
if (env.nodeEnv !== 'test') app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  res.status(200).json({ success: true, data: { status: 'ok', service: 'fast-type-api' } });
});

// Origin check and CSRF validation for all state-changing API requests.
app.use('/api', originCheck, requireCsrf);

app.use('/api/auth', authRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/users', userRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
