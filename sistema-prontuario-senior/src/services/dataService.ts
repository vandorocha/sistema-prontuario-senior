import { defaultClinicConfig } from '../config/clinicConfig';
import {
  generateInitialMockRecords,
  INITIAL_MOCK_RESIDENTS,
  MOCK_STAFF_USERS,
} from '../data/mockData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { ClinicConfig, DailyRecord, Resident, StaffProfile } from '../types';

const STORAGE_KEYS = {
  RESIDENTS: 'sps_demo_residents_v1',
  RECORDS: 'sps_demo_records_v1',
  CURRENT_USER: 'sps_demo_user_v1',
};

interface SupabaseRecordRow {
  id: string;
  resident_id: string;
  author_id: string;
  record_date: string;
  general_state: string;
  feeding_status: string;
  hydration_status: string;
  hygiene_status: string;
  diapers_used: number;
  intercurrences: string | null;
  is_amendment: boolean;
  parent_record_id: string | null;
  created_at: string;
  profiles?: {
    full_name: string;
    professional_registry: string | null;
  } | null;
}

function ensureDemoStorage(): void {
  if (!localStorage.getItem(STORAGE_KEYS.RESIDENTS)) {
    localStorage.setItem(STORAGE_KEYS.RESIDENTS, JSON.stringify(INITIAL_MOCK_RESIDENTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.RECORDS)) {
    localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(generateInitialMockRecords()));
  }
}

export const dataService = {
  isDemoMode(): boolean {
    return !isSupabaseConfigured || Boolean(localStorage.getItem(STORAGE_KEYS.CURRENT_USER));
  },

  resetDemoData(): void {
    localStorage.setItem(STORAGE_KEYS.RESIDENTS, JSON.stringify(INITIAL_MOCK_RESIDENTS));
    localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(generateInitialMockRecords()));
  },

  async getClinicConfig(): Promise<ClinicConfig> {
    if (supabase && !this.isDemoMode()) {
      const { data } = await supabase.from('clinic_settings').select('*').limit(1).single();
      if (data) {
        return {
          ...defaultClinicConfig,
          clinicName: data.clinic_name,
          legalName: data.legal_name || defaultClinicConfig.legalName,
          cnpj: data.cnpj || defaultClinicConfig.cnpj,
          address: data.address || defaultClinicConfig.address,
          phone: data.phone || defaultClinicConfig.phone,
          whatsapp: data.whatsapp || defaultClinicConfig.whatsapp,
          technicalManager: data.technical_manager || defaultClinicConfig.technicalManager,
          logoUrl: data.logo_url || defaultClinicConfig.logoUrl,
          primaryColor: data.primary_color || defaultClinicConfig.primaryColor,
        };
      }
    }
    return defaultClinicConfig;
  },

  async getResidents(): Promise<Resident[]> {
    if (supabase && !this.isDemoMode()) {
      const { data, error } = await supabase
        .from('residents')
        .select('*')
        .eq('active', true)
        .order('room_bed', { ascending: true });

      if (error) throw error;
      return (data || []).map((row) => ({
        id: row.id,
        fullName: row.full_name,
        birthDate: row.birth_date,
        roomBed: row.room_bed,
        dependencyLevel: row.dependency_level,
        photoUrl: row.photo_url ?? undefined,
        emergencyContactName: row.emergency_contact_name,
        emergencyContactPhone: row.emergency_contact_phone,
        medicalAlerts: row.medical_alerts ?? undefined,
        active: row.active,
        createdAt: row.created_at,
      }));
    }

    ensureDemoStorage();
    const raw = localStorage.getItem(STORAGE_KEYS.RESIDENTS);
    const list: Resident[] = raw ? JSON.parse(raw) : [];
    return list.filter((r) => r.active);
  },

  async getResidentById(id: string): Promise<Resident | null> {
    const residents = await this.getResidents();
    return residents.find((r) => r.id === id) || null;
  },

  async createResident(
    payload: Omit<Resident, 'id' | 'active' | 'createdAt'>
  ): Promise<Resident> {
    if (supabase && !this.isDemoMode()) {
      const { data, error } = await supabase
        .from('residents')
        .insert({
          full_name: payload.fullName,
          birth_date: payload.birthDate,
          room_bed: payload.roomBed,
          dependency_level: payload.dependencyLevel,
          photo_url: payload.photoUrl || null,
          emergency_contact_name: payload.emergencyContactName,
          emergency_contact_phone: payload.emergencyContactPhone,
          medical_alerts: payload.medicalAlerts || null,
        })
        .select()
        .single();

      if (error) throw error;
      return {
        id: data.id,
        fullName: data.full_name,
        birthDate: data.birth_date,
        roomBed: data.room_bed,
        dependencyLevel: data.dependency_level,
        photoUrl: data.photo_url ?? undefined,
        emergencyContactName: data.emergency_contact_name,
        emergencyContactPhone: data.emergency_contact_phone,
        medicalAlerts: data.medical_alerts ?? undefined,
        active: data.active,
        createdAt: data.created_at,
      };
    }

    ensureDemoStorage();
    const residents = await this.getResidents();
    const newResident: Resident = {
      ...payload,
      id: `res-${Date.now()}`,
      active: true,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.RESIDENTS, JSON.stringify([...residents, newResident]));
    return newResident;
  },

  async getDailyRecords(filters?: {
    residentId?: string;
    monthYear?: string;
  }): Promise<DailyRecord[]> {
    let records: DailyRecord[];

    if (supabase && !this.isDemoMode()) {
      let query = supabase
        .from('daily_records')
        .select(`
          *,
          profiles:author_id (full_name, professional_registry)
        `)
        .order('record_date', { ascending: false })
        .order('created_at', { ascending: false });

      if (filters?.residentId) {
        query = query.eq('resident_id', filters.residentId);
      }

      const { data, error } = await query;
      if (error) throw error;

      records = ((data as SupabaseRecordRow[]) || []).map((row) => ({
        id: row.id,
        residentId: row.resident_id,
        authorId: row.author_id,
        authorName: row.profiles?.full_name || 'Profissional',
        authorRole: row.profiles?.professional_registry || 'Equipe Clínica',
        recordDate: row.record_date,
        generalState: row.general_state,
        feedingStatus: row.feeding_status,
        hydrationStatus: row.hydration_status,
        hygieneStatus: row.hygiene_status,
        diapersUsed: row.diapers_used,
        intercurrences: row.intercurrences ?? undefined,
        isAmendment: row.is_amendment,
        parentRecordId: row.parent_record_id ?? undefined,
        createdAt: row.created_at,
      }));
    } else {
      ensureDemoStorage();
      const raw = localStorage.getItem(STORAGE_KEYS.RECORDS);
      records = raw ? JSON.parse(raw) : [];
    }

    return records
      .filter((rec) => {
        if (filters?.residentId && rec.residentId !== filters.residentId) return false;
        if (filters?.monthYear && !rec.recordDate.startsWith(filters.monthYear)) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async createDailyRecord(
    payload: Omit<DailyRecord, 'id' | 'createdAt' | 'authorName' | 'authorRole'>,
    author: StaffProfile
  ): Promise<DailyRecord> {
    if (supabase && !this.isDemoMode()) {
      const { data, error } = await supabase
        .from('daily_records')
        .insert({
          resident_id: payload.residentId,
          author_id: author.id,
          record_date: payload.recordDate,
          general_state: payload.generalState,
          feeding_status: payload.feedingStatus,
          hydration_status: payload.hydrationStatus,
          hygiene_status: payload.hygieneStatus,
          diapers_used: payload.diapersUsed,
          intercurrences: payload.intercurrences || null,
          is_amendment: payload.isAmendment,
          parent_record_id: payload.parentRecordId || null,
        })
        .select()
        .single();

      if (error) throw error;
      return {
        ...payload,
        id: data.id,
        authorName: author.fullName,
        authorRole: author.professionalRegistry,
        createdAt: data.created_at,
      };
    }

    ensureDemoStorage();
    const existing = await this.getDailyRecords();
    const newRecord: DailyRecord = {
      ...payload,
      id: `rec-${Date.now()}`,
      authorId: author.id,
      authorName: author.fullName,
      authorRole: author.professionalRegistry,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify([newRecord, ...existing]));
    return newRecord;
  },

  getDemoUsers(): StaffProfile[] {
    return MOCK_STAFF_USERS;
  },

  getCurrentDemoUser(): StaffProfile | null {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return raw ? JSON.parse(raw) : null;
  },

  loginDemo(userId?: string): StaffProfile {
    const user =
      MOCK_STAFF_USERS.find((u) => u.id === userId) || MOCK_STAFF_USERS[0];
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    ensureDemoStorage();
    return user;
  },

  logoutDemo(): void {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },
};