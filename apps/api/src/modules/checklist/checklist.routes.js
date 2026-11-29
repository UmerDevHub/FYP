import { ROLE } from '@v360/shared/constants';
import { activeSchema, checklistItemSchema, idParamSchema, moveSchema } from '@v360/shared/schemas';
import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { findAllItems } from './checklist.repository.js';
import { addItem, changeItem, moveItem } from './checklist.service.js';

// Every route here is for an admin only (FR-IN-11).
export const checklistRouter = Router();
checklistRouter.use(authenticate, requireRole(ROLE.ADMIN));

const readId = validate(idParamSchema, 'params');

checklistRouter.get('/', async (req, res) => {
  res.json({ data: await findAllItems() });
});

checklistRouter.post('/', validate(checklistItemSchema), async (req, res) => {
  res.status(201).json({ data: await addItem(req.user, req.valid.body) });
});

checklistRouter.patch('/:id', readId, validate(checklistItemSchema), async (req, res) => {
  const { id } = req.valid.params;
  res.json({ data: await changeItem(req.user, id, req.valid.body, 'check_edited') });
});

checklistRouter.patch('/:id/active', readId, validate(activeSchema), async (req, res) => {
  const { id } = req.valid.params;
  res.json({ data: await changeItem(req.user, id, req.valid.body, 'check_turned_on_or_off') });
});

checklistRouter.post('/:id/move', readId, validate(moveSchema), async (req, res) => {
  await moveItem(req.user, req.valid.params.id, req.valid.body.direction);
  res.json({ data: await findAllItems() });
});
