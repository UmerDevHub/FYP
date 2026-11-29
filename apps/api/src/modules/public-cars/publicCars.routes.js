import { carListSchema, idParamSchema } from '@v360/shared/schemas';
import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { getCar, getCarReport, listCars } from './publicCars.service.js';

// Public: no login. app.js registers this after the staff routes, so the words /manage, /arrivals
// and /stock are never read as an id.
export const publicCarsRouter = Router();

const readId = validate(idParamSchema, 'params');

publicCarsRouter.get('/', validate(carListSchema, 'query'), async (req, res) => {
  res.json(await listCars(req.valid.query));
});

publicCarsRouter.get('/:id', readId, async (req, res) => {
  res.json({ data: await getCar(req.valid.params.id) });
});

publicCarsRouter.get('/:id/inspection-report', readId, async (req, res) => {
  res.json({ data: await getCarReport(req.valid.params.id) });
});
