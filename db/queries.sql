-- ==========================================
-- Smart Parking System Query Implementation
-- DBMS: MySQL
-- ==========================================

-- 1. Simple SELECT with WHERE and ORDER BY
SELECT name, vehicle_plate 
FROM Users 
ORDER BY name ASC;

-- 2. GROUP BY and Aggregation
SELECT 
    reservation_id,
    SUM(amount) as total_paid
FROM Payments
GROUP BY reservation_id;

-- 3. INNER JOIN 
SELECT 
    u.name AS driver_name, 
    u.vehicle_plate, 
    ps.slot_name, 
    r.entry_time
FROM Reservations r
JOIN Users u ON r.user_id = u.user_id
JOIN Parking_Slots ps ON r.slot_id = ps.slot_id
WHERE r.exit_time IS NULL;

-- 4. LEFT JOIN 
SELECT 
    ps.slot_name, 
    ps.is_occupied,
    u.name AS parked_user_name
FROM Parking_Slots ps
LEFT JOIN Reservations r ON ps.slot_id = r.slot_id AND r.exit_time IS NULL
LEFT JOIN Users u ON r.user_id = u.user_id;

-- 5. SUBQUERY 
SELECT u.name, u.email
FROM Users u
WHERE u.user_id IN (
    SELECT r.user_id
    FROM Reservations r
    JOIN Payments p ON r.reservation_id = p.reservation_id
    WHERE p.amount > (SELECT AVG(amount) FROM Payments)
);

-- 6. Querying the View (Advanced Concept)
SELECT * FROM vw_available_slots_per_zone;

-- ==========================================
-- Stored Procedures / Functions (Advanced Concept 3)
-- ==========================================
-- MySQL Function to calculate duration of a parking session in hours

DELIMITER $$
CREATE FUNCTION get_parking_duration_hours(res_id INT) 
RETURNS DECIMAL(10,2) 
DETERMINISTIC
BEGIN
    DECLARE duration_hours DECIMAL(10,2);
    
    SELECT TIMESTAMPDIFF(MINUTE, entry_time, exit_time) / 60 INTO duration_hours
    FROM Reservations
    WHERE reservation_id = res_id AND exit_time IS NOT NULL;

    RETURN IFNULL(duration_hours, 0);
END$$
DELIMITER ;

-- SELECT get_parking_duration_hours(2) AS bob_duration;

-- ==========================================
-- Transactions & ACID Properties (Advanced Concept 4)
-- ==========================================

START TRANSACTION;

-- Step 1: Record Exit Time
UPDATE Reservations 
SET exit_time = CURRENT_TIMESTAMP 
WHERE reservation_id = 1;

-- Step 2: Insert Payment Record (Assuming 2 hours * 2.50 = 5.00)
INSERT INTO Payments (reservation_id, amount)
VALUES (1, 5.00);

-- Due to the Trigger on Reservations, Slot A5 is automatically marked as available!
COMMIT;
