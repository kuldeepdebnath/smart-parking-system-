# 🚗 Smart Parking System 

An end-to-end, IoT-simulation Smart Parking Platform built for modern database management. The system provides real-time sensor visualization for drivers via Next.js and a comprehensive **Admin Dashboard** for controlling parking zones, processing checkouts, tracking revenue, and securely monitoring database infrastructure.

## 🌟 Features
* **Real-Time Visual Dashboard**: Renderings of parking slots physically mapping available space against assigned historical tags.
* **SQL Automation**: Powerful backend `Triggers` handle instantaneous data mutation when reservations hit the ledger.
* **Dynamic Analytics**: Utilizes MySQL `Views` and mathematical `Transactions` to measure granular duration intervals and live calculate real-money Gross Revenue over time.
* **CRUD Engine**: A seamless Admin panel mapping `Next.js Server API` directly into core SQL databases without reliance on abstracted ORMs.
* **Upsert Validation**: Smooth insertion handlers eliminating the hassle of raw duplication errors via `UNIQUE` primary key constraints and logical history checks.

## 🛠 Tech Stack
**Frontend:**
- [Next.js (App Router)](https://nextjs.org/)
- React Server & Client Components
- Vanilla CSS (Dark Mode Precision UI)

**Backend & Database:**
- Node.js APIs
- **MySQL 8.0** 
- `mysql2/promise` DB Adapter

## 🚀 Installation & Setup

### 1. Database Configuration
1. Open your MySQL Client (e.g., MySQL Workbench or XAMPP).
2. Create the database: `CREATE DATABASE smartparking;`
3. Execute the `d:\db_Project\db\schema.sql` completely to build all tables, insert mock data, and securely define Triggers/Views.
4. If you have a custom MySQL root password, update `uri` to `mysql://root:YOUR_PASSWORD@localhost:3306/smartparking` inside `smart-parking/lib/db.js`.

### 2. Application Server
Navigate into the frontend project root:
```bash
cd smart-parking
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

## 📂 Project Structure
- **/db**: Contains pristine vanilla SQL initialization files detailing explicit strict database principles.
- **/smart-parking**: The isolated Next.js frontend and Server API route files.
- **/smart-parking/app/admin**: The core engine driving Create, Read, Update, Delete queries dynamically.
- **/smart-parking/lib/db.js**: The MySQL connector binding Node.js to your local relational databases safely.

---
_A comprehensive academic `Project_Report.md` detailing literature review, ACID properties mappings, and testing results is included in this repository's root architecture._
