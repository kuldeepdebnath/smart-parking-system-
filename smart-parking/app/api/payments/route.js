import { NextResponse } from 'next/server';
import { query } from '../../../lib/db';

export async function GET() {
  try {
    const res = await query('SELECT SUM(amount) as total_revenue FROM Payments');
    const total = parseFloat(res.rows[0].total_revenue) || 0;
    return NextResponse.json({ total: total.toFixed(2) });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
