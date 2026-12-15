// The forms and filters of the admin screens (S10).
import { z } from 'zod';
import { BRANCH_ROLES, ROLES } from './constants.js';
import {
  emailSchema,
  nameSchema,
  optionalFilter,
  pagingSchema,
  phoneSchema,
  wholeNumber,
} from './schemaParts.js';

const roleSchema = z.enum(ROLES, { error: 'Choose a role.' });
const branchIdSchema = wholeNumber('Choose a branch.', 1, Number.MAX_SAFE_INTEGER);

// FR-AD-02: staff and managers have a branch, customers and admins have none.
function hasRightBranch(user) {
  const needsBranch = BRANCH_ROLES.includes(user.role);
  return needsBranch === (user.branchId !== undefined);
}
const BRANCH_RULE = {
  path: ['branchId'],
  message: 'Sales staff and branch managers need a branch. Other roles have none.',
};

// FR-AD-01: a new user gets a link to set the password, so no password is typed here.
export const newUserSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    role: roleSchema,
    branchId: optionalFilter(branchIdSchema),
  })
  .refine(hasRightBranch, BRANCH_RULE);

export const editUserSchema = z
  .object({
    name: nameSchema,
    phone: phoneSchema,
    role: roleSchema,
    branchId: optionalFilter(branchIdSchema),
  })
  .refine(hasRightBranch, BRANCH_RULE);

// What the admin can sort the list of users by.
export const USER_SORTS = ['name', 'role', 'branch', 'status'];

export const userListSchema = z.object({
  search: optionalFilter(z.string().trim().max(100, 'Use at most 100 characters.')),
  role: optionalFilter(roleSchema),
  branchId: optionalFilter(branchIdSchema),
  active: optionalFilter(z.enum(['yes', 'no'], { error: 'Choose active or inactive.' })),
  sort: optionalFilter(z.enum(USER_SORTS, { error: 'Choose a column to sort by.' })),
  dir: optionalFilter(z.enum(['asc', 'desc'], { error: 'Choose a direction.' })),
  ...pagingSchema.shape,
});

// Deactivate with false, reactivate with true: the same body for users, branches and checks.
export const activeSchema = z.object({ isActive: z.boolean({ error: 'Choose on or off.' }) });

// FR-AD-03.
export const branchSchema = z.object({
  name: z.string().trim().min(2, 'Enter the name of the branch.').max(100),
  city: z.string().trim().min(2, 'Enter the city.').max(50),
  address: z.string().trim().min(5, 'Enter the address.').max(200),
  phone: phoneSchema,
});

// FR-IN-11.
export const checklistItemSchema = z.object({
  category: z.string().trim().min(2, 'Enter the category.').max(50),
  name: z.string().trim().min(2, 'Enter the name of the check.').max(100),
});

export const moveSchema = z.object({
  direction: z.enum(['up', 'down'], { error: 'Choose up or down.' }),
});

// FR-AD-06.
export const activityListSchema = z.object({
  user: optionalFilter(z.string().trim().max(100, 'Use at most 100 characters.')),
  action: optionalFilter(z.string().trim().max(50, 'Use at most 50 characters.')),
  entityType: optionalFilter(z.string().trim().max(50, 'Use at most 50 characters.')),
  from: optionalFilter(z.iso.date('Choose a date.')),
  to: optionalFilter(z.iso.date('Choose a date.')),
  ...pagingSchema.shape,
});
