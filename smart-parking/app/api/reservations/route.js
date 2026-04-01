import { NextResponse } from 'next/server';
import { query } from '../../../lib/db';

export async function GET() {
  try {
    const res = await query(`
      SELECT r.reservation_id, r.entry_time, u.name AS driver, ps.slot_name
      FROM Reservations r
      JOIN Users u ON r.user_id = u.user_id
      JOIN Parking_Slots ps ON r.slot_id = ps.slot_id
      WHERE r.exit_time IS NULL
      ORDER BY r.entry_time DESC
    `);
    return NextResponse.json(res.rows);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { reservation_id } = await request.json();
    if (!reservation_id) return NextResponse.json({ error: "Missing Reservation ID" }, { status: 400 });

    // Step 1: Record accurate exit time dynamically
    await query(`UPDATE Reservations SET exit_time = CURRENT_TIMESTAMP WHERE reservation_id = ?`, [reservation_id]);
    
    // Step 2: Use MySQL to calculate exact parked minutes
    const timeRes = await query(`SELECT TIMESTAMPDIFF(MINUTE, entry_time, exit_time) as minutes_parked FROM Reservations WHERE reservation_id = ?`, [reservation_id]);
    
    // Realistic standard pricing logic: $3 flat fee for 1st hour, $2 for every subsequent hour
    const minutes = timeRes.rows[0].minutes_parked || 0;
    const hours = Math.max(1, Math.ceil(minutes / 60)); // Minimum 1 hour charge
    const preciseFee = (3.00 + (Math.max(0, hours - 1) * 2.00)).toFixed(2);

    // Step 3: Insert computed amount rigidly linked to reservation
    await query(`INSERT INTO Payments (reservation_id, amount) VALUES (?, ?)`, [reservation_id, preciseFee]);

    return NextResponse.json({ success: true, message: `Checkout generated $${preciseFee} via automated duration logic.` });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// CREATE: Park a Car (Insert into Reservations)
export async function POST(request) {
  try {
    const { user_id, slot_id } = await request.json();
    if (!user_id || !slot_id) return NextResponse.json({ error: "Missing Driver or Slot" }, { status: 400 });

    await query(`INSERT INTO Reservations (user_id, slot_id) VALUES (?, ?)`, [user_id, slot_id]);
    // The MySQL trigger automatically sets is_occupied = TRUE
    
    return NextResponse.json({ success: true, message: "Car Parked Successfully!" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
