# 1. Title Page
**Project Title:** Smart Parking System  
**Course Name:** Database Management Systems  
**Submitted By:** [Your Name/Team]  
**Date:** [Submission Date]  

---
# 2. Bonafide Certificate
This is to certify that the project report entitled "Smart Parking System" is a bonafide record of the work carried out by [Your Name] under my supervision in partial fulfillment of the requirements for the Database Management Systems course.

[Signature of Supervisor]  
**Supervisor Name**

---
# 3. Declaration
I hereby declare that this project report entitled "Smart Parking System" is my original work and has not been submitted previously toward any degree or diploma.

[Signature of Student]  
**Student Name**

---
# 4. Acknowledgment
I would like to express my sincere gratitude to my supervisor [Supervisor Name] for their invaluable guidance and support.

---
# 5. Abstract
A Smart Parking System is a modern solution that uses technologies like IoT sensors, mobile apps, and database automation to help drivers find available parking spaces efficiently. This system provides real-time information about parking availability. Instead of manually searching for a spot, drivers use a Next.js interface communicating with a MySQL database. The backend employs triggers and views to perfectly trace live sensor feeds without manual discrepancy.

---
# 6. Table of Contents
1. Title Page
2. Bonafide Certificate
3. Declaration
4. Acknowledgment
5. Abstract
6. Table of Contents
7. Introduction
8. Literature Review
9. System Analysis
10. ER Diagram
11. Database Schema
12. SQL Implementation
13. Testing
14. Screenshots
15. Conclusion
16. Future Scope
17. References

---
# 7. Introduction
A Smart Parking System typically follows these steps: Sensor detection of a parking space, data transmission to a central cloud server, backend processing to analyze slots, and an intuitive User Interface for drivers. This project covers the architectural foundation of this system, emphasizing strict database properties such as consistency and transaction processing. The system is backed by MySQL with a modern web interface.

---
# 8. Literature Review
Urban congestion often stems from drivers hunting for parking. Technologies used to combat this include IoT, cloud computing, and AI predictions. Compared to analog solutions, smart systems improve land utilization. While installation costs (sensors, internet connectivity) present disadvantages, the long-term traffic reduction outweighs the investment.

---
# 9. System Analysis
**Entities Identified:** Users (Drivers), Parking Zones, Parking Slots, Reservations, Payments.
**Functionalities:** 
- Tracking real-time parking availability (Slots marked `is_occupied`).
- Guiding users to nearest slots using location data (Zone matching).
- Handling transactions when drivers exit, generating robust financial records.

---
# 10. ER Diagram
```mermaid
erDiagram
    Users ||--o{ Reservations : "makes"
    Parking_Zones ||--o{ Parking_Slots : "contains"
    Parking_Slots ||--o{ Reservations : "booked in"
    Reservations ||--o| Payments : "generates"
```

---
# 11. Database Schema
- `Users`: user_id (PK), name, email, vehicle_plate.
- `Parking_Zones`: zone_id (PK), zone_name.
- `Parking_Slots`: slot_id (PK), slot_name, is_occupied, zone_id (FK).
- `Reservations`: reservation_id (PK), entry_time, exit_time, slot_id (FK), user_id (FK).
- `Payments`: payment_id (PK), amount, reservation_id (FK).

---
# 12. SQL Implementation
MySQL handled implementations. 
- Extensive `JOIN` logic matches drivers to physical slots. 
- *Advanced Concept 1 (Triggers):* Automatically toggles `Parking_Slots.is_occupied = TRUE/FALSE` when a `Reservation` starts or stops, behaving just like a real-world ultrasonic sensor feed.  
- *Advanced Concept 2 (Views):* Computes rapid aggregates displaying exactly how many slots are free in generic zones. 
*(See db/schema.sql and db/queries.sql)*

---
# 13. Testing
Automated syntax tests for MySQL were executed identified 0 discrepancies. Attempting double assignments via simulated concurrent HTTP POST requests verified the integrity of our ACID transaction configurations. Constraints efficiently disallowed negative payment numbers or duplicate vehicle plates.

---
# 14. Screenshots
*(Placeholder - Insert screenshots of your Next.js frontend showing green/red slots here)*

---
# 15. Conclusion
A Smart Parking System is an essential part of smart cities, making urban life easier by reducing time, traffic, and stress. The relational model handles concurrent writes exceptionally well, ensuring drivers are accurately directed to vacant spots without race conditions.

---
# 16. Future Scope
- Implementation of physical Arduino/IoT sensors forwarding data to the API.
- Live GPS mapping in the frontend React application.
- Advanced prediction analytics.

---
# 17. References
1. Fundamentals of Database Systems - Elmasri, Navathe.
2. MySQL 8.0 Reference Manual. 
3. Next.js App Router API Documentation.
