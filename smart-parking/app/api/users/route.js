import { NextResponse } from 'next/server';
import { query } from '../../../lib/db';

// READ: Fetch all users
export async function GET() {
  try {
    const res = await query('SELECT user_id, name, email, vehicle_plate FROM Users ORDER BY user_id DESC');
    return NextResponse.json(res.rows);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// CREATE: Register Driver & Instantly Park Them!
export async function POST(request) {
  try {
    const { name, email, vehicle_plate, slot_id } = await request.json();
    
    if (!name || !email || !vehicle_plate || !slot_id) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Step 1: Check if driver/plate already exists in history
    const existingDriver = await query(`SELECT user_id FROM Users WHERE vehicle_plate = ?`, [vehicle_plate]);
    let newUserId;

    if (existingDriver.rows.length > 0) {
        newUserId = existingDriver.rows[0].user_id; // Reuse historical profile
    } else {
        // Insert new driver record
        const sql = `INSERT INTO Users (name, email, vehicle_plate) VALUES (?, ?, ?)`;
        const userResult = await query(sql, [name, email, vehicle_plate]);
        newUserId = userResult.rows.insertId;
    }

    // Step 2: Instantly reserve the slot (This updates is_occupied to TRUE automatically)
    await query(`INSERT INTO Reservations (user_id, slot_id) VALUES (?, ?)`, [newUserId, slot_id]);
    
    return NextResponse.json({ success: true, message: "Driver Registered & Parked Successfully!" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE: Remove a user
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('id');

    if (!userId) {
       return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    await query(`DELETE FROM Users WHERE user_id = ?`, [userId]);
    return NextResponse.json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
