import { ROLE } from '@v360/shared/constants';
import { idParamSchema } from '@v360/shared/schemas';
import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { deleteFavourite, listFavourites, saveFavourite } from './favourites.service.js';

// A customer, and only their own saved cars. The id in the address is the id of the car.
export const favouritesRouter = Router();
favouritesRouter.use(authenticate, requireRole(ROLE.CUSTOMER));

const readId = validate(idParamSchema, 'params');

favouritesRouter.get('/', async (req, res) => {
  res.json({ data: await listFavourites(req.user.id) });
});

favouritesRouter.put('/:id', readId, async (req, res) => {
  res.json({ data: await saveFavourite(req.user.id, req.valid.params.id) });
});

favouritesRouter.delete('/:id', readId, async (req, res) => {
  res.json({ data: await deleteFavourite(req.user.id, req.valid.params.id) });
});
