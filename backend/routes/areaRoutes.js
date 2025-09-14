import express from "express";
import { getAllAreas, getAreasHierarchy, getAreasByCity } from '../controllers/areaController.js';

const router = express.Router();

router.get('/areas', getAllAreas);
router.get('/areas-hierarchy', getAreasHierarchy);
router.get('/areas/city/:cityId', getAreasByCity);

export default router;