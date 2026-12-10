export type UserRole = 'admin' | 'staff';

export type DependencyLevel = 'Grau I' | 'Grau II' | 'Grau III';

export type GeneralStateOption =
  | 'Estável / Bem'
  | 'Sonolento'
  | 'Agitado'
  | 'Apático'
  | 'Queixa de dor';

export type FeedingStatusOption =
  | 'Aceitou bem'
  | 'Aceitou parcialmente'
  | 'Recusou';

export type HydrationStatusOption =
  | 'Adequada'
  | 'Baixa'
  | 'Necessita estímulo';

export type HygieneStatusOption =
  | 'Realizado (aspersão)'
  | 'Banho no leito'
  | 'Higiene íntima';

export interface ClinicDifferential {
  title: string;
  description: string;
  icon: string;
}

export interface ClinicConfig {
  clinicName: string;
  tagline: string;
  legalName: string;
  cnpj: string;
  address: string;
  cityState: string;
  phone: string;
  whatsapp: string;
  email: string;
  technicalManager: string;
  primaryColor: string;
  secondaryColor: string;
  logoUrl?: string;
  differentials: ClinicDifferential[];
  infrastructure: string[];
}

export interface StaffProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  professionalRegistry: string;
  active: boolean;
}

export interface Resident {
  id: string;
  fullName: string;
  birthDate: string;
  roomBed: string;
  dependencyLevel: DependencyLevel;
  photoUrl?: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  medicalAlerts?: string;
  active: boolean;
  createdAt: string;
}

export interface DailyRecord {
  id: string;
  residentId: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  recordDate: string;
  generalState: GeneralStateOption | string;
  feedingStatus: FeedingStatusOption | string;
  hydrationStatus: HydrationStatusOption | string;
  hygieneStatus: HygieneStatusOption | string;
  diapersUsed: number;
  intercurrences?: string;
  isAmendment: boolean;
  parentRecordId?: string;
  createdAt: string;
}