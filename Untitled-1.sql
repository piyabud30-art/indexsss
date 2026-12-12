-- =====================================================
-- Pharmacy Management System (MySQL 8.0.16+)
-- Built from the Data Dictionary + Entity/Attribute PDFs
-- =====================================================

DROP DATABASE IF EXISTS pharmacy_db;
CREATE DATABASE pharmacy_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pharmacy_db;

-- ---------- CUSTOMER ----------
CREATE TABLE CUSTOMER (
    customer_id INT AUTO_INCREMENT NOT NULL,
    first_name  VARCHAR(50) NOT NULL,
    last_name   VARCHAR(50) NOT NULL,
    phone       VARCHAR(15) NOT NULL,
    birth_date  DATE NULL,                 -- age is derived, not stored
    PRIMARY KEY (customer_id)
);

-- Multivalued attribute "allergy" -> its own table
CREATE TABLE CUSTOMER_ALLERGY (
    customer_id  INT NOT NULL,
    allergy_drug VARCHAR(100) NOT NULL,
    PRIMARY KEY (customer_id, allergy_drug),
    FOREIGN KEY (customer_id) REFERENCES CUSTOMER(customer_id)
);

-- ---------- PHARMACIST ----------
CREATE TABLE PHARMACIST (
    pharmacist_id INT AUTO_INCREMENT NOT NULL,
    full_name     VARCHAR(100) NOT NULL,
    license_no    VARCHAR(20) NOT NULL UNIQUE,
    phone         VARCHAR(15) NULL,
    PRIMARY KEY (pharmacist_id)
);

-- ---------- DRUG ----------
CREATE TABLE DRUG (
    drug_id       INT AUTO_INCREMENT NOT NULL,
    generic_name  VARCHAR(100) NOT NULL,
    trade_name    VARCHAR(100) NULL,
    dosage_form   VARCHAR(30)  NOT NULL,
    strength      VARCHAR(30)  NULL,
    unit_price    DECIMAL(10,2) NOT NULL CHECK (unit_price >= 0),
    reorder_level INT NOT NULL DEFAULT 0 CHECK (reorder_level >= 0),
    requires_rx   BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (drug_id)
);

-- ---------- DRUG_BATCH ----------
CREATE TABLE DRUG_BATCH (
    batch_id     INT AUTO_INCREMENT NOT NULL,
    drug_id      INT NOT NULL,
    lot_no       VARCHAR(30) NOT NULL,
    expiry_date  DATE NOT NULL,
    qty_received INT NOT NULL CHECK (qty_received > 0),
    qty_on_hand  INT NOT NULL,
    cost_price   DECIMAL(10,2) NOT NULL CHECK (cost_price >= 0),
    PRIMARY KEY (batch_id),
    UNIQUE (drug_id, lot_no),
    FOREIGN KEY (drug_id) REFERENCES DRUG(drug_id),
    CHECK (qty_on_hand >= 0 AND qty_on_hand <= qty_received)
);

-- ---------- PRESCRIPTION ----------
CREATE TABLE PRESCRIPTION (
    prescription_id INT AUTO_INCREMENT NOT NULL,
    customer_id     INT NOT NULL,
    pharmacist_id   INT NOT NULL,
    rx_date         DATE NOT NULL,
    doctor_name     VARCHAR(100) NOT NULL,
    hospital        VARCHAR(100) NULL,
    PRIMARY KEY (prescription_id),
    FOREIGN KEY (customer_id)   REFERENCES CUSTOMER(customer_id),
    FOREIGN KEY (pharmacist_id) REFERENCES PHARMACIST(pharmacist_id)
);

-- Weak entity: PK = (prescription_id, line_no)
CREATE TABLE PRESCRIPTION_ITEM (
    prescription_id    INT NOT NULL,
    line_no            INT NOT NULL,
    drug_id            INT NOT NULL,
    quantity           INT NOT NULL CHECK (quantity > 0),
    dosage_instruction VARCHAR(255) NULL,
    dispensed_qty      INT NOT NULL DEFAULT 0,
    PRIMARY KEY (prescription_id, line_no),
    FOREIGN KEY (prescription_id) REFERENCES PRESCRIPTION(prescription_id)
        ON DELETE CASCADE,
    FOREIGN KEY (drug_id) REFERENCES DRUG(drug_id),
    CHECK (dispensed_qty BETWEEN 0 AND quantity)
);

-- ---------- SALE ----------
CREATE TABLE SALE (
    sale_id         INT AUTO_INCREMENT NOT NULL,
    sale_date       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    payment_method  VARCHAR(20) NOT NULL,
    pharmacist_id   INT NOT NULL,
    customer_id     INT NULL,      -- NULL = walk-in, unregistered customer
    prescription_id INT NULL,      -- NULL = sold without prescription
    PRIMARY KEY (sale_id),
    FOREIGN KEY (pharmacist_id)   REFERENCES PHARMACIST(pharmacist_id),
    FOREIGN KEY (customer_id)     REFERENCES CUSTOMER(customer_id),
    FOREIGN KEY (prescription_id) REFERENCES PRESCRIPTION(prescription_id)
);

-- Weak entity: PK = (sale_id, line_no)
CREATE TABLE SALE_ITEM (
    sale_id    INT NOT NULL,
    line_no    INT NOT NULL,
    batch_id   INT NOT NULL,
    quantity   INT NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL CHECK (unit_price >= 0),
    PRIMARY KEY (sale_id, line_no),
    FOREIGN KEY (sale_id)  REFERENCES SALE(sale_id) ON DELETE CASCADE,
    FOREIGN KEY (batch_id) REFERENCES DRUG_BATCH(batch_id)
);

-- ---------- Derived attributes as views ----------
CREATE VIEW v_customer_age AS
SELECT customer_id, first_name, last_name, birth_date,
       TIMESTAMPDIFF(YEAR, birth_date, CURDATE()) AS age
FROM CUSTOMER;

CREATE VIEW v_sale_total AS
SELECT s.sale_id, s.sale_date, s.payment_method,
       COALESCE(SUM(si.quantity * si.unit_price), 0) AS total_amount
FROM SALE s
LEFT JOIN SALE_ITEM si ON si.sale_id = s.sale_id
GROUP BY s.sale_id, s.sale_date, s.payment_method;

-- =====================================================
-- SAMPLE DATA
-- =====================================================
INSERT INTO CUSTOMER (first_name, last_name, phone, birth_date) VALUES
('Somchai', 'Jaidee',  '0811111111', '1985-04-12'),
('Malee',   'Sukjai',  '0822222222', '1992-09-30'),
('Anan',    'Rakdee',  '0833333333', NULL);

INSERT INTO CUSTOMER_ALLERGY VALUES (1, 'Penicillin'), (1, 'Aspirin'), (2, 'Sulfa');

INSERT INTO PHARMACIST (full_name, license_no, phone) VALUES
('Pimchanok Wongsa', 'PH-10001', '0899999991'),
('Krit Thongdee',    'PH-10002', NULL);

INSERT INTO DRUG (generic_name, trade_name, dosage_form, strength, unit_price, reorder_level, requires_rx) VALUES
('Paracetamol',  'Sara',      'Tablet', '500 mg', 2.00, 100, FALSE),
('Amoxicillin',  'Amoxil',    'Capsule','500 mg', 5.50, 50,  TRUE),
('Cetirizine',   'Zyrtec',    'Tablet', '10 mg',  4.00, 30,  FALSE);

INSERT INTO DRUG_BATCH (drug_id, lot_no, expiry_date, qty_received, qty_on_hand, cost_price) VALUES
(1, 'L001', '2027-03-31', 500, 500, 1.00),
(1, 'L002', '2027-12-31', 500, 500, 1.10),
(2, 'L101', '2027-01-31', 200, 200, 3.00),
(3, 'L201', '2026-12-15', 100, 100, 2.00);

INSERT INTO PRESCRIPTION (customer_id, pharmacist_id, rx_date, doctor_name, hospital) VALUES
(2, 1, '2026-11-01', 'Dr. Wichai', 'Bangkok General Hospital');

INSERT INTO PRESCRIPTION_ITEM (prescription_id, line_no, drug_id, quantity, dosage_instruction, dispensed_qty) VALUES
(1, 1, 2, 21, '1 capsule 3 times a day after meals', 0);

-- Sale 1: prescription sale (FEFO: earliest expiry batch is used)
INSERT INTO SALE (payment_method, pharmacist_id, customer_id, prescription_id)
VALUES ('Cash', 1, 2, 1);
INSERT INTO SALE_ITEM VALUES (1, 1, 3, 21, 5.50);
UPDATE DRUG_BATCH SET qty_on_hand = qty_on_hand - 21 WHERE batch_id = 3;
UPDATE PRESCRIPTION_ITEM SET dispensed_qty = 21 WHERE prescription_id = 1 AND line_no = 1;

-- Sale 2: walk-in customer, no prescription
INSERT INTO SALE (payment_method, pharmacist_id) VALUES ('Transfer', 2);
INSERT INTO SALE_ITEM VALUES (2, 1, 1, 10, 2.00), (2, 2, 4, 2, 4.00);
UPDATE DRUG_BATCH SET qty_on_hand = qty_on_hand - 10 WHERE batch_id = 1;
UPDATE DRUG_BATCH SET qty_on_hand = qty_on_hand - 2  WHERE batch_id = 4;

-- =====================================================
-- USEFUL QUERIES
-- =====================================================

-- 1) Sale totals (derived total_amount)
SELECT * FROM v_sale_total;

-- 2) FEFO: which batch to pick first for a drug (earliest expiry that has stock)
SELECT batch_id, lot_no, expiry_date, qty_on_hand
FROM DRUG_BATCH
WHERE drug_id = 1 AND qty_on_hand > 0 AND expiry_date > CURDATE()
ORDER BY expiry_date ASC
LIMIT 1;

-- 3) Low-stock alert (total stock <= reorder_level)
SELECT d.drug_id, d.generic_name, d.reorder_level,
       COALESCE(SUM(b.qty_on_hand), 0) AS total_stock
FROM DRUG d
LEFT JOIN DRUG_BATCH b ON b.drug_id = d.drug_id AND b.expiry_date > CURDATE()
GROUP BY d.drug_id, d.generic_name, d.reorder_level
HAVING total_stock <= d.reorder_level;

-- 4) Batches expiring within 90 days
SELECT d.generic_name, b.lot_no, b.expiry_date, b.qty_on_hand
FROM DRUG_BATCH b JOIN DRUG d ON d.drug_id = b.drug_id
WHERE b.expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 90 DAY)
  AND b.qty_on_hand > 0
ORDER BY b.expiry_date;

-- 5) Allergy check: does a customer's prescription include a drug they are allergic to?
SELECT p.prescription_id, c.first_name, d.generic_name
FROM PRESCRIPTION p
JOIN CUSTOMER c           ON c.customer_id = p.customer_id
JOIN PRESCRIPTION_ITEM pi ON pi.prescription_id = p.prescription_id
JOIN DRUG d               ON d.drug_id = pi.drug_id
JOIN CUSTOMER_ALLERGY a   ON a.customer_id = c.customer_id
                         AND a.allergy_drug = d.generic_name;

-- 6) Profit per sale line (unit_price - cost_price)
SELECT si.sale_id, d.generic_name, si.quantity,
       (si.unit_price - b.cost_price) * si.quantity AS profit
FROM SALE_ITEM si
JOIN DRUG_BATCH b ON b.batch_id = si.batch_id
JOIN DRUG d       ON d.drug_id = b.drug_id;5