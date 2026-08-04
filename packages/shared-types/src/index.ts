/**
 * Study Karnataka Shared Types
 */

export type Language = 'en' | 'kn';

export enum PreparationLanguage {
  ENGLISH = 'en',
  KANNADA = 'kn',
}

export interface StudentLanguagePreference {
  language: PreparationLanguage;
  isLocked: boolean;
  lockedAt?: Date | string | null;
}

export enum SystemRole {
  SUPER_ADMIN = 'Super Admin',
  CONTENT_MANAGER = 'Content Manager',
  CONTENT_REVIEWER = 'Content Reviewer',
  SUPPORT_EXECUTIVE = 'Support Executive',
}

export type AccountStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type AccountType = 'STUDENT' | 'ADMIN';

export type AuditLogAction =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'LOGIN'
  | 'LOGOUT'
  | 'PERMISSION_CHANGE';

export interface Role {
  id: string;
  name: SystemRole | string;
  description?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Permission {
  id: string;
  code: string;
  name: string;
  description?: string | null;
}

export interface User {
  id: string;
  email: string;
  mobile?: string | null;
  fullName: string;
  accountType: AccountType;
  accountStatus: AccountStatus;
  preparationLanguage: PreparationLanguage;
  isLanguageLocked: boolean;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  accountStatus: AccountStatus;
  isActive: boolean;
  roles: Role[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface AdminAuditLog {
  id: string;
  adminUserId: string;
  action: AuditLogAction | string;
  module: string;
  recordType?: string | null;
  recordId?: string | null;
  previousValue?: Record<string, unknown> | null;
  newValue?: Record<string, unknown> | null;
  reason?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: Date | string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: PaginationMeta | Record<string, unknown>;
  timestamp: string;
}

export interface HealthStatus {
  status: 'ok' | 'degraded' | 'error';
  api: boolean;
  database: boolean;
  version: string;
  environment: string;
  timestamp: string;
}
