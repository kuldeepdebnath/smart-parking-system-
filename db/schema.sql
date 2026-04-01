-- ==========================================
-- Smart Parking System Database Schema
-- DBMS: MySQL
-- ==========================================

-- 1. Users Table (Drivers using the app)
CREATE TABLE Users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    vehicle_plate VARCHAR(20) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Parking Zones Table (e.g., Level 1, Outdoor, Mall East)
CREATE TABLE Parking_Zones (
    zone_id INT AUTO_INCREMENT PRIMARY KEY,
    zone_name VARCHAR(50) NOT NULL UNIQUE
);

-- 3. Parking Slots Table (Individual sensor-equipped slots like A5)
CREATE TABLE Parking_Slots (
    slot_id INT AUTO_INCREMENT PRIMARY KEY,
    zone_id INT NOT NULL,
    slot_name VARCHAR(10) NOT NULL UNIQUE,
    is_occupied BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (zone_id) REFERENCES Parking_Zones(zone_id) ON DELETE CASCADE
);

-- 4. Reservations Table (Active or past parking sessions)
CREATE TABLE Reservations (
    reservation_id INT AUTO_INCREMENT PRIMARY KEY,
    slot_id INT NOT NULL,
    user_id INT NOT NULL,
    entry_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    exit_time TIMESTAMP NULL,
    FOREIGN KEY (slot_id) REFERENCES Parking_Slots(slot_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
);

-- 5. Payments Table 
CREATE TABLE Payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    reservation_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL CHECK (amount >= 0),
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (reservation_id) REFERENCES Reservations(reservation_id) ON DELETE CASCADE
);

-- ==========================================
-- Triggers (Advanced Concept 1: Sensor Automation)
-- ==========================================
-- When a driver creates a reservation (enters), the slot is automatically marked as occupied.
-- When exit_time is updated, the slot is marked as available.

DELIMITER $$
CREATE TRIGGER trg_update_slot_status_insert
AFTER INSERT ON Reservations
FOR EACH ROW
BEGIN
    UPDATE Parking_Slots SET is_occupied = TRUE WHERE slot_id = NEW.slot_id;
END$$

CREATE TRIGGER trg_update_slot_status_update
AFTER UPDATE ON Reservations
FOR EACH ROW
BEGIN
    IF NEW.exit_time IS NOT NULL THEN
        UPDATE Parking_Slots SET is_occupied = FALSE WHERE slot_id = NEW.slot_id;
    END IF;
END$$
DELIMITER ;

-- ==========================================
-- Views (Advanced Concept 2: Real-time Analytics)
-- ==========================================
-- A view to instantly see how many slots are free in each zone
CREATE OR REPLACE VIEW vw_available_slots_per_zone AS
SELECT 
    pz.zone_name, 
    COUNT(ps.slot_id) AS total_free_slots
FROM Parking_Zones pz
JOIN Parking_Slots ps ON pz.zone_id = ps.zone_id
WHERE ps.is_occupied = FALSE
GROUP BY pz.zone_name;

-- ==========================================
-- Sample Data Insertion
-- ==========================================

INSERT INTO Users (name, email, vehicle_plate) VALUES 
('Alice Smith', 'alice@smartpark.com', 'XYZ 1234'),
('Bob Johnson', 'bob@smartpark.com', 'ABC 9876'),
('Charlie Brown', 'charlie@smartpark.com', 'DEF 5555');

INSERT INTO Parking_Zones (zone_name) VALUES 
('Zone A (Ground Floor)'), 
('Zone B (Basement 1)');

INSERT INTO Parking_Slots (zone_id, slot_name, is_occupied) VALUES 
(1, 'A1', FALSE), (1, 'A2', FALSE), (1, 'A3', FALSE), (1, 'A4', FALSE), (1, 'A5', FALSE),
(2, 'B1', FALSE), (2, 'B2', FALSE), (2, 'B3', FALSE);

-- Simulate Alice parking into Slot A5 right now (This triggers the UPDATE on Parking_Slots)
INSERT INTO Reservations (slot_id, user_id) VALUES (5, 1);
-- Simulate Bob parking into Slot B1
INSERT INTO Reservations (slot_id, user_id) VALUES (6, 2);

-- Simulate Bob leaving and paying
UPDATE Reservations SET exit_time = CURRENT_TIMESTAMP WHERE reservation_id = 2;
INSERT INTO Payments (reservation_id, amount) VALUES (2, 5.50);
