import { Injectable, Inject, OnModuleInit } from '@nestjs/common';
import type { Pool } from 'mysql2/promise';
import * as argon2 from 'argon2';
export const DATABASE_POOL = 'DATABASE_POOL';

@Injectable()
export class DatabaseService implements OnModuleInit {
  constructor(@Inject(DATABASE_POOL) private readonly pool: any) {}

  async onModuleInit() {
    console.log('[DATABASE] Connecting to MySQL and validating schema...');
    try {
      // Test connection
      const connection = await this.pool.getConnection();
      console.log('[DATABASE] Successfully connected to MySQL database.');
      connection.release();

      // Seed tables
      await this.seedDatabase();
    } catch (err) {
      console.error('[DATABASE] Error connecting to database or seeding:', err);
    }
  }

  private async seedDatabase() {
    console.log('[DATABASE] Checking seeding state...');

    // 0. Create notifications and renewal_alerts tables if not exist
    try {
      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS notifications (
            id VARCHAR(36) NOT NULL,
            user_id VARCHAR(36) DEFAULT NULL,
            title VARCHAR(255) NOT NULL,
            message TEXT NOT NULL,
            type VARCHAR(50) NOT NULL,
            is_read BOOLEAN NOT NULL DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
      `);
      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS renewal_alerts (
            id VARCHAR(36) NOT NULL,
            vehicle_id VARCHAR(36) NOT NULL,
            alert_type VARCHAR(50) NOT NULL,
            alert_date DATE NOT NULL,
            status VARCHAR(20) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
      `);
      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS generated_reports (
            id VARCHAR(36) NOT NULL,
            report_name VARCHAR(255) NOT NULL,
            report_type VARCHAR(50) NOT NULL,
            generated_by VARCHAR(100) DEFAULT NULL,
            file_path VARCHAR(512) DEFAULT NULL,
            generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
      `);
    } catch (err) {
      console.error('[DATABASE] Error creating notifications, renewal_alerts, or generated_reports tables:', err);
    }

    // 0. Alter table self-healing for is_deleted column
    try {
      const [columns] = await this.pool.query("SHOW COLUMNS FROM vehicles LIKE 'is_deleted'");
      if ((columns as any[]).length === 0) {
        console.log('[DATABASE] Adding is_deleted column to vehicles table...');
        await this.pool.query('ALTER TABLE vehicles ADD COLUMN is_deleted BOOLEAN NOT NULL DEFAULT FALSE');
      }
    } catch (err) {
      console.error('[DATABASE] Error altering vehicles table for is_deleted:', err);
    }

    try {
      const [columns] = await this.pool.query("SHOW COLUMNS FROM vehicles LIKE 'remarks'");
      if ((columns as any[]).length === 0) {
        console.log('[DATABASE] Adding remarks column to vehicles table...');
        await this.pool.query('ALTER TABLE vehicles ADD COLUMN remarks TEXT DEFAULT NULL');
      }
    } catch (err) {
      console.error('[DATABASE] Error altering vehicles table for remarks:', err);
    }

    // Alter table self-healing for new vehicle general details & tax details columns
    const columnsToAdd = [
      { name: 'class', definition: 'VARCHAR(100) DEFAULT NULL' },
      { name: 'make', definition: 'VARCHAR(150) DEFAULT NULL' },
      { name: 'model_year', definition: 'INT DEFAULT NULL' },
      { name: 'cylinder', definition: 'INT DEFAULT NULL' },
      { name: 'hp', definition: 'INT DEFAULT NULL' },
      { name: 'rlw', definition: 'DECIMAL(10,2) DEFAULT NULL' },
      { name: 'uw', definition: 'DECIMAL(10,2) DEFAULT NULL' },
      { name: 'plw', definition: 'DECIMAL(10,2) DEFAULT NULL' },
      { name: 'sc_ind', definition: 'INT DEFAULT NULL' },
      { name: 'tax_upto_date', definition: 'DATE DEFAULT NULL' },
      { name: 'tax_paid_date', definition: 'DATE DEFAULT NULL' },
      { name: 'tax_amount', definition: 'DECIMAL(12,2) DEFAULT NULL' },
      { name: 'tax_receipt_no', definition: 'VARCHAR(100) DEFAULT NULL' },
      { name: 'tax_penalty', definition: 'DECIMAL(12,2) DEFAULT NULL' },
      { name: 'tax_interest', definition: 'DECIMAL(12,2) DEFAULT NULL' },
      { name: 'tax_type', definition: "ENUM('YEARLY','HALF_YEARLY') DEFAULT NULL" },
    ];

    for (const col of columnsToAdd) {
      try {
        const [rows] = await this.pool.query(`SHOW COLUMNS FROM vehicles LIKE '${col.name}'`);
        if ((rows as any[]).length === 0) {
          console.log(`[DATABASE] Adding column ${col.name} to vehicles table...`);
          await this.pool.query(`ALTER TABLE vehicles ADD COLUMN ${col.name} ${col.definition}`);
        }
      } catch (err) {
        console.error(`[DATABASE] Error adding column ${col.name} to vehicles:`, err);
      }
    }

    // 1. Seed Roles
    const [roles] = await this.pool.query('SELECT COUNT(*) as count FROM roles');
    if ((roles as any)[0].count === 0) {
      console.log('[DATABASE] Seeding default roles...');
      await this.pool.query(`
        INSERT INTO roles (id, name) VALUES 
        ('role_admin_123', 'Admin'),
        ('role_viewer_456', 'Viewer'),
        ('role_manager_789', 'Manager'),
        ('role_operator_999', 'Operator')
      `);
    }

    // 2. Seed Permissions
    const [permissions] = await this.pool.query('SELECT COUNT(*) as count FROM permissions');
    if ((permissions as any)[0].count === 0) {
      console.log('[DATABASE] Seeding default permissions...');
      await this.pool.query(`
        INSERT INTO permissions (id, name) VALUES 
        ('perm_1', 'vehicle:create'),
        ('perm_2', 'vehicle:read'),
        ('perm_3', 'vehicle:update'),
        ('perm_4', 'vehicle:delete'),
        ('perm_5', 'policy:create'),
        ('perm_6', 'policy:read'),
        ('perm_7', 'policy:update')
      `);

      // Bind all to Admin
      await this.pool.query(`
        INSERT INTO role_permissions (role_id, permission_id) VALUES 
        ('role_admin_123', 'perm_1'),
        ('role_admin_123', 'perm_2'),
        ('role_admin_123', 'perm_3'),
        ('role_admin_123', 'perm_4'),
        ('role_admin_123', 'perm_5'),
        ('role_admin_123', 'perm_6'),
        ('role_admin_123', 'perm_7')
      `);
    }

    // 3. Seed Users
    const [usersCount] = await this.pool.query('SELECT COUNT(*) as count FROM users');
    if ((usersCount as any)[0].count === 0) {
      console.log('[DATABASE] Seeding default users...');
      const hashedPassword = await argon2.hash('Secure@123');
      await this.pool.query(`
        INSERT INTO users (id, first_name, last_name, email, password, role_id, status) VALUES 
        ('usr_mock_123', 'Chirag', 'Admin', 'admin@test.com', ?, 'role_admin_123', 'active'),
        ('usr_mock_456', 'John', 'Viewer', 'viewer@test.com', ?, 'role_viewer_456', 'active')
      `, [hashedPassword, hashedPassword]);
    }

    // 4. Seed Vehicles
    const [vehiclesCount] = await this.pool.query('SELECT COUNT(*) as count FROM vehicles');
    if ((vehiclesCount as any)[0].count === 0) {
      console.log('[DATABASE] Seeding initial fleet vehicles...');
      await this.pool.query(`
        INSERT INTO vehicles (id, vehicle_number, owner_name, chassis_number, engine_number, vehicle_type, registration_date, city) VALUES 
        ('v_1', 'MH-12-PQ-1234', 'Amit Patel', 'CH1234567890', 'EN987654321', 'Truck', '2023-01-15', 'Pune'),
        ('v_2', 'GJ-01-AB-5678', 'Rajesh Sharma', 'CH9876543210', 'EN123456789', 'Trailer', '2022-05-20', 'Ahmedabad'),
        ('v_3', 'DL-03-XY-9012', 'Priya Mehta', 'CH5555555555', 'EN555555555', 'Tanker', '2024-03-10', 'Delhi'),
        ('v_4', 'HR-26-CD-3456', 'Sandeep Singh', 'CH4444444444', 'EN444444444', 'Tipper', '2021-11-05', 'Gurgaon'),
        ('v_5', 'KA-51-EF-7890', 'Ramesh Gowda', 'CH3333333333', 'EN333333333', 'Truck', '2023-09-18', 'Bangalore')
      `);
    }

    // 5. Seed Policies (with dates computed relative to current date)
    const [policiesCount] = await this.pool.query('SELECT COUNT(*) as count FROM insurance_policies');
    if ((policiesCount as any)[0].count === 0) {
      console.log('[DATABASE] Seeding initial insurance policies...');
      
      const getDateOffsetStr = (daysOffset: number) => {
        const d = new Date();
        d.setDate(d.getDate() + daysOffset);
        return d.toISOString().split('T')[0];
      };

      await this.pool.query(`
        INSERT INTO insurance_policies (id, policy_number, premium_amount, policy_start, policy_end, status, vehicle_id) VALUES 
        ('p_1', 'POL-778811', 15000.00, ?, ?, 'active', 'v_1'),
        ('p_2', 'POL-223344', 12000.00, ?, ?, 'expired', 'v_2'),
        ('p_3', 'POL-556677', 25000.00, ?, ?, 'active', 'v_3'),
        ('p_4', 'POL-990011', 18000.00, ?, ?, 'active', 'v_4'),
        ('p_5', 'POL-445566', 14000.00, ?, ?, 'expired', 'v_5')
      `, [
        getDateOffsetStr(-300), getDateOffsetStr(65),
        getDateOffsetStr(-365), getDateOffsetStr(-10),
        getDateOffsetStr(-350), getDateOffsetStr(15),
        getDateOffsetStr(-200), getDateOffsetStr(165),
        getDateOffsetStr(-380), getDateOffsetStr(-15)
      ]);
    }

    // 6. Seed Renewals (Tax & Fitness expiries)
    const [renewalsCount] = await this.pool.query('SELECT COUNT(*) as count FROM renewals');
    if ((renewalsCount as any)[0].count === 0) {
      console.log('[DATABASE] Seeding initial fitness & tax renewals...');
      
      const getDateOffsetStr = (daysOffset: number) => {
        const d = new Date();
        d.setDate(d.getDate() + daysOffset);
        return d.toISOString().split('T')[0];
      };

      // Mock Tax Base offsets: t_1: 120, t_2: 25, t_3: -5, t_4: 200, t_5: -45
      // Mock Fitness Base offsets: f_1: 180, f_2: -2, f_3: 8, f_4: 300, f_5: 28
      await this.pool.query(`
        INSERT INTO renewals (id, type, vehicle_id, expiry_date, status) VALUES 
        ('t_1', 'Tax', 'v_1', ?, ?),
        ('t_2', 'Tax', 'v_2', ?, ?),
        ('t_3', 'Tax', 'v_3', ?, ?),
        ('t_4', 'Tax', 'v_4', ?, ?),
        ('t_5', 'Tax', 'v_5', ?, ?),
        ('f_1', 'Fitness', 'v_1', ?, ?),
        ('f_2', 'Fitness', 'v_2', ?, ?),
        ('f_3', 'Fitness', 'v_3', ?, ?),
        ('f_4', 'Fitness', 'v_4', ?, ?),
        ('f_5', 'Fitness', 'v_5', ?, ?)
      `, [
        getDateOffsetStr(120), getDateOffsetStr(120) >= new Date().toISOString().split('T')[0] ? 'renewed' : 'expired',
        getDateOffsetStr(25), 'due',
        getDateOffsetStr(-5), 'expired',
        getDateOffsetStr(200), 'renewed',
        getDateOffsetStr(-45), 'expired',
        
        getDateOffsetStr(180), getDateOffsetStr(180) >= new Date().toISOString().split('T')[0] ? 'renewed' : 'expired',
        getDateOffsetStr(-2), 'expired',
        getDateOffsetStr(8), 'due',
        getDateOffsetStr(300), 'renewed',
        getDateOffsetStr(28), 'due'
      ]);
    }

    // 7. Seed Audit Logs
    const [auditCount] = await this.pool.query('SELECT COUNT(*) as count FROM audit_logs');
    if ((auditCount as any)[0].count === 0) {
      console.log('[DATABASE] Seeding initial audit activities...');
      
      const getHistoryDateOffset = (offsetMinutes: number) => {
        const d = new Date(Date.now() + offsetMinutes * 60 * 1000);
        return d.toISOString().slice(0, 19).replace('T', ' '); // format to MySQL TIMESTAMP
      };

      await this.pool.query(`
        INSERT INTO audit_logs (id, user_id, role, module, action, details, ip_address, created_at) VALUES 
        ('act_hist_1', 'usr_mock_123', 'Admin', 'Motor', 'Vehicle Created', 'Created vehicle MH-12-PQ-1234', '127.0.0.1', ?),
        ('act_hist_2', 'usr_mock_123', 'Admin', 'Insurance', 'Policy Created', 'Created policy POL-778811 for MH-12-PQ-1234', '127.0.0.1', ?),
        ('act_hist_3', 'usr_mock_456', 'Viewer', 'Motor', 'Vehicle Detail Viewed', 'Viewed profile for GJ-01-AB-5678', '127.0.0.1', ?),
        ('act_hist_4', 'usr_mock_123', 'Admin', 'Insurance', 'Policy Renewed', 'Renewed policy POL-223344 for GJ-01-AB-5678', '127.0.0.1', ?)
      `, [
        getHistoryDateOffset(-120),
        getHistoryDateOffset(-240),
        getHistoryDateOffset(-1440),
        getHistoryDateOffset(-2880)
      ]);
    }

    console.log('[DATABASE] Database seed validation completed.');
  }
}
