import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  uri: "mysql://root:root@localhost:3306/smartparking",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export async function query(text, params) {
  try {
    // MySQL returns [rows, fields]
    const [rows] = await pool.query(text, params);
    
    // Wrap to simulate existing pg adapter properties for app/page.js
    return { rows };
  } catch (error) {
    console.error("Database Query Error: ", error);
    throw error;
  }
}
