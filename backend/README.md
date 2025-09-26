# CRK BMI Tracker - Backend API

A comprehensive BMI tracking application backend built with Node.js, Express, and MySQL.

## Features

- **User Authentication**: Secure registration and login with JWT tokens
- **Age-Based BMI Calculation**: Accurate BMI calculation with age-appropriate category classification
  - **Children & Teens (2-17 years)**: BMI interpreted using age and gender-specific percentiles
  - **Adults (18+ years)**: BMI interpreted using standard adult cutoff values
- **BMI History**: Track and store BMI measurements over time with age tracking
- **Analytics**: Comprehensive statistics and trend analysis with age-specific insights
- **Profile Management**: Update user information and change passwords
- **Data Security**: Password hashing, input validation, and rate limiting

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **helmet** - Security headers
- **cors** - Cross-origin resource sharing
- **express-rate-limit** - Rate limiting

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd CRKBMITRACKER/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=crk_bmi_tracker
   DB_PORT=3306
   JWT_SECRET=your_super_secret_jwt_key
   JWT_EXPIRES_IN=7d
   PORT=3000
   NODE_ENV=development
   ```

4. **Set up the database**
   - Create a MySQL database named `crk_bmi_tracker`
   - Run the SQL schema from `database/schema.sql`

5. **Start the server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/verify` - Verify JWT token

### User Management
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile
- `PUT /api/user/change-password` - Change password
- `GET /api/user/dashboard` - Get user dashboard data
- `DELETE /api/user/account` - Delete user account

### BMI Tracking
- `POST /api/bmi/calculate` - Calculate and save BMI
- `GET /api/bmi/history` - Get BMI history with pagination
- `GET /api/bmi/recent` - Get recent BMI records
- `GET /api/bmi/statistics` - Get BMI statistics and analytics
- `GET /api/bmi/:id` - Get specific BMI record
- `DELETE /api/bmi/:id` - Delete BMI record

## Database Schema

### Users Table
```sql
CREATE TABLE Users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    middle_name VARCHAR(50) NULL,
    last_name VARCHAR(50) NOT NULL,
    suffix VARCHAR(10) NULL,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    dob DATE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### BMI_Results Table
```sql
CREATE TABLE BMI_Results (
    bmi_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    height_cm DECIMAL(5,2) NOT NULL,
    weight_kg DECIMAL(5,2) NOT NULL,
    bmi_value DECIMAL(5,2) NOT NULL,
    bmi_category VARCHAR(20) NOT NULL,
    age_at_measurement INT NOT NULL,
    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
);
```

## API Response Format

All API responses follow a consistent format:

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "field_name",
      "message": "Validation error message",
      "value": "invalid_value"
    }
  ]
}
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Validation Rules

### User Registration
- Username: 3-50 characters, alphanumeric and underscores only
- Password: Minimum 6 characters, must contain uppercase, lowercase, and number
- Email: Valid email format
- Names: Required, max 50 characters
- Gender: Must be 'Male', 'Female', or 'Other'
- Date of Birth: Valid date, age between 2-120 years (supports children and adults)

### BMI Calculation
- Height: 50-300 cm
- Weight: 20-500 kg

## Age-Based BMI Interpretation

The system provides age-appropriate BMI interpretation:

### Children and Teens (2-17 years)
BMI is interpreted using age and gender-specific percentiles:
- **Underweight**: Below 5th percentile
- **Normal**: 5th to less than 85th percentile
- **Overweight**: 85th to less than 95th percentile
- **Obese**: 95th percentile or above

### Adults (18+ years)
BMI is interpreted using standard cutoff values:
- **Underweight**: BMI < 18.5
- **Normal**: BMI 18.5 - 24.9
- **Overweight**: BMI 25.0 - 29.9
- **Obese**: BMI ≥ 30.0

### API Response Example
```json
{
  "success": true,
  "data": {
    "bmi_info": {
      "value": 22.5,
      "category": "Normal",
      "age_at_measurement": 15,
      "age_group": "child",
      "interpretation": {
        "category": "Normal",
        "description": "Your child's BMI is within the healthy range for their age and gender.",
        "percentile_info": "BMI: 22.5 (5th to 85th percentile)",
        "age_group": "child",
        "recommendations": [...]
      }
    }
  }
}
```

## Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Rate limiting (100 requests per 15 minutes)
- Input validation and sanitization
- SQL injection protection
- CORS configuration
- Security headers with Helmet

## Error Handling

The API includes comprehensive error handling for:
- Database connection errors
- Validation errors
- Authentication errors
- MySQL constraint violations
- JWT token errors

## Development

### Project Structure
```
backend/
├── config/
│   └── database.js          # Database configuration
├── database/
│   └── schema.sql           # Database schema
├── middleware/
│   ├── auth.js              # Authentication middleware
│   ├── validation.js        # Input validation
│   └── errorHandler.js      # Error handling
├── models/
│   ├── User.js              # User model
│   └── BMIResult.js         # BMI result model
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── user.js              # User management routes
│   └── bmi.js               # BMI tracking routes
├── utils/
│   └── bmiCalculator.js     # BMI calculation utilities
├── server.js                # Main server file
├── package.json             # Dependencies
└── README.md               # Documentation
```

### Environment Variables
- `DB_HOST` - Database host
- `DB_USER` - Database username
- `DB_PASSWORD` - Database password
- `DB_NAME` - Database name
- `DB_PORT` - Database port
- `JWT_SECRET` - JWT secret key
- `JWT_EXPIRES_IN` - JWT expiration time
- `PORT` - Server port
- `NODE_ENV` - Environment (development/production)

## Testing

Test the API endpoints using tools like Postman or curl:

```bash
# Health check
curl http://localhost:3000/health

# Register user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "Test123!",
    "email": "test@example.com",
    "first_name": "Test",
    "last_name": "User",
    "gender": "Male",
    "dob": "1990-01-01"
  }'
```

## Production Deployment

1. Set `NODE_ENV=production`
2. Use a strong JWT secret
3. Configure proper CORS origins
4. Set up SSL/HTTPS
5. Use a production database
6. Configure proper logging
7. Set up monitoring and backups

## License

This project is licensed under the ISC License.
