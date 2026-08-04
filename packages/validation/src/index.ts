import { z } from 'zod';
import { PreparationLanguage } from '@study-karnataka/shared-types';

/**
 * Language Architecture Schemas
 */
export const PreparationLanguageSchema = z.nativeEnum(PreparationLanguage);

export const SelectLanguageSchema = z.object({
  language: PreparationLanguageSchema,
});

export const StudentOnboardingSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  preparationLanguage: PreparationLanguageSchema,
});

/**
 * Helper to check if a student can update their preparation language.
 * Frozen rule: The preparation language becomes locked after the study plan begins.
 */
export function canUpdatePreparationLanguage(isLanguageLocked: boolean): boolean {
  return !isLanguageLocked;
}

export function validateLanguageUpdate(
  _currentLanguage: PreparationLanguage,
  _newLanguage: PreparationLanguage,
  isLocked: boolean
): { allowed: boolean; reason?: string } {
  if (isLocked) {
    return {
      allowed: false,
      reason: 'Preparation language is locked once your study plan has commenced.',
    };
  }
  return { allowed: true };
}

/**
 * Common Field & Format Validation Schemas
 */
export const IndianMobileNumberSchema = z
  .string()
  .regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile number. Must be 10 digits starting with 6-9.');

export const UUIDSchema = z.string().uuid('Invalid UUID format');

export const EmailSchema = z.string().email('Invalid email format');

export const AccountStatusSchema = z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED']);
export const AccountTypeSchema = z.enum(['STUDENT', 'ADMIN']);

export const PaginationQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 1))
    .pipe(z.number().min(1)),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 10))
    .pipe(z.number().min(1).max(100)),
});

export const BasicAccountFieldsSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: EmailSchema,
  mobile: IndianMobileNumberSchema.optional(),
  preparationLanguage: PreparationLanguageSchema.default(PreparationLanguage.KANNADA),
});

/**
 * Environment Validation Schema
 */
export const EnvSchema = z.object({
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  PORT: z.string().default('4000').transform((val) => parseInt(val, 10)),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_NAME: z.string().default('Study Karnataka Platform'),
  APP_VERSION: z.string().default('1.0.0'),
  PUBLIC_WEB_URL: z.string().default('http://localhost:3000'),
  STUDENT_WEB_URL: z.string().default('http://localhost:3002'),
  ADMIN_WEB_URL: z.string().default('http://localhost:3001'),
  API_URL: z.string().default('http://localhost:4000'),
});

/**
 * User & Admin Validation Schemas
 */
export const UserRegistrationSchema = z.object({
  email: EmailSchema,
  mobile: IndianMobileNumberSchema.optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(2),
  preparationLanguage: PreparationLanguageSchema.default(PreparationLanguage.KANNADA),
});

export const AdminRegistrationSchema = z.object({
  email: EmailSchema,
  password: z.string().min(8),
  fullName: z.string().min(2),
  roleIds: z.array(UUIDSchema).min(1, 'At least one role must be assigned'),
});
