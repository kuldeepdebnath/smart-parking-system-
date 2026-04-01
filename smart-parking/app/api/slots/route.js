import { NextResponse } from 'next/server';
import { query } from '../../../lib/db';

export async function GET() {
  try {
    const res = await query('SELECT slot_id, slot_name FROM Parking_Slots WHERE is_occupied = FALSE ORDER BY slot_name');
    return NextResponse.json(res.rows);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
