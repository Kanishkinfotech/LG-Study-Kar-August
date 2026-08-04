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
  phone?: string | null;
  fullName: string;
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
  isActive: boolean;
  roles: Role[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface AdminAuditLog {
  id: string;
  adminUserId: string;
  action: string;
  entity: string;
  entityId?: string | null;
  details?: Record<string, unknown> | null;
  ipAddress?: string | null;
  createdAt: Date | string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: Record<string, unknown>;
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
