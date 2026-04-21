import bcrypt from 'bcryptjs';
import { pool } from '../config/database.js';
import dotenv from 'dotenv';

dotenv.config();

async function seedAdmin() {
  const email = 'katakgendong@gmail.com';
  const password = 'admin123';
  const name = 'Administrator';

  try {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const client = await pool.connect();
    try {
      const checkUser = await client.query('SELECT * FROM users WHERE email = $1', [email]);
      
      if (checkUser.rows.length > 0) {
        console.log('⚠️ Admin user already exists. Updating password...');
        await client.query(
          'UPDATE users SET password_hash = $1, name = $2 WHERE email = $3',
          [passwordHash, name, email]
        );
      } else {
        await client.query(
          'INSERT INTO users (email, password_hash, name) VALUES ($1, $2, $3)',
          [email, passwordHash, name]
        );
        console.log('✅ Admin user created successfully');
      }
      
      console.log('Email: katakgendong@gmail.com');
      console.log('Password: admin123');
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('❌ Error seeding admin:', err);
  } finally {
    await pool.end();
  }
}

seedAdmin();
