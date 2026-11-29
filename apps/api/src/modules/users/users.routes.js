import { ROLE } from '@v360/shared/constants';
import {
  activeSchema,
  editUserSchema,
  idParamSchema,
  newUserSchema,
  userListSchema,
} from '@v360/shared/schemas';
import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { createUser, editUser, listUsers, setUserActive } from './users.service.js';

// Every route here is for an admin only (UC-33).
export const usersRouter = Router();
usersRouter.use(authenticate, requireRole(ROLE.ADMIN));

const readId = validate(idParamSchema, 'params');

usersRouter.get('/', validate(userListSchema, 'query'), async (req, res) => {
  res.json(await listUsers(req.valid.query));
});

usersRouter.post('/', validate(newUserSchema), async (req, res) => {
  res.status(201).json({ data: await createUser(req.user, req.valid.body) });
});

usersRouter.patch('/:id', readId, validate(editUserSchema), async (req, res) => {
  res.json({ data: await editUser(req.user, req.valid.params.id, req.valid.body) });
});

usersRouter.patch('/:id/active', readId, validate(activeSchema), async (req, res) => {
  const { isActive } = req.valid.body;
  res.json({ data: await setUserActive(req.user, req.valid.params.id, isActive) });
});
