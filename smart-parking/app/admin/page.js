"use client";
import { useState, useEffect } from "react";
import Link from 'next/link';

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [freeSlots, setFreeSlots] = useState([]);
  
  const [driverForm, setDriverForm] = useState({ name: "", email: "", vehicle_plate: "", slot_id: "" });
  
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    fetchUsers();
    fetchReservations();
    fetchFreeSlots();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users');
      if (res.ok) setUsers(await res.json());
    } catch (e) { console.error(e); }
  };

  const fetchReservations = async () => {
    try {
      const res = await fetch('/api/reservations');
      if (res.ok) setReservations(await res.json());
    } catch (e) { console.error(e); }
  };

  const fetchFreeSlots = async () => {
    try {
      const res = await fetch('/api/slots');
      if (res.ok) setFreeSlots(await res.json());
    } catch (e) { console.error(e); }
  };

  // 1. Register & Park
  const handleCreateAndPark = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(driverForm)
      });
      const data = await res.json();
      if (data.success) {
        setStatusMsg("Success! Driver Registered and Assigned to Slot.");
        setDriverForm({ name: "", email: "", vehicle_plate: "", slot_id: "" });
        fetchUsers();
        fetchReservations();
        fetchFreeSlots(); // Refresh free slots!
      } else {
        setStatusMsg("Operation Failed: " + data.error);
      }
    } catch (e) { setStatusMsg("Network Error"); }
  };

  const handleCheckout = async (reservation_id) => {
    try {
      const res = await fetch('/api/reservations', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reservation_id })
      });
      const data = await res.json();
      if (data.success) {
        setStatusMsg(data.message);
        fetchReservations();
        fetchFreeSlots();
      }
    } catch(e) { console.error(e); }
  };

  return (
    <main className="container">
      <header>
        <h1>Smart Parking Admin</h1>
        <p className="subtitle">Database Management Backend Interface</p>
        <div style={{ marginTop: "1rem" }}><Link href="/" style={{ color: "var(--accent)" }}>&larr; Back to Dashboard</Link></div>
      </header>

      {statusMsg && (
        <div style={{ background: "rgba(0,229,255,0.1)", border: "1px solid var(--accent)", padding: "1rem", borderRadius: "8px", marginBottom: "2rem" }}>
          {statusMsg}
        </div>
      )}

      {/* ADMIN CONTROLS GRID */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "2rem", marginBottom: "2rem" }}>
        
        {/* Unified Registration & Parking Form */}
        <div style={{ background: "var(--panel-bg)", padding: "2rem", borderRadius: "12px", border: "1px solid var(--border)" }}>
          <h2 style={{ marginBottom: "1rem" }}>Register Driver & Assign Slot</h2>
          <form onSubmit={handleCreateAndPark} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <input required type="text" placeholder="Driver Name" value={driverForm.name} onChange={e => setDriverForm({...driverForm, name: e.target.value})} />
            <input required type="tel" placeholder="Phone Number" value={driverForm.email} onChange={e => setDriverForm({...driverForm, email: e.target.value})} />
            <input required type="text" placeholder="License Plate (e.g. ABC 123)" value={driverForm.vehicle_plate} onChange={e => setDriverForm({...driverForm, vehicle_plate: e.target.value})} />
            <select required value={driverForm.slot_id} onChange={e => setDriverForm({...driverForm, slot_id: e.target.value})} style={{ padding: "0.8rem", borderRadius: "8px", background: "#121212", color: "white", border: "1px solid var(--border)" }}>
                <option value="">-- Select Free Parking Slot --</option>
                {freeSlots.map(s => <option key={s.slot_id} value={s.slot_id}>{s.slot_name}</option>)}
            </select>
            <button type="submit" style={{ gridColumn: "span 2", background: "var(--accent)", color: "black", fontWeight: "bold" }}>Submit Registration Details & Park Vehicle</button>
          </form>
        </div>

      </div>

      <div style={{ background: "var(--panel-bg)", padding: "2rem", borderRadius: "12px", border: "1px solid var(--border)" }}>
        <h2 style={{ marginBottom: "1.5rem", color: "var(--available)" }}>Active Parked Cars (Read)</h2>
        <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)" }}>
              <th style={{ padding: "0.5rem 0" }}>Slot</th><th>Driver</th><th>Time In</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map(res => (
              <tr key={res.reservation_id} style={{ borderBottom: "1px solid #333" }}>
                <td style={{ padding: "1rem 0" }}>{res.slot_name}</td><td>{res.driver}</td><td>{new Date(res.entry_time).toLocaleTimeString()}</td>
                <td><button onClick={() => handleCheckout(res.reservation_id)} style={{ padding: "0.4rem 0.8rem", fontSize: "0.8rem" }}>Checkout (Update)</button></td>
              </tr>
            ))}
            {reservations.length === 0 && <tr><td colSpan="4" style={{ paddingTop: "1rem", color: "#888" }}>No cars actively parked.</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}
