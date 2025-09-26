const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

/**
 * Database Setup Script for CRK BMI Tracker
 * This script creates the database and tables if they don't exist
 */

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  port: process.env.DB_PORT || 3306,
  multipleStatements: true
};

async function setupDatabase() {
  let connection;
  
  try {
    console.log('🔧 Setting up CRK BMI Tracker database...');
    
    // Connect to MySQL server (without specifying database)
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL server');
    
    // Read and execute schema file
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('📄 Executing database schema...');
    
    // Split schema into individual statements and execute them one by one
    const statements = schema
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    for (const statement of statements) {
      if (statement.trim()) {
        await connection.query(statement);
      }
    }
    console.log('✅ Database schema executed successfully');
    
    // Test connection to the new database
    await connection.end();
    
    const dbConfigWithDB = {
      ...dbConfig,
      database: process.env.DB_NAME || 'crk_bmi_tracker'
    };
    
    connection = await mysql.createConnection(dbConfigWithDB);
    console.log('✅ Connected to CRK BMI Tracker database');
    
    // Verify tables were created
    const [tables] = await connection.query('SHOW TABLES');
    console.log('📊 Created tables:', tables.map(table => Object.values(table)[0]));
    
    // Check if sample data was inserted
    const [users] = await connection.query('SELECT COUNT(*) as count FROM Users');
    const [bmiResults] = await connection.query('SELECT COUNT(*) as count FROM BMI_Results');
    
    console.log(`👥 Users table: ${users[0].count} records`);
    console.log(`📈 BMI_Results table: ${bmiResults[0].count} records`);
    
    console.log('\n🎉 Database setup completed successfully!');
    console.log('\n📋 Next steps:');
    console.log('1. Start the server: npm run dev');
    console.log('2. Test the API: http://localhost:3000/health');
    console.log('3. View API docs: http://localhost:3000/api');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('\n💡 Check your database credentials in .env file');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Make sure MySQL server is running');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('\n💡 Database does not exist. The script will create it.');
    }
    
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run setup if this script is executed directly
if (require.main === module) {
  setupDatabase();
}

module.exports = { setupDatabase };
