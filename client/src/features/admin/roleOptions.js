import { ROLE } from '@v360/shared/constants';

export const ROLE_LABELS = {
  [ROLE.CUSTOMER]: 'Customer',
  [ROLE.SALES_STAFF]: 'Sales staff',
  [ROLE.BRANCH_MANAGER]: 'Branch manager',
  [ROLE.ADMIN]: 'Admin',
};

export const ROLE_OPTIONS = [];
for (const [role, label] of Object.entries(ROLE_LABELS)) {
  ROLE_OPTIONS.push({ value: role, label });
}
