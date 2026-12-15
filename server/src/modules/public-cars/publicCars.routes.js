import { carListSchema, idParamSchema } from '@v360/shared/schemas';
import { Router } from 'express';
import { sendInspectionPdf } from '../../lib/inspectionPdf.js';
import { validate } from '../../middleware/validate.js';
import {
  getCar,
  getCarFacets,
  getCarReport,
  getCarReportPdf,
  listCars,
} from './publicCars.service.js';

// Registered after staff vehicle routes in app.js so /manage, /arrivals, and /stock match first
export const publicCarsRouter = Router();

const readId = validate(idParamSchema, 'params');

publicCarsRouter.get('/', validate(carListSchema, 'query'), async (req, res) => {
  const result = await listCars(req.valid.query);
  res.json(result);
});

// Before /:id, so "facets" is not read as a car id
publicCarsRouter.get('/facets', async (req, res) => {
  const facets = await getCarFacets();
  res.json({ data: facets });
});

publicCarsRouter.get('/:id', readId, async (req, res) => {
  const car = await getCar(req.valid.params.id);
  res.json({ data: car });
});

publicCarsRouter.get('/:id/inspection-report', readId, async (req, res) => {
  const report = await getCarReport(req.valid.params.id);
  res.json({ data: report });
});

publicCarsRouter.get('/:id/inspection-report/pdf', readId, async (req, res) => {
  const report = await getCarReportPdf(req.valid.params.id);
  sendInspectionPdf(res, report);
});
