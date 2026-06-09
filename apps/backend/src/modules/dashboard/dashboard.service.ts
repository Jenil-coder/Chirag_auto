import { Injectable, Inject, BadRequestException, NotFoundException } from '@nestjs/common';
import type { Pool } from 'mysql2/promise';
import { AuthService } from '../auth/auth.service';
import { DATABASE_POOL } from '../database/database.module';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class DashboardService {
  constructor(
    private readonly authService: AuthService,
    @Inject(DATABASE_POOL) private readonly pool: any
  ) {}

  async getStats() {
    try {
      // 1. Total Vehicles
      const [vehiclesCount] = await this.pool.query('SELECT COUNT(*) as count FROM vehicles WHERE is_deleted = FALSE');
      const totalVehicles = (vehiclesCount as any)[0].count;

      // 2. Active Policies
      const [policiesCount] = await this.pool.query(
        "SELECT COUNT(ip.id) as count FROM insurance_policies ip JOIN vehicles v ON ip.vehicle_id = v.id WHERE ip.status = 'active' AND ip.policy_end >= CURDATE() AND v.is_deleted = FALSE"
      );
      const activePolicies = (policiesCount as any)[0].count;

      // 3. Due Renewals (expiring in next 30 days)
      const [duePolicies] = await this.pool.query(
        "SELECT COUNT(ip.id) as count FROM insurance_policies ip JOIN vehicles v ON ip.vehicle_id = v.id WHERE ip.policy_end >= CURDATE() AND ip.policy_end <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) AND v.is_deleted = FALSE"
      );
      const [dueRenewalsRows] = await this.pool.query(
        "SELECT COUNT(r.id) as count FROM renewals r JOIN vehicles v ON r.vehicle_id = v.id WHERE r.expiry_date >= CURDATE() AND r.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) AND v.is_deleted = FALSE"
      );
      const dueRenewals = (duePolicies as any)[0].count + (dueRenewalsRows as any)[0].count;

      // 4. Expired Records (expiring before today)
      const [expiredPolicies] = await this.pool.query(
        "SELECT COUNT(ip.id) as count FROM insurance_policies ip JOIN vehicles v ON ip.vehicle_id = v.id WHERE ip.policy_end < CURDATE() AND v.is_deleted = FALSE"
      );
      const [expiredRenewalsRows] = await this.pool.query(
        "SELECT COUNT(r.id) as count FROM renewals r JOIN vehicles v ON r.vehicle_id = v.id WHERE r.expiry_date < CURDATE() AND v.is_deleted = FALSE"
      );
      const expiredRecords = (expiredPolicies as any)[0].count + (expiredRenewalsRows as any)[0].count;

      // 5. Upcoming Renewals list (top 5 expiring in next 30 days)
      const [combinedRenewals] = await this.pool.query(`
        SELECT * FROM (
          SELECT CONCAT('renew_p_', ip.id) as id, 'Insurance' as type, v.vehicle_number as vehicle, ip.policy_number as detail, DATE_FORMAT(ip.policy_end, '%Y-%m-%d') as expiry, DATEDIFF(ip.policy_end, CURDATE()) as daysLeft 
          FROM insurance_policies ip JOIN vehicles v ON ip.vehicle_id = v.id
          WHERE ip.policy_end >= CURDATE() AND ip.policy_end <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) AND v.is_deleted = FALSE
          UNION ALL
          SELECT CONCAT('renew_r_', r.id) as id, r.type, v.vehicle_number as vehicle, CONCAT(r.type, ' Expiry') as detail, DATE_FORMAT(r.expiry_date, '%Y-%m-%d') as expiry, DATEDIFF(r.expiry_date, CURDATE()) as daysLeft
          FROM renewals r JOIN vehicles v ON r.vehicle_id = v.id
          WHERE r.expiry_date >= CURDATE() AND r.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) AND v.is_deleted = FALSE
        ) as combined
        ORDER BY daysLeft ASC
        LIMIT 5
      `);

      return {
        totalVehicles,
        activePolicies,
        dueRenewals,
        expiredRecords,
        upcomingRenewals: combinedRenewals as any[]
      };
    } catch (err) {
      console.error('Error fetching dashboard statistics from database:', err);
      return {
        totalVehicles: 0,
        activePolicies: 0,
        dueRenewals: 0,
        expiredRecords: 0,
        upcomingRenewals: []
      };
    }
  }

  async getRenewalStats(monthsCount: number = 6) {
    try {
      const data: Array<{ month: string; tax: number; fitness: number; insurance: number }> = [];
      const now = new Date();

      // Generate monthly bins starting from current month
      for (let i = 0; i < monthsCount; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
        const monthLabel = d.toLocaleString('default', { month: 'short', year: 'numeric' });
        data.push({
          month: monthLabel,
          tax: 0,
          fitness: 0,
          insurance: 0,
        });
      }

      const addToBin = (date: Date, type: 'tax' | 'fitness' | 'insurance') => {
        const year = date.getFullYear();
        const monthName = date.toLocaleString('default', { month: 'short' });
        const binLabel = `${monthName} ${year}`;
        
        const bin = data.find(b => b.month === binLabel);
        if (bin) {
          bin[type]++;
        }
      };

      // Query policies expiring in the range
      const [policies] = await this.pool.query(
        'SELECT ip.policy_end FROM insurance_policies ip JOIN vehicles v ON ip.vehicle_id = v.id WHERE ip.policy_end >= CURDATE() AND ip.policy_end <= DATE_ADD(CURDATE(), INTERVAL ? MONTH) AND v.is_deleted = FALSE',
        [monthsCount]
      );
      (policies as any[]).forEach(p => {
        addToBin(new Date(p.policy_end), 'insurance');
      });

      // Query renewals (tax & fitness) expiring in the range
      const [renewals] = await this.pool.query(
        'SELECT r.type, r.expiry_date FROM renewals r JOIN vehicles v ON r.vehicle_id = v.id WHERE r.expiry_date >= CURDATE() AND r.expiry_date <= DATE_ADD(CURDATE(), INTERVAL ? MONTH) AND v.is_deleted = FALSE',
        [monthsCount]
      );
      (renewals as any[]).forEach(r => {
        const typeKey = r.type.toLowerCase() === 'tax' ? 'tax' : 'fitness';
        addToBin(new Date(r.expiry_date), typeKey);
      });

      return data;
    } catch (err) {
      console.error('Error fetching renewal chart stats from database:', err);
      return [];
    }
  }

  async getRecentActivities() {
    try {
      const [rows] = await this.pool.query('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 10');
      return (rows as any[]).map(row => ({
        id: row.id,
        user_id: row.user_id,
        role: row.role,
        module: row.module,
        action: row.action,
        details: row.details,
        ip_address: row.ip_address,
        created_at: new Date(row.created_at).toISOString()
      }));
    } catch (err) {
      console.error('Error querying recent activities from database:', err);
      return [];
    }
  }

  async getVehicles(
    search?: string,
    type?: string,
    city?: string,
    status?: string,
    vehicleClass?: string,
    make?: string,
    taxType?: string
  ) {
    try {
      let query = 'SELECT * FROM vehicles WHERE is_deleted = FALSE';
      const params: any[] = [];

      if (search && search.trim()) {
        query += ' AND (vehicle_number LIKE ? OR owner_name LIKE ? OR chassis_number LIKE ? OR city LIKE ?)';
        const queryTerm = `%${search.trim()}%`;
        params.push(queryTerm, queryTerm, queryTerm, queryTerm);
      }

      if (type && type !== 'All') {
        query += ' AND vehicle_type = ?';
        params.push(type);
      }

      if (city && city !== 'All') {
        query += ' AND city = ?';
        params.push(city);
      }

      if (vehicleClass && vehicleClass !== 'All') {
        query += ' AND class = ?';
        params.push(vehicleClass);
      }

      if (make && make.trim()) {
        query += ' AND make LIKE ?';
        params.push(`%${make.trim()}%`);
      }

      if (taxType && taxType !== 'All') {
        query += ' AND tax_type = ?';
        params.push(taxType);
      }

      query += ' ORDER BY created_at DESC';

      const [rows] = await this.pool.query(query, params);
      const vehicles = rows as any[];

      if (vehicles.length === 0) return [];

      const vehicleIds = vehicles.map(v => v.id);

      // Fetch renewals for all matching vehicles
      const [renewals] = await this.pool.query(
        'SELECT * FROM renewals WHERE vehicle_id IN (?)',
        [vehicleIds]
      );
      const renewalsMap = (renewals as any[]).reduce((acc, r) => {
        if (!acc[r.vehicle_id]) acc[r.vehicle_id] = [];
        acc[r.vehicle_id].push(r);
        return acc;
      }, {} as Record<string, any[]>);

      // Fetch insurance policies for all matching vehicles
      const [policies] = await this.pool.query(
        'SELECT * FROM insurance_policies WHERE vehicle_id IN (?)',
        [vehicleIds]
      );
      const policiesMap = (policies as any[]).reduce((acc, p) => {
        if (!acc[p.vehicle_id]) {
          acc[p.vehicle_id] = p;
        } else {
          const existing = acc[p.vehicle_id];
          if (new Date(p.policy_end) > new Date(existing.policy_end)) {
            acc[p.vehicle_id] = p;
          }
        }
        return acc;
      }, {} as Record<string, any>);

      const vehiclesWithStatus = vehicles.map(v => {
        const vRenewals = renewalsMap[v.id] || [];
        const vInsurance = policiesMap[v.id] || null;

        // Determine overall status
        let overallStatus = 'active';

        const hasExpiredRenewal = vRenewals.some((r: any) => r.status === 'expired' || new Date(r.expiry_date) < new Date());
        const hasDueRenewal = vRenewals.some((r: any) => r.status === 'due');

        const isInsuranceExpired = vInsurance ? (vInsurance.status === 'expired' || new Date(vInsurance.policy_end) < new Date()) : false;
        const isInsuranceDue = vInsurance ? (new Date(vInsurance.policy_end) >= new Date() && new Date(vInsurance.policy_end) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)) : false;

        if (hasExpiredRenewal || isInsuranceExpired) {
          overallStatus = 'expired';
        } else if (hasDueRenewal || isInsuranceDue) {
          overallStatus = 'due';
        }

        return {
          ...v,
          renewals: vRenewals,
          insurance: vInsurance,
          status: overallStatus
        };
      });

      if (status && status !== 'All') {
        return vehiclesWithStatus.filter(v => v.status === status.toLowerCase());
      }

      return vehiclesWithStatus;
    } catch (err) {
      console.error('Error querying vehicles from database:', err);
      return [];
    }
  }

  private validateVehicleDetails(data: any) {
    const modelYear = data.modelYear !== undefined ? data.modelYear : data.model_year;
    const cylinder = data.cylinder;
    const hp = data.hp;
    const rlw = data.rlw;
    const uw = data.uw;
    const plw = data.plw;
    const scInd = data.scInd !== undefined ? data.scInd : data.sc_ind;
    const taxAmount = data.taxAmount !== undefined ? data.taxAmount : data.tax_amount;
    const taxPenalty = data.taxPenalty !== undefined ? data.taxPenalty : data.tax_penalty;
    const taxInterest = data.taxInterest !== undefined ? data.taxInterest : data.tax_interest;

    if (modelYear !== undefined && modelYear !== null && modelYear !== '') {
      const val = Number(modelYear);
      if (isNaN(val)) throw new BadRequestException('Model Year must be numeric.');
    }
    if (cylinder !== undefined && cylinder !== null && cylinder !== '') {
      const val = Number(cylinder);
      if (isNaN(val)) throw new BadRequestException('Cylinder must be numeric.');
    }
    if (hp !== undefined && hp !== null && hp !== '') {
      const val = Number(hp);
      if (isNaN(val)) throw new BadRequestException('HP must be numeric.');
    }
    if (rlw !== undefined && rlw !== null && rlw !== '') {
      const val = Number(rlw);
      if (isNaN(val)) throw new BadRequestException('RLW must be a decimal value.');
    }
    if (uw !== undefined && uw !== null && uw !== '') {
      const val = Number(uw);
      if (isNaN(val)) throw new BadRequestException('UW must be a decimal value.');
    }
    if (plw !== undefined && plw !== null && plw !== '') {
      const val = Number(plw);
      if (isNaN(val)) throw new BadRequestException('PLW must be a decimal value.');
    }
    if (scInd !== undefined && scInd !== null && scInd !== '') {
      const val = Number(scInd);
      if (isNaN(val)) throw new BadRequestException('S_C_Ind must be numeric.');
    }
    if (taxAmount !== undefined && taxAmount !== null && taxAmount !== '') {
      const val = Number(taxAmount);
      if (isNaN(val) || val < 0) throw new BadRequestException('Tax Amount must be positive.');
    }
    if (taxPenalty !== undefined && taxPenalty !== null && taxPenalty !== '') {
      const val = Number(taxPenalty);
      if (isNaN(val) || val < 0) throw new BadRequestException('Tax Penalty must be positive.');
    }
    if (taxInterest !== undefined && taxInterest !== null && taxInterest !== '') {
      const val = Number(taxInterest);
      if (isNaN(val) || val < 0) throw new BadRequestException('Tax Interest must be positive.');
    }
  }

  async addVehicle(vehicleData: any, user: any) {
    if (!vehicleData.vehicle_number || !vehicleData.owner_name) {
      throw new BadRequestException('Vehicle Number and Owner Name are required.');
    }
    if (!vehicleData.class || !vehicleData.make) {
      throw new BadRequestException('Vehicle Class and Make are required.');
    }

    this.validateVehicleDetails(vehicleData);

    try {
      // Check for duplicate vehicle number
      const [existing] = await this.pool.query(
        'SELECT id FROM vehicles WHERE vehicle_number = ? AND is_deleted = FALSE',
        [vehicleData.vehicle_number]
      );
      if ((existing as any[]).length > 0) {
        throw new BadRequestException(`Vehicle with number ${vehicleData.vehicle_number} already exists.`);
      }

      const id = `v_${Date.now()}`;
      const vehicleType = vehicleData.vehicle_type || 'Truck';
      const regDate = vehicleData.registration_date || new Date().toISOString().split('T')[0];
      const city = vehicleData.city || '';

      const modelYear = vehicleData.modelYear !== undefined ? vehicleData.modelYear : (vehicleData.model_year !== undefined ? vehicleData.model_year : null);
      const cylinder = vehicleData.cylinder !== undefined ? vehicleData.cylinder : null;
      const hp = vehicleData.hp !== undefined ? vehicleData.hp : null;
      const rlw = vehicleData.rlw !== undefined ? vehicleData.rlw : null;
      const uw = vehicleData.uw !== undefined ? vehicleData.uw : null;
      const plw = vehicleData.plw !== undefined ? vehicleData.plw : null;
      const scInd = vehicleData.scInd !== undefined ? vehicleData.scInd : (vehicleData.sc_ind !== undefined ? vehicleData.sc_ind : null);

      const taxUptoDate = vehicleData.taxUptoDate || vehicleData.tax_upto_date || null;
      const taxPaidDate = vehicleData.taxPaidDate || vehicleData.tax_paid_date || null;
      const taxAmount = vehicleData.taxAmount !== undefined ? vehicleData.taxAmount : (vehicleData.tax_amount !== undefined ? vehicleData.tax_amount : null);
      const taxReceiptNo = vehicleData.taxReceiptNo || vehicleData.tax_receipt_no || null;
      const taxPenalty = vehicleData.taxPenalty !== undefined ? vehicleData.taxPenalty : (vehicleData.tax_penalty !== undefined ? vehicleData.tax_penalty : null);
      const taxInterest = vehicleData.taxInterest !== undefined ? vehicleData.taxInterest : (vehicleData.tax_interest !== undefined ? vehicleData.tax_interest : null);
      const taxType = vehicleData.taxType || vehicleData.tax_type || null;

      await this.pool.query(
        `INSERT INTO vehicles (
          id, vehicle_number, owner_name, chassis_number, engine_number, vehicle_type, registration_date, city, remarks,
          class, make, model_year, cylinder, hp, rlw, uw, plw, sc_ind,
          tax_upto_date, tax_paid_date, tax_amount, tax_receipt_no, tax_penalty, tax_interest, tax_type
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id, vehicleData.vehicle_number, vehicleData.owner_name, vehicleData.chassis_number || '', vehicleData.engine_number || '', vehicleType, regDate, city, vehicleData.remarks || null,
          vehicleData.class, vehicleData.make, modelYear ? Number(modelYear) : null, cylinder ? Number(cylinder) : null, hp ? Number(hp) : null, rlw ? Number(rlw) : null, uw ? Number(uw) : null, plw ? Number(plw) : null, scInd ? Number(scInd) : null,
          taxUptoDate, taxPaidDate, taxAmount ? Number(taxAmount) : null, taxReceiptNo, taxPenalty ? Number(taxPenalty) : null, taxInterest ? Number(taxInterest) : null, taxType
        ]
      );

      // Helper to compute renewal status
      const getStatus = (expiryDateStr: string) => {
        const expiry = new Date(expiryDateStr);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        expiry.setHours(0, 0, 0, 0);
        if (expiry < today) {
          return 'expired';
        }
        const diffTime = expiry.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays <= 30) {
          return 'due';
        }
        return 'renewed';
      };

      const oneYearLater = new Date();
      oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);
      const oneYearLaterStr = oneYearLater.toISOString().split('T')[0];

      const taxExpiry = vehicleData.tax_expiry_date || oneYearLaterStr;
      const fitnessExpiry = vehicleData.fitness_expiry_date || oneYearLaterStr;
      const permitExpiry = vehicleData.permit_expiry_date || oneYearLaterStr;
      const npExpiry = vehicleData.np_expiry_date || oneYearLaterStr;

      const taxStatus = getStatus(taxExpiry);
      const fitnessStatus = getStatus(fitnessExpiry);
      const permitStatus = getStatus(permitExpiry);
      const npStatus = getStatus(npExpiry);

      const tId = `t_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const fId = `f_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const pId = `p_ren_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const npId = `n_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      await this.pool.query(
        'INSERT INTO renewals (id, type, vehicle_id, expiry_date, status) VALUES (?, ?, ?, ?, ?), (?, ?, ?, ?, ?), (?, ?, ?, ?, ?), (?, ?, ?, ?, ?)',
        [
          tId, 'Tax', id, taxExpiry, taxStatus,
          fId, 'Fitness', id, fitnessExpiry, fitnessStatus,
          pId, 'Permit', id, permitExpiry, permitStatus,
          npId, 'National Permit', id, npExpiry, npStatus
        ]
      );

      // Create optional insurance policy if provided
      if (vehicleData.policy_number) {
        const policyId = `p_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const premium = Number(vehicleData.premium_amount) || 10000.00;
        const policyEnd = vehicleData.policy_end || oneYearLaterStr;
        const policyStart = vehicleData.registration_date || new Date().toISOString().split('T')[0];

        const policyExpiryDate = new Date(policyEnd);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        policyExpiryDate.setHours(0, 0, 0, 0);
        const policyStatus = policyExpiryDate < today ? 'expired' : 'active';

        await this.pool.query(
          'INSERT INTO insurance_policies (id, policy_number, premium_amount, policy_start, policy_end, status, vehicle_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [policyId, vehicleData.policy_number, premium, policyStart, policyEnd, policyStatus, id]
        );
      }

      // Log activity
      const logId = `act_dyn_${Date.now()}`;
      await this.pool.query(
        'INSERT INTO audit_logs (id, user_id, role, module, action, details, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [logId, user?.sub || null, user?.role || 'Admin', 'Motor', 'Vehicle Created', `Created vehicle ${vehicleData.vehicle_number}`, '127.0.0.1']
      );

      return {
        id,
        vehicle_number: vehicleData.vehicle_number,
        owner_name: vehicleData.owner_name,
        vehicle_type: vehicleType,
        chassis_number: vehicleData.chassis_number || '',
        engine_number: vehicleData.engine_number || '',
        registration_date: regDate,
        city,
        remarks: vehicleData.remarks || null,
        class: vehicleData.class,
        make: vehicleData.make,
        model_year: modelYear ? Number(modelYear) : null,
        cylinder: cylinder ? Number(cylinder) : null,
        hp: hp ? Number(hp) : null,
        rlw: rlw ? Number(rlw) : null,
        uw: uw ? Number(uw) : null,
        plw: plw ? Number(plw) : null,
        sc_ind: scInd ? Number(scInd) : null,
        tax_upto_date: taxUptoDate,
        tax_paid_date: taxPaidDate,
        tax_amount: taxAmount ? Number(taxAmount) : null,
        tax_receipt_no: taxReceiptNo,
        tax_penalty: taxPenalty ? Number(taxPenalty) : null,
        tax_interest: taxInterest ? Number(taxInterest) : null,
        tax_type: taxType
      };
    } catch (err) {
      console.error('Error adding vehicle to database:', err);
      throw err;
    }
  }

  async getVehicleDetails(id: string) {
    try {
      const [vehicleRows] = await this.pool.query('SELECT * FROM vehicles WHERE id = ? AND is_deleted = FALSE', [id]);
      if ((vehicleRows as any[]).length === 0) {
        throw new NotFoundException(`Vehicle with ID ${id} not found.`);
      }
      const vehicle = (vehicleRows as any[])[0];

      // Fetch renewals
      const [renewalRows] = await this.pool.query('SELECT * FROM renewals WHERE vehicle_id = ?', [id]);
      
      // Fetch active policy
      const [policyRows] = await this.pool.query('SELECT * FROM insurance_policies WHERE vehicle_id = ? ORDER BY created_at DESC LIMIT 1', [id]);

      // Fetch attachments
      const [attachmentRows] = await this.pool.query('SELECT * FROM attachments WHERE vehicle_id = ?', [id]);

      // Fetch audit history logs for this vehicle
      const [historyRows] = await this.pool.query(
        'SELECT * FROM audit_logs WHERE details LIKE ? OR details LIKE ? ORDER BY created_at DESC',
        [`%${vehicle.vehicle_number}%`, `%${id}%`]
      );

      return {
        ...vehicle,
        renewals: renewalRows,
        insurance: (policyRows as any[])[0] || null,
        attachments: attachmentRows,
        history: historyRows
      };
    } catch (err) {
      console.error(`Error querying vehicle details for ID ${id}:`, err);
      throw err;
    }
  }

  async updateVehicle(id: string, vehicleData: any, user: any) {
    if (!vehicleData.vehicle_number || !vehicleData.owner_name) {
      throw new BadRequestException('Vehicle Number and Owner Name are required.');
    }
    if (!vehicleData.class || !vehicleData.make) {
      throw new BadRequestException('Vehicle Class and Make are required.');
    }

    this.validateVehicleDetails(vehicleData);

    try {
      // 1. Check if vehicle exists
      const [vehicleRows] = await this.pool.query('SELECT * FROM vehicles WHERE id = ?', [id]);
      if ((vehicleRows as any[]).length === 0) {
        throw new NotFoundException(`Vehicle with ID ${id} not found.`);
      }
      const oldVehicle = (vehicleRows as any[])[0];

      // 2. Check for duplicate vehicle number (excluding this vehicle itself)
      const [existing] = await this.pool.query(
        'SELECT id FROM vehicles WHERE vehicle_number = ? AND id != ? AND is_deleted = FALSE',
        [vehicleData.vehicle_number, id]
      );
      if ((existing as any[]).length > 0) {
        throw new BadRequestException(`Vehicle with number ${vehicleData.vehicle_number} already exists.`);
      }

      const vehicleType = vehicleData.vehicle_type || 'Truck';
      const regDate = vehicleData.registration_date || new Date().toISOString().split('T')[0];
      const city = vehicleData.city || '';

      const modelYear = vehicleData.modelYear !== undefined ? vehicleData.modelYear : (vehicleData.model_year !== undefined ? vehicleData.model_year : null);
      const cylinder = vehicleData.cylinder !== undefined ? vehicleData.cylinder : null;
      const hp = vehicleData.hp !== undefined ? vehicleData.hp : null;
      const rlw = vehicleData.rlw !== undefined ? vehicleData.rlw : null;
      const uw = vehicleData.uw !== undefined ? vehicleData.uw : null;
      const plw = vehicleData.plw !== undefined ? vehicleData.plw : null;
      const scInd = vehicleData.scInd !== undefined ? vehicleData.scInd : (vehicleData.sc_ind !== undefined ? vehicleData.sc_ind : null);

      const taxUptoDate = vehicleData.taxUptoDate || vehicleData.tax_upto_date || null;
      const taxPaidDate = vehicleData.taxPaidDate || vehicleData.tax_paid_date || null;
      const taxAmount = vehicleData.taxAmount !== undefined ? vehicleData.taxAmount : (vehicleData.tax_amount !== undefined ? vehicleData.tax_amount : null);
      const taxReceiptNo = vehicleData.taxReceiptNo || vehicleData.tax_receipt_no || null;
      const taxPenalty = vehicleData.taxPenalty !== undefined ? vehicleData.taxPenalty : (vehicleData.tax_penalty !== undefined ? vehicleData.tax_penalty : null);
      const taxInterest = vehicleData.taxInterest !== undefined ? vehicleData.taxInterest : (vehicleData.tax_interest !== undefined ? vehicleData.tax_interest : null);
      const taxType = vehicleData.taxType || vehicleData.tax_type || null;

      // 3. Update vehicles table
      await this.pool.query(
        `UPDATE vehicles SET 
          vehicle_number = ?, owner_name = ?, chassis_number = ?, engine_number = ?, vehicle_type = ?, registration_date = ?, city = ?, remarks = ?,
          class = ?, make = ?, model_year = ?, cylinder = ?, hp = ?, rlw = ?, uw = ?, plw = ?, sc_ind = ?,
          tax_upto_date = ?, tax_paid_date = ?, tax_amount = ?, tax_receipt_no = ?, tax_penalty = ?, tax_interest = ?, tax_type = ?
         WHERE id = ?`,
        [
          vehicleData.vehicle_number, vehicleData.owner_name, vehicleData.chassis_number || '', vehicleData.engine_number || '', vehicleType, regDate, city, vehicleData.remarks || null,
          vehicleData.class, vehicleData.make, modelYear ? Number(modelYear) : null, cylinder ? Number(cylinder) : null, hp ? Number(hp) : null, rlw ? Number(rlw) : null, uw ? Number(uw) : null, plw ? Number(plw) : null, scInd ? Number(scInd) : null,
          taxUptoDate, taxPaidDate, taxAmount ? Number(taxAmount) : null, taxReceiptNo, taxPenalty ? Number(taxPenalty) : null, taxInterest ? Number(taxInterest) : null, taxType,
          id
        ]
      );

      // Helper to compute renewal status
      const getStatus = (expiryDateStr: string) => {
        const expiry = new Date(expiryDateStr);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        expiry.setHours(0, 0, 0, 0);
        if (expiry < today) {
          return 'expired';
        }
        const diffTime = expiry.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays <= 30) {
          return 'due';
        }
        return 'renewed';
      };

      const oneYearLater = new Date();
      oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);
      const oneYearLaterStr = oneYearLater.toISOString().split('T')[0];

      // 4. Upsert renewals (Tax, Fitness, Permit, National Permit)
      const upsertRenewal = async (type: string, expiryDateStr: string) => {
        const status = getStatus(expiryDateStr);
        // Check if exists
        const [existingRenewal] = await this.pool.query(
          'SELECT id FROM renewals WHERE vehicle_id = ? AND type = ?',
          [id, type]
        );

        if ((existingRenewal as any[]).length > 0) {
          await this.pool.query(
            'UPDATE renewals SET expiry_date = ?, status = ? WHERE vehicle_id = ? AND type = ?',
            [expiryDateStr, status, id, type]
          );
        } else {
          const prefix = type.toLowerCase() === 'national permit' ? 'n' : type.toLowerCase().charAt(0);
          const rId = `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          await this.pool.query(
            'INSERT INTO renewals (id, type, vehicle_id, expiry_date, status) VALUES (?, ?, ?, ?, ?)',
            [rId, type, id, expiryDateStr, status]
          );
        }
      };

      if (vehicleData.tax_expiry_date) {
        await upsertRenewal('Tax', vehicleData.tax_expiry_date);
      }
      if (vehicleData.fitness_expiry_date) {
        await upsertRenewal('Fitness', vehicleData.fitness_expiry_date);
      }
      if (vehicleData.permit_expiry_date) {
        await upsertRenewal('Permit', vehicleData.permit_expiry_date);
      }
      if (vehicleData.np_expiry_date) {
        await upsertRenewal('National Permit', vehicleData.np_expiry_date);
      }

      // 5. Upsert Insurance Policy details
      if (vehicleData.policy_number) {
        const premium = Number(vehicleData.premium_amount) || 10000.00;
        const policyEnd = vehicleData.policy_end || oneYearLaterStr;
        const policyStart = vehicleData.registration_date || new Date().toISOString().split('T')[0];

        const policyExpiryDate = new Date(policyEnd);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        policyExpiryDate.setHours(0, 0, 0, 0);
        const policyStatus = policyExpiryDate < today ? 'expired' : 'active';

        // Check if policy exists for this vehicle
        const [existingPolicy] = await this.pool.query(
          'SELECT id FROM insurance_policies WHERE vehicle_id = ? LIMIT 1',
          [id]
        );

        if ((existingPolicy as any[]).length > 0) {
          await this.pool.query(
            'UPDATE insurance_policies SET policy_number = ?, premium_amount = ?, policy_start = ?, policy_end = ?, status = ? WHERE vehicle_id = ?',
            [vehicleData.policy_number, premium, policyStart, policyEnd, policyStatus, id]
          );
        } else {
          const policyId = `p_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          await this.pool.query(
            'INSERT INTO insurance_policies (id, policy_number, premium_amount, policy_start, policy_end, status, vehicle_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [policyId, vehicleData.policy_number, premium, policyStart, policyEnd, policyStatus, id]
          );
        }
      }

      // Log activity
      const changes: string[] = [];
      if (oldVehicle.vehicle_number !== vehicleData.vehicle_number) changes.push(`number from '${oldVehicle.vehicle_number}' to '${vehicleData.vehicle_number}'`);
      if (oldVehicle.owner_name !== vehicleData.owner_name) changes.push(`owner from '${oldVehicle.owner_name}' to '${vehicleData.owner_name}'`);
      if (oldVehicle.vehicle_type !== vehicleType) changes.push(`type from '${oldVehicle.vehicle_type}' to '${vehicleType}'`);
      if (oldVehicle.city !== city) changes.push(`city from '${oldVehicle.city}' to '${city}'`);
      if (oldVehicle.chassis_number !== (vehicleData.chassis_number || '')) changes.push(`chassis from '${oldVehicle.chassis_number || 'N/A'}' to '${vehicleData.chassis_number || 'N/A'}'`);
      if (oldVehicle.engine_number !== (vehicleData.engine_number || '')) changes.push(`engine from '${oldVehicle.engine_number || 'N/A'}' to '${vehicleData.engine_number || 'N/A'}'`);
      if (oldVehicle.remarks !== (vehicleData.remarks || null)) changes.push(`remarks`);
      if (oldVehicle.class !== vehicleData.class) changes.push(`class`);
      if (oldVehicle.make !== vehicleData.make) changes.push(`make`);
      
      const changeMsg = changes.length > 0 
        ? `Updated vehicle ${vehicleData.vehicle_number}: changed ${changes.join(', ')}`
        : `Updated vehicle ${vehicleData.vehicle_number}`;

      const logId = `act_dyn_${Date.now()}`;
      await this.pool.query(
        'INSERT INTO audit_logs (id, user_id, role, module, action, details, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [logId, user?.sub || null, user?.role || 'Admin', 'Motor', 'Vehicle Updated', changeMsg, '127.0.0.1']
      );

      return {
        id,
        vehicle_number: vehicleData.vehicle_number,
        owner_name: vehicleData.owner_name,
        vehicle_type: vehicleType,
        chassis_number: vehicleData.chassis_number || '',
        engine_number: vehicleData.engine_number || '',
        registration_date: regDate,
        city,
        remarks: vehicleData.remarks || null,
        class: vehicleData.class,
        make: vehicleData.make,
        model_year: modelYear ? Number(modelYear) : null,
        cylinder: cylinder ? Number(cylinder) : null,
        hp: hp ? Number(hp) : null,
        rlw: rlw ? Number(rlw) : null,
        uw: uw ? Number(uw) : null,
        plw: plw ? Number(plw) : null,
        sc_ind: scInd ? Number(scInd) : null,
        tax_upto_date: taxUptoDate,
        tax_paid_date: taxPaidDate,
        tax_amount: taxAmount ? Number(taxAmount) : null,
        tax_receipt_no: taxReceiptNo,
        tax_penalty: taxPenalty ? Number(taxPenalty) : null,
        tax_interest: taxInterest ? Number(taxInterest) : null,
        tax_type: taxType
      };
    } catch (err) {
      console.error(`Error updating vehicle with ID ${id}:`, err);
      throw err;
    }
  }

  async deleteVehicle(id: string, user: any) {
    try {
      // Check if vehicle exists
      const [vehicleRows] = await this.pool.query('SELECT vehicle_number FROM vehicles WHERE id = ? AND is_deleted = FALSE', [id]);
      if ((vehicleRows as any[]).length === 0) {
        throw new NotFoundException(`Vehicle with ID ${id} not found.`);
      }
      const vehicle = (vehicleRows as any[])[0];

      // Soft delete vehicle
      await this.pool.query('UPDATE vehicles SET is_deleted = TRUE WHERE id = ?', [id]);

      // Log activity
      const logId = `act_dyn_${Date.now()}`;
      await this.pool.query(
        'INSERT INTO audit_logs (id, user_id, role, module, action, details, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [logId, user?.sub || null, user?.role || 'Admin', 'Motor', 'Vehicle Deleted', `Soft deleted vehicle ${vehicle.vehicle_number}`, '127.0.0.1']
      );

      return { success: true };
    } catch (err) {
      console.error(`Error deleting vehicle with ID ${id}:`, err);
      throw err;
    }
  }

  async renewVehicle(id: string, renewalData: any, user: any) {
    const { type, expiry_date } = renewalData;
    if (!type || !expiry_date) {
      throw new BadRequestException('Renewal type and expiry date are required.');
    }

    try {
      // 1. Fetch vehicle details
      const [vehicleRows] = await this.pool.query('SELECT vehicle_number FROM vehicles WHERE id = ? AND is_deleted = FALSE', [id]);
      if ((vehicleRows as any[]).length === 0) {
        throw new NotFoundException(`Vehicle with ID ${id} not found.`);
      }
      const vehicle = (vehicleRows as any[])[0];

      // Helper to compute renewal status
      const getStatus = (expiryDateStr: string) => {
        const expiry = new Date(expiryDateStr);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        expiry.setHours(0, 0, 0, 0);
        if (expiry < today) {
          return 'expired';
        }
        const diffTime = expiry.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays <= 30) {
          return 'due';
        }
        return 'renewed';
      };

      const status = getStatus(expiry_date);

      // 2. Upsert renewal
      const [existingRenewal] = await this.pool.query(
        'SELECT id FROM renewals WHERE vehicle_id = ? AND type = ?',
        [id, type]
      );

      if ((existingRenewal as any[]).length > 0) {
        await this.pool.query(
          'UPDATE renewals SET expiry_date = ?, status = ? WHERE vehicle_id = ? AND type = ?',
          [expiry_date, status, id, type]
        );
      } else {
        const rId = `${type.toLowerCase().charAt(0)}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await this.pool.query(
          'INSERT INTO renewals (id, type, vehicle_id, expiry_date, status) VALUES (?, ?, ?, ?, ?)',
          [rId, type, id, expiry_date, status]
        );
      }

      // Log activity
      const logId = `act_dyn_${Date.now()}`;
      const detailMsg = `Renewed ${type} certificate for vehicle ${vehicle.vehicle_number}, new expiry: ${expiry_date}`;
      await this.pool.query(
        'INSERT INTO audit_logs (id, user_id, role, module, action, details, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [logId, user?.sub || null, user?.role || 'Admin', 'Motor', 'Vehicle Renewed', detailMsg, '127.0.0.1']
      );

      return { success: true, type, expiry_date, status };
    } catch (err) {
      console.error(`Error renewing vehicle with ID ${id}:`, err);
      throw err;
    }
  }

  async addInsurance(policyData: any, user: any) {
    const id = `p_${Date.now()}`;
    const policyStart = new Date().toISOString().split('T')[0];

    try {
      await this.pool.query(
        'INSERT INTO insurance_policies (id, policy_number, premium_amount, policy_start, policy_end, status, vehicle_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [id, policyData.policy_number, Number(policyData.premium_amount) || 10000.00, policyStart, policyData.policy_end, 'active', policyData.vehicle_id]
      );

      // Fetch vehicle number for log
      const [vehicles] = await this.pool.query('SELECT vehicle_number FROM vehicles WHERE id = ?', [policyData.vehicle_id]);
      const vehicleNum = (vehicles as any[])[0]?.vehicle_number || 'Unknown';

      // Log activity
      const logId = `act_dyn_${Date.now()}`;
      await this.pool.query(
        'INSERT INTO audit_logs (id, user_id, role, module, action, details, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [logId, user?.sub || null, user?.role || 'Admin', 'Insurance', 'Policy Created', `Created policy ${policyData.policy_number} for ${vehicleNum}`, '127.0.0.1']
      );

      return {
        id,
        policy_number: policyData.policy_number,
        premium_amount: Number(policyData.premium_amount) || 10000.00,
        policy_start: policyStart,
        policy_end: policyData.policy_end,
        status: 'active',
        vehicle_id: policyData.vehicle_id
      };
    } catch (err) {
      console.error('Error adding insurance policy to database:', err);
      throw err;
    }
  }

  async addAttachment(vehicleId: string, file: any, user: any) {
    if (!file) {
      throw new BadRequestException('No file uploaded.');
    }

    try {
      // Create uploads directory if it doesn't exist
      const uploadDir = path.join(process.cwd(), 'uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      // Generate a unique filename
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const fileExt = path.extname(file.originalname);
      const filename = `${uniqueSuffix}${fileExt}`;
      const filePath = path.join(uploadDir, filename);

      // Write file buffer
      fs.writeFileSync(filePath, file.buffer);

      // Save to database
      const id = `att_${Date.now()}`;
      const fileUrl = `/uploads/${filename}`;
      const fileType = file.mimetype || 'application/octet-stream';

      await this.pool.query(
        'INSERT INTO attachments (id, filename, file_url, file_type, vehicle_id) VALUES (?, ?, ?, ?, ?)',
        [id, file.originalname, fileUrl, fileType, vehicleId]
      );

      // Fetch vehicle number for log
      const [vehicles] = await this.pool.query('SELECT vehicle_number FROM vehicles WHERE id = ?', [vehicleId]);
      const vehicleNum = (vehicles as any[])[0]?.vehicle_number || 'Unknown';

      // Log activity
      const logId = `act_dyn_${Date.now()}`;
      await this.pool.query(
        'INSERT INTO audit_logs (id, user_id, role, module, action, details, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [logId, user?.sub || null, user?.role || 'Admin', 'Motor', 'Attachment Uploaded', `Uploaded attachment ${file.originalname} for vehicle ${vehicleNum}`, '127.0.0.1']
      );

      return {
        id,
        filename: file.originalname,
        file_url: fileUrl,
        file_type: fileType,
        vehicle_id: vehicleId
      };
    } catch (err) {
      console.error('Error uploading attachment:', err);
      throw err;
    }
  }

  async createUser(userData: any, user: any) {
    try {
      // Log activity
      const logId = `act_dyn_${Date.now()}`;
      await this.pool.query(
        'INSERT INTO audit_logs (id, user_id, role, module, action, details, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [logId, user?.sub || null, user?.role || 'Admin', 'User', 'User Created', `Created user ${userData.email} (${userData.role})`, '127.0.0.1']
      );

      return { success: true };
    } catch (err) {
      console.error('Error logging user creation to database:', err);
      throw err;
    }
  }

  async generateReport(reportData: any, user: any) {
    const { type, filters } = reportData;
    const { startDate, endDate, city, ownerName } = filters || {};

    try {
      let query = '';
      const params: any[] = [];

      switch (type) {
        case 'Office Report Short':
          query = `
            SELECT vehicle_number, owner_name, vehicle_type, city, DATE_FORMAT(registration_date, '%Y-%m-%d') as registration_date 
            FROM vehicles 
            WHERE is_deleted = FALSE
          `;
          if (startDate) {
            query += ' AND registration_date >= ?';
            params.push(startDate);
          }
          if (endDate) {
            query += ' AND registration_date <= ?';
            params.push(endDate);
          }
          if (city && city !== 'All') {
            query += ' AND city = ?';
            params.push(city);
          }
          if (ownerName && ownerName.trim()) {
            query += ' AND owner_name LIKE ?';
            params.push(`%${ownerName.trim()}%`);
          }
          break;

        case 'Office Report Detailed':
          query = `
            SELECT 
              v.vehicle_number, v.owner_name, v.chassis_number, v.engine_number, v.vehicle_type, v.city,
              DATE_FORMAT(r1.expiry_date, '%Y-%m-%d') as tax_expiry,
              DATE_FORMAT(r2.expiry_date, '%Y-%m-%d') as fitness_expiry,
              DATE_FORMAT(r3.expiry_date, '%Y-%m-%d') as permit_expiry,
              ip.policy_number as insurance_policy,
              v.class, v.make, v.model_year, v.cylinder, v.hp, v.rlw, v.uw, v.plw, v.sc_ind,
              DATE_FORMAT(v.tax_upto_date, '%Y-%m-%d') as tax_upto_date,
              DATE_FORMAT(v.tax_paid_date, '%Y-%m-%d') as tax_paid_date,
              v.tax_amount, v.tax_receipt_no, v.tax_penalty, v.tax_interest, v.tax_type
            FROM vehicles v
            LEFT JOIN renewals r1 ON r1.vehicle_id = v.id AND r1.type = 'Tax'
            LEFT JOIN renewals r2 ON r2.vehicle_id = v.id AND r2.type = 'Fitness'
            LEFT JOIN renewals r3 ON r3.vehicle_id = v.id AND r3.type = 'Permit'
            LEFT JOIN insurance_policies ip ON ip.vehicle_id = v.id
            WHERE v.is_deleted = FALSE
          `;
          if (startDate) {
            query += ' AND v.registration_date >= ?';
            params.push(startDate);
          }
          if (endDate) {
            query += ' AND v.registration_date <= ?';
            params.push(endDate);
          }
          if (city && city !== 'All') {
            query += ' AND v.city = ?';
            params.push(city);
          }
          if (ownerName && ownerName.trim()) {
            query += ' AND v.owner_name LIKE ?';
            params.push(`%${ownerName.trim()}%`);
          }
          break;

        case 'Tax Report':
        case 'Tax Label Report':
          query = `
            SELECT 
              v.vehicle_number, v.owner_name,
              DATE_FORMAT(r.expiry_date, '%Y-%m-%d') as tax_expiry,
              r.status as tax_status
            FROM vehicles v
            JOIN renewals r ON r.vehicle_id = v.id AND r.type = 'Tax'
            WHERE v.is_deleted = FALSE
          `;
          if (startDate) {
            query += ' AND r.expiry_date >= ?';
            params.push(startDate);
          }
          if (endDate) {
            query += ' AND r.expiry_date <= ?';
            params.push(endDate);
          }
          if (city && city !== 'All') {
            query += ' AND v.city = ?';
            params.push(city);
          }
          if (ownerName && ownerName.trim()) {
            query += ' AND v.owner_name LIKE ?';
            params.push(`%${ownerName.trim()}%`);
          }
          break;

        case 'Party Report':
          query = `
            SELECT owner_name, vehicle_number, vehicle_type, city, DATE_FORMAT(registration_date, '%Y-%m-%d') as registration_date 
            FROM vehicles
            WHERE is_deleted = FALSE
          `;
          if (startDate) {
            query += ' AND registration_date >= ?';
            params.push(startDate);
          }
          if (endDate) {
            query += ' AND registration_date <= ?';
            params.push(endDate);
          }
          if (city && city !== 'All') {
            query += ' AND city = ?';
            params.push(city);
          }
          if (ownerName && ownerName.trim()) {
            query += ' AND owner_name LIKE ?';
            params.push(`%${ownerName.trim()}%`);
          }
          query += ' ORDER BY owner_name ASC';
          break;

        case 'All Detail Report':
          query = `
            SELECT 
              v.vehicle_number, v.owner_name, v.chassis_number, v.engine_number, v.vehicle_type, v.city,
              DATE_FORMAT(v.registration_date, '%Y-%m-%d') as registration_date,
              DATE_FORMAT(r1.expiry_date, '%Y-%m-%d') as tax_expiry,
              DATE_FORMAT(r2.expiry_date, '%Y-%m-%d') as fitness_expiry,
              DATE_FORMAT(r3.expiry_date, '%Y-%m-%d') as permit_expiry,
              DATE_FORMAT(r4.expiry_date, '%Y-%m-%d') as np_expiry,
              ip.policy_number as insurance_policy,
              DATE_FORMAT(ip.policy_end, '%Y-%m-%d') as insurance_expiry,
              v.class, v.make, v.model_year, v.cylinder, v.hp, v.rlw, v.uw, v.plw, v.sc_ind,
              DATE_FORMAT(v.tax_upto_date, '%Y-%m-%d') as tax_upto_date,
              DATE_FORMAT(v.tax_paid_date, '%Y-%m-%d') as tax_paid_date,
              v.tax_amount, v.tax_receipt_no, v.tax_penalty, v.tax_interest, v.tax_type
            FROM vehicles v
            LEFT JOIN renewals r1 ON r1.vehicle_id = v.id AND r1.type = 'Tax'
            LEFT JOIN renewals r2 ON r2.vehicle_id = v.id AND r2.type = 'Fitness'
            LEFT JOIN renewals r3 ON r3.vehicle_id = v.id AND r3.type = 'Permit'
            LEFT JOIN renewals r4 ON r4.vehicle_id = v.id AND r4.type = 'National Permit'
            LEFT JOIN insurance_policies ip ON ip.vehicle_id = v.id
            WHERE v.is_deleted = FALSE
          `;
          if (startDate) {
            query += ' AND v.registration_date >= ?';
            params.push(startDate);
          }
          if (endDate) {
            query += ' AND v.registration_date <= ?';
            params.push(endDate);
          }
          if (city && city !== 'All') {
            query += ' AND v.city = ?';
            params.push(city);
          }
          if (ownerName && ownerName.trim()) {
            query += ' AND v.owner_name LIKE ?';
            params.push(`%${ownerName.trim()}%`);
          }
          break;

        case 'City Wise Report':
          query = `
            SELECT city, vehicle_number, owner_name, vehicle_type 
            FROM vehicles 
            WHERE is_deleted = FALSE
          `;
          if (startDate) {
            query += ' AND registration_date >= ?';
            params.push(startDate);
          }
          if (endDate) {
            query += ' AND registration_date <= ?';
            params.push(endDate);
          }
          if (city && city !== 'All') {
            query += ' AND city = ?';
            params.push(city);
          }
          if (ownerName && ownerName.trim()) {
            query += ' AND owner_name LIKE ?';
            params.push(`%${ownerName.trim()}%`);
          }
          query += ' ORDER BY city ASC';
          break;

        case 'Inspection Report':
          query = `
            SELECT 
              v.vehicle_number, v.owner_name,
              DATE_FORMAT(r.expiry_date, '%Y-%m-%d') as fitness_expiry,
              r.status as fitness_status
            FROM vehicles v
            JOIN renewals r ON r.vehicle_id = v.id AND r.type = 'Fitness'
            WHERE v.is_deleted = FALSE
          `;
          if (startDate) {
            query += ' AND r.expiry_date >= ?';
            params.push(startDate);
          }
          if (endDate) {
            query += ' AND r.expiry_date <= ?';
            params.push(endDate);
          }
          if (city && city !== 'All') {
            query += ' AND v.city = ?';
            params.push(city);
          }
          if (ownerName && ownerName.trim()) {
            query += ' AND v.owner_name LIKE ?';
            params.push(`%${ownerName.trim()}%`);
          }
          break;

        default:
          query = 'SELECT * FROM vehicles WHERE is_deleted = FALSE';
      }

      const [rows] = await this.pool.query(query, params);

      // Save report generation metadata to generated_reports table
      const reportId = `rep_${Date.now()}`;
      const reportName = `${type} - ${new Date().toLocaleDateString()}`;
      await this.pool.query(
        'INSERT INTO generated_reports (id, report_name, report_type, generated_by) VALUES (?, ?, ?, ?)',
        [reportId, reportName, type, user?.firstName || 'System']
      );

      // Log activity
      const logId = `act_dyn_${Date.now()}`;
      await this.pool.query(
        'INSERT INTO audit_logs (id, user_id, role, module, action, details, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [logId, user?.sub || null, user?.role || 'Admin', 'Reports', 'Report Generated', `Generated ${type} Report`, '127.0.0.1']
      );

      return {
        success: true,
        report: {
          id: reportId,
          reportName,
          reportType: type,
          generatedBy: user?.firstName || 'System',
          generatedAt: new Date().toISOString()
        },
        data: rows
      };
    } catch (err) {
      console.error('Error generating report:', err);
      throw err;
    }
  }

  async getRenewalsList(search?: string, type?: string, status?: string) {
    try {
      let query = `
        SELECT * FROM (
          SELECT 
            CONCAT('r_', r.id) as id,
            v.id as vehicle_id,
            v.vehicle_number,
            v.owner_name,
            v.vehicle_type,
            r.type as renewal_type,
            DATE_FORMAT(r.expiry_date, '%Y-%m-%d') as expiry_date,
            r.status,
            DATEDIFF(r.expiry_date, CURDATE()) as days_left
          FROM renewals r
          JOIN vehicles v ON r.vehicle_id = v.id
          WHERE v.is_deleted = FALSE

          UNION ALL

          SELECT 
            CONCAT('p_', ip.id) as id,
            v.id as vehicle_id,
            v.vehicle_number,
            v.owner_name,
            v.vehicle_type,
            'Insurance' as renewal_type,
            DATE_FORMAT(ip.policy_end, '%Y-%m-%d') as expiry_date,
            CASE 
              WHEN ip.policy_end < CURDATE() THEN 'expired'
              WHEN ip.policy_end <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN 'due'
              ELSE 'renewed'
            END as status,
            DATEDIFF(ip.policy_end, CURDATE()) as days_left
          FROM insurance_policies ip
          JOIN vehicles v ON ip.vehicle_id = v.id
          WHERE v.is_deleted = FALSE
        ) as combined
        WHERE 1=1
      `;
      const params: any[] = [];

      if (search && search.trim()) {
        query += ' AND (vehicle_number LIKE ? OR owner_name LIKE ?)';
        const term = `%${search.trim()}%`;
        params.push(term, term);
      }

      if (type && type !== 'All') {
        query += ' AND renewal_type = ?';
        params.push(type);
      }

      if (status && status !== 'All') {
        query += ' AND status = ?';
        params.push(status.toLowerCase());
      }

      query += ' ORDER BY expiry_date ASC';

      const [rows] = await this.pool.query(query, params);
      return rows;
    } catch (err) {
      console.error('Error fetching renewals list from database:', err);
      return [];
    }
  }

  async syncRenewalAlerts() {
    try {
      // Find all renewals that are expired or due soon
      const [dueExpired] = await this.pool.query(`
        SELECT * FROM (
          SELECT 
            v.vehicle_number,
            r.type as renewal_type,
            DATE_FORMAT(r.expiry_date, '%Y-%m-%d') as expiry_date,
            r.status
          FROM renewals r
          JOIN vehicles v ON r.vehicle_id = v.id
          WHERE v.is_deleted = FALSE

          UNION ALL

          SELECT 
            v.vehicle_number,
            'Insurance' as renewal_type,
            DATE_FORMAT(ip.policy_end, '%Y-%m-%d') as expiry_date,
            CASE 
              WHEN ip.policy_end < CURDATE() THEN 'expired'
              WHEN ip.policy_end <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN 'due'
              ELSE 'renewed'
            END as status
          FROM insurance_policies ip
          JOIN vehicles v ON ip.vehicle_id = v.id
          WHERE v.is_deleted = FALSE
        ) as combined
        WHERE status IN ('expired', 'due')
      `);

      for (const item of (dueExpired as any[])) {
        const title = `${item.renewal_type} Expiry Alert: ${item.vehicle_number}`;
        const statusLabel = item.status === 'expired' ? 'has expired' : 'is due soon';
        const message = `The ${item.renewal_type} certificate for vehicle ${item.vehicle_number} ${statusLabel} (expires on ${item.expiry_date}).`;

        // Check if an unread notification already exists
        const [existing] = await this.pool.query(
          'SELECT id FROM notifications WHERE title = ? AND is_read = FALSE',
          [title]
        );

        if ((existing as any[]).length === 0) {
          const id = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          await this.pool.query(
            'INSERT INTO notifications (id, title, message, type) VALUES (?, ?, ?, ?)',
            [id, title, message, item.renewal_type]
          );
        }
      }
    } catch (err) {
      console.error('Error syncing renewal alerts:', err);
    }
  }

  async getNotifications() {
    try {
      await this.syncRenewalAlerts();
      const [rows] = await this.pool.query(
        'SELECT * FROM notifications WHERE is_read = FALSE ORDER BY created_at DESC'
      );
      return rows;
    } catch (err) {
      console.error('Error fetching notifications:', err);
      return [];
    }
  }

  async markNotificationAsRead(id: string) {
    try {
      await this.pool.query(
        'UPDATE notifications SET is_read = TRUE WHERE id = ?',
        [id]
      );
      return { success: true };
    } catch (err) {
      console.error(`Error marking notification ${id} as read:`, err);
      throw err;
    }
  }
}

