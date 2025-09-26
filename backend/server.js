const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
require('dotenv').config({ path: './.env' });

// Import database connection
const { testConnection } = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const bmiRoutes = require('./routes/bmi');

// Import middleware
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5001;

// ========================================
// SECURITY & PERFORMANCE MIDDLEWARE
// ========================================

// Security headers
app.use(helmet({
  crossOriginEmbedderPolicy: false, // Allow cookies to work properly
  contentSecurityPolicy: false // Disable CSP for development
}));

// Rate limiting - prevent abuse
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Skip rate limiting for health checks
  skip: (req) => req.path === '/health'
});

app.use(limiter);

// ========================================
// CORS CONFIGURATION - CRITICAL FOR AUTH
// ========================================

const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com'] // Replace with your production frontend domain
    : [
        'http://localhost:3001', 
        'http://127.0.0.1:3001',
        'http://localhost:3000', // Fallback for different Next.js setups
        'http://127.0.0.1:3000'
      ],
  credentials: true, // CRITICAL: Allow cookies to be sent and received
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type', 
    'Authorization', 
    'X-Requested-With',
    'Accept',
    'Origin'
  ],
  exposedHeaders: ['Set-Cookie'], // Allow frontend to see Set-Cookie headers
  optionsSuccessStatus: 200 // Some legacy browsers choke on 204
};

app.use(cors(corsOptions));

// ========================================
// BODY PARSING MIDDLEWARE - CRITICAL FOR API
// ========================================

// Parse JSON bodies (for API requests)
app.use(express.json({ 
  limit: '10mb',
  strict: true // Only parse arrays and objects
}));

// Parse URL-encoded bodies (for form submissions)
app.use(express.urlencoded({ 
  extended: true, 
  limit: '10mb',
  parameterLimit: 1000
}));

// ========================================
// COOKIE PARSING MIDDLEWARE - CRITICAL FOR AUTH
// ========================================

app.use(cookieParser());

// ========================================
// REQUEST LOGGING & MONITORING
// ========================================

app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const path = req.path;
  const ip = req.ip || req.connection.remoteAddress;
  
  console.log(`${timestamp} - ${method} ${path} - IP: ${ip}`);
  
  // Log authentication attempts
  if (path.includes('/auth/')) {
    console.log(`🔐 Auth request: ${method} ${path}`);
  }
  
  next();
});

// ========================================
// HEALTH CHECK & STATUS ENDPOINTS
// ========================================

app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'CRK BMI Tracker API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    port: PORT
  });
});

// ========================================
// API ROUTES
// ========================================

// Authentication routes (no auth required)
app.use('/api/auth', authRoutes);

// User routes (auth required)
app.use('/api/user', userRoutes);

// BMI routes (auth required)
app.use('/api/bmi', bmiRoutes);

// ========================================
// API DOCUMENTATION
// ========================================

app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'CRK BMI Tracker API',
    version: '1.0.0',
    authentication: {
      type: 'HTTP-only cookies',
      login: 'POST /api/auth/login',
      register: 'POST /api/auth/register',
      verify: 'GET /api/auth/verify',
      logout: 'POST /api/auth/logout'
    },
    endpoints: {
      auth: {
        'POST /api/auth/register': 'Register a new user',
        'POST /api/auth/login': 'Login user (sets HTTP-only cookie)',
        'GET /api/auth/verify': 'Verify JWT token from cookie',
        'POST /api/auth/logout': 'Logout user (clears cookie)'
      },
      user: {
        'GET /api/user/profile': 'Get user profile',
        'PUT /api/user/profile': 'Update user profile',
        'PUT /api/user/change-password': 'Change password',
        'GET /api/user/dashboard': 'Get user dashboard data',
        'DELETE /api/user/account': 'Delete user account'
      },
      bmi: {
        'POST /api/bmi/calculate': 'Calculate BMI (without saving)',
        'POST /api/bmi/save': 'Save calculated BMI record',
        'GET /api/bmi/history': 'Get BMI history with pagination',
        'GET /api/bmi/recent': 'Get recent BMI records',
        'GET /api/bmi/statistics': 'Get BMI statistics and analytics',
        'GET /api/bmi/:id': 'Get specific BMI record',
        'DELETE /api/bmi/:id': 'Delete BMI record'
      }
    },
    cors: {
      enabled: true,
      credentials: true,
      origins: corsOptions.origin
    },
    documentation: 'All endpoints return JSON responses with success/error format'
  });
});

// ========================================
// ERROR HANDLING
// ========================================

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

// ========================================
// SERVER STARTUP
// ========================================

const startServer = async () => {
  try {
    console.log('🔄 Starting CRK BMI Tracker API Server...');
    
    // Test database connection
    console.log('🔗 Testing database connection...');
    await testConnection();
    console.log('✅ Database connection successful');
    
    // Start the server
    app.listen(PORT, () => {
      console.log(`
🚀 CRK BMI Tracker API Server Started Successfully!

📍 Server Details:
   • Port: ${PORT}
   • Environment: ${process.env.NODE_ENV || 'development'}
   • Frontend URL: http://localhost:3001
   • Backend URL: http://localhost:${PORT}

🔗 Available Endpoints:
   • Health Check: http://localhost:${PORT}/health
   • API Documentation: http://localhost:${PORT}/api
   • Authentication: http://localhost:${PORT}/api/auth

🍪 Authentication:
   • Type: HTTP-only cookies
   • CORS: Enabled with credentials
   • Cookie Parser: Enabled

📊 Database: ${process.env.DB_NAME || 'crk_bmi_tracker'}

🔐 Security Features:
   • Helmet: Enabled
   • Rate Limiting: Enabled
   • CORS: Configured for frontend
   • Cookie Security: HTTP-only, Secure in production

Ready to accept requests! 🎉
      `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    console.error('Stack trace:', error.stack);
    process.exit(1);
  }
};

// ========================================
// PROCESS HANDLERS
// ========================================

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error('❌ Unhandled Promise Rejection:', err.message);
  console.error('Promise:', promise);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err.message);
  console.error('Stack trace:', err.stack);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

// ========================================
// START THE SERVER
// ========================================

startServer();

module.exports = app;