import express from "express";

const router = express.Router();

import {
    createRole,
    updateRole,
    deleteRole,
    getAllRoles
} from "../controllers/role.controller.js";

import { verifyToken, isSuperAdmin } from '../middleware/auth.middleware.js'

// router.use(verifyToken);

router.post("/",
    // isSuperAdmin,
    createRole);
router.put("/:roleId",isSuperAdmin, updateRole);
router.delete("/:roleId", deleteRole);
router.get("/", getAllRoles);

export default router;