export type AdminUserStats = {
  id: string;
  email: string;
  displayName: string;
  characterCount: number;
  campaignCount: number;
  characterLimit: number;
  campaignLimit: number;
  isActive: boolean;
  role: 'user' | 'admin';
  createdAt: Date | null;
  updatedAt: Date | null;
  lastLoginAt: Date | null;
  lastCampaignAt: Date | null;
  lastCharacterAt: Date | null;
  lastCampaignName: string | null;
  lastCharacterName: string | null;
};

export type AdminWhitelistEntry = {
  id: string;
  email: string;
  addedBy: string;
  addedAt: Date;
  isActive: boolean;
};

export type AdminSystemLimits = {
  defaultCharacterLimit: number;
  defaultCampaignLimit: number;
};

export type AdminSectionId =
  | 'overview'
  | 'users'
  | 'whitelist'
  | 'system'
  | 'create-admin';

export type ConfirmActionKind =
  | 'reset-password'
  | 'deactivate'
  | 'reactivate'
  | 'purge-content';

export const DEFAULT_SYSTEM_LIMITS: AdminSystemLimits = {
  defaultCharacterLimit: 5,
  defaultCampaignLimit: 3,
};
