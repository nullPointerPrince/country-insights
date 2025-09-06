import express from 'express';
import { getRegionInsights } from '../controller/regionController.js';

const router = express.Router();

router.get('/', getRegionInsights);

export default router;