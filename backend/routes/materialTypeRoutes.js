import express from "express";
import { getAllMaterialTypes } from '../controllers/materialTypeController.js';

const router = express.Router();

router.get('/', getAllMaterialTypes);


export default router;