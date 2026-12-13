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

export const usersRouter = Router();
usersRouter.use(authenticate, requireRole(ROLE.ADMIN));

const readId = validate(idParamSchema, 'params');

usersRouter.get('/', validate(userListSchema, 'query'), async (req, res) => {
  const result = await listUsers(req.valid.query);
  res.json(result);
});

usersRouter.post('/', validate(newUserSchema), async (req, res) => {
  const user = await createUser(req.user, req.valid.body);
  res.status(201).json({ data: user });
});

usersRouter.patch('/:id', readId, validate(editUserSchema), async (req, res) => {
  const user = await editUser(req.user, req.valid.params.id, req.valid.body);
  res.json({ data: user });
});

usersRouter.patch('/:id/active', readId, validate(activeSchema), async (req, res) => {
  const { isActive } = req.valid.body;
  const user = await setUserActive(req.user, req.valid.params.id, isActive);
  res.json({ data: user });
});
