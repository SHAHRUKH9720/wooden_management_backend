import express from "express";
import { getDashboardStats } from "../controllers/dashboard.controller.js";

const router = express.Router();

/**
 * @openapi
 * /api/dashboard/stats:
 *   get:
 *     tags:
 *       - Dashboard
 *     summary: Get business dashboard statistics
 *     description: >
 *       Returns overall totals (customers, sales, wood sold in kg, revenue,
 *       amount collected), today's sales summary, and rolling 12-month sales
 *       statistics calculated via MongoDB aggregation.
 *     responses:
 *       200:
 *         description: Dashboard statistics fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DashboardStatsResponse'
 */
router.get("/stats", getDashboardStats);

export default router;
