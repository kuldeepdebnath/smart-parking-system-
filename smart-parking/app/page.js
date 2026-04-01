import { query } from '../lib/db';
import Link from 'next/link';

export const revalidate = 0;

async function fetchParkingData() {
  try {
    const zonesRes = await query(`
      SELECT pz.zone_name, ps.slot_id, ps.slot_name, ps.is_occupied, u.vehicle_plate
      FROM Parking_Zones pz
      JOIN Parking_Slots ps ON pz.zone_id = ps.zone_id
      LEFT JOIN Reservations r ON ps.slot_id = r.slot_id AND r.exit_time IS NULL
      LEFT JOIN Users u ON r.user_id = u.user_id
      ORDER BY pz.zone_name, ps.slot_name
    `);

    const zonesMap = {};
    zonesRes.rows.forEach(row => {
      if (!zonesMap[row.zone_name]) { zonesMap[row.zone_name] = []; }
      zonesMap[row.zone_name].push({
        id: row.slot_id,
        name: row.slot_name,
        isOccupied: row.is_occupied,
        plate: row.vehicle_plate
      });
    });

    const statsRes = await query('SELECT * FROM vw_available_slots_per_zone');
    const totalFree = statsRes.rows.reduce((sum, row) => sum + parseInt(row.total_free_slots, 10), 0);
    const totalSlots = zonesRes.rows.length;

    return { 
      zones: zonesMap, 
      stats: { free: totalFree, total: totalSlots, occupied: totalSlots - totalFree },
      isConnected: true
    };
  } catch (err) {
    console.error("No MySQL DB Connected yet. Falling back to Demo Mode.", err.message);
    return {
      zones: {
        'Zone A (Demo)': [
          { id: 1, name: 'A1', isOccupied: false },
          { id: 2, name: 'A2', isOccupied: true },
          { id: 3, name: 'A3', isOccupied: false },
        ],
        'Zone B (Demo)': [
          { id: 4, name: 'B1', isOccupied: true },
          { id: 5, name: 'B2', isOccupied: true },
        ]
      },
      stats: { free: 2, total: 5, occupied: 3 },
      isConnected: false
    };
  }
}

export default async function SmartParkingDashboard() {
  const { zones, stats, isConnected } = await fetchParkingData();

  return (
    <main className="container">
      <header>
        <h1>Smart Parking System</h1>
        <p className="subtitle">Real-time IoT Sensor Dashboard</p>
        <div style={{ marginTop: "1rem" }}>
            <Link href="/admin" style={{ color: "var(--accent)" }}>Go to Admin Panel &rarr;</Link>
        </div>
        {!isConnected && (
            <p style={{ color: "orange", marginTop: "1rem" }}>
                Starting in Offline Demo Mode. (Please configure lib/db.js and run schema.sql in MySQL to connect live)
            </p>
        )}
      </header>
      <section className="stats-panel">
        <div className="stat-box">
          <div className="stat-value">{stats.free}</div>
          <div className="stat-label">Available</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Slots</div>
        </div>
        <div className="stat-box">
          <div className="stat-value" style={{color: "var(--occupied)"}}>{stats.occupied}</div>
          <div className="stat-label">Occupied</div>
        </div>
      </section>
      <section>
        {Object.keys(zones).map(zoneName => (
          <div key={zoneName} className="zone-container">
            <h2 className="zone-title">{zoneName}</h2>
            <div className="slots-grid">
              {zones[zoneName].map(slot => (
                <div key={slot.id} className={`slot-card ${slot.isOccupied ? 'occupied' : 'available'}`}>
                  <div className="indicator-glow"></div>
                  <div className="slot-id">{slot.name}</div>
                  <div className="status-badge" style={{letterSpacing: "1px"}}>{slot.isOccupied ? (slot.plate || 'Occupied') : 'Free'}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
