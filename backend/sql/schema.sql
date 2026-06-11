CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(32) PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(50) DEFAULT NULL,
  role ENUM('client', 'manager', 'admin') NOT NULL DEFAULT 'client',
  telegram_chat_id VARCHAR(50) DEFAULT NULL,
  created_at DATETIME(3) NOT NULL,
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_telegram (telegram_chat_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cars (
  id VARCHAR(32) PRIMARY KEY,
  brand VARCHAR(100) NOT NULL,
  model VARCHAR(100) NOT NULL,
  year INT NOT NULL,
  price INT NOT NULL,
  mileage INT NOT NULL,
  fuel VARCHAR(50) NOT NULL,
  transmission VARCHAR(50) NOT NULL,
  color VARCHAR(50) NOT NULL,
  engine_volume VARCHAR(20) DEFAULT NULL,
  vin VARCHAR(50) DEFAULT NULL,
  description TEXT,
  status ENUM('available', 'sold', 'reserved') NOT NULL DEFAULT 'available',
  created_at DATETIME(3) NOT NULL,
  KEY idx_cars_status (status),
  KEY idx_cars_brand (brand),
  KEY idx_cars_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS car_images (
  id VARCHAR(32) PRIMARY KEY,
  car_id VARCHAR(32) NOT NULL,
  path VARCHAR(500) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  KEY idx_car_images_car (car_id),
  CONSTRAINT fk_car_images_car FOREIGN KEY (car_id) REFERENCES cars (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS applications (
  id VARCHAR(32) PRIMARY KEY,
  car_id VARCHAR(32) NOT NULL,
  user_id VARCHAR(32) DEFAULT NULL,
  guest_name VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  email VARCHAR(255) NOT NULL,
  comment TEXT DEFAULT NULL,
  status ENUM('new', 'in_progress', 'completed', 'rejected') NOT NULL DEFAULT 'new',
  manager_note TEXT DEFAULT NULL,
  created_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  KEY idx_applications_status (status),
  KEY idx_applications_user (user_id),
  KEY idx_applications_car (car_id),
  KEY idx_applications_created (created_at),
  CONSTRAINT fk_applications_car FOREIGN KEY (car_id) REFERENCES cars (id) ON DELETE CASCADE,
  CONSTRAINT fk_applications_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
