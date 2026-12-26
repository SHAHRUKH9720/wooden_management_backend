import express from "express";
import {
  createSale,
  getAllSales,
  getDueSales,
  getSaleById,
  updateSale,
  deleteSale,
} from "../controllers/sale.controller.js";
import {
  saleIdSchema,
  createSaleSchema,
  updateSaleSchema,
  listSalesQuerySchema,
} from "../validators/sale.validator.js";
import { validate } from "../middleware/validate.middleware.js";

const router = express.Router();

/**
 * @openapi
 * /api/sales:
 *   post:
 *     tags:
 *       - Sales
 *     summary: Create a new sale with full payment
 *     description: >
 *       Records a wood sale for an existing customer. totalAmount is calculated
 *       automatically on the server (quantity * pricePerKg). Use paymentMethod
 *       "due" for unpaid sales (payment.amount is set to 0 and paymentDate to null).
 *       For paid modes (cash, UPI, bank transfer), payment.amount must equal totalAmount.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateSaleRequest'
 *     responses:
 *       201:
 *         description: Sale created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SaleResponse'
 *       400:
 *         description: Validation failed or payment amount does not equal totalAmount
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       404:
 *         description: Customer not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   get:
 *     tags:
 *       - Sales
 *     summary: Get all sales with search, filters, sorting, and pagination
 *     parameters:
 *       - in: query
 *         name: search
 *         required: false
 *         description: Search by customer name or phone (case-insensitive)
 *         schema:
 *           type: string
 *           example: Ravi
 *       - in: query
 *         name: customer
 *         required: false
 *         description: Filter by Customer ObjectId
 *         schema:
 *           type: string
 *           example: 676a1f2c9b8d4e1a2c3d4e5f
 *       - in: query
 *         name: paymentMethod
 *         required: false
 *         description: Filter by payment method
 *         schema:
 *           type: string
 *           enum: [cash, UPI, bank transfer, due]
 *       - in: query
 *         name: startDate
 *         required: false
 *         description: Filter sales on or after this date (ISO date, e.g. 2026-12-01)
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         required: false
 *         description: Filter sales on or before this date (ISO date, e.g. 2026-12-31)
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: page
 *         required: false
 *         description: Page number (starts from 1)
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         required: false
 *         description: Records per page (max 100)
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *       - in: query
 *         name: sortOrder
 *         required: false
 *         description: Sort by saleDate
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *     responses:
 *       200:
 *         description: Paginated list of sales with populated customer details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SaleListResponse'
 *       400:
 *         description: Invalid query parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 */
router
  .route("/")
  .post(validate(createSaleSchema), createSale)
  .get(validate(listSalesQuerySchema, "query"), getAllSales);

/**
 * @openapi
 * /api/sales/due:
 *   get:
 *     tags:
 *       - Sales
 *     summary: Get all due (unpaid) sales
 *     description: >
 *       Returns a paginated list of sales where payment.paymentMethod is "due",
 *       with populated customer details. Supports the same search, customer,
 *       date range, sorting, and pagination query parameters as GET /api/sales.
 *     parameters:
 *       - in: query
 *         name: search
 *         required: false
 *         description: Search by customer name or phone (case-insensitive)
 *         schema:
 *           type: string
 *           example: Ravi
 *       - in: query
 *         name: customer
 *         required: false
 *         description: Filter by Customer ObjectId
 *         schema:
 *           type: string
 *       - in: query
 *         name: startDate
 *         required: false
 *         description: Filter due sales on or after this date (ISO date, e.g. 2026-12-01)
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         required: false
 *         description: Filter due sales on or before this date (ISO date, e.g. 2026-12-31)
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: page
 *         required: false
 *         description: Page number (starts from 1)
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         required: false
 *         description: Records per page (max 100)
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *       - in: query
 *         name: sortOrder
 *         required: false
 *         description: Sort by saleDate
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *     responses:
 *       200:
 *         description: Paginated list of due sales with populated customer details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SaleListResponse'
 *       400:
 *         description: Invalid query parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 */
// Must stay before "/:id" so Express doesn't treat "due" as a sale ObjectId
router.get("/due", validate(listSalesQuerySchema, "query"), getDueSales);

/**
 * @openapi
 * /api/sales/{id}:
 *   get:
 *     tags:
 *       - Sales
 *     summary: Get sale details by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: MongoDB ObjectId of the sale
 *         schema:
 *           type: string
 *           example: 676a2a9e9b8d4e1a2c3d4e99
 *     responses:
 *       200:
 *         description: Sale fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SaleResponse'
 *       400:
 *         description: Invalid sale ID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       404:
 *         description: Sale not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   put:
 *     tags:
 *       - Sales
 *     summary: Update sale by ID
 *     description: >
 *       Updates one or more sale fields. totalAmount is recalculated on the server.
 *       You can convert a "due" sale into a paid mode (cash, UPI, bank transfer) by
 *       sending payment.paymentMethod (payment.amount defaults to totalAmount and
 *       paymentDate defaults to now when omitted). For paid modes, explicit
 *       payment.amount must equal totalAmount.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: MongoDB ObjectId of the sale
 *         schema:
 *           type: string
 *           example: 676a2a9e9b8d4e1a2c3d4e99
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateSaleRequest'
 *     responses:
 *       200:
 *         description: Sale updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SaleResponse'
 *       400:
 *         description: Validation failed or payment amount mismatch
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       404:
 *         description: Sale or referenced customer not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   delete:
 *     tags:
 *       - Sales
 *     summary: Delete sale by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: MongoDB ObjectId of the sale
 *         schema:
 *           type: string
 *           example: 676a2a9e9b8d4e1a2c3d4e99
 *     responses:
 *       200:
 *         description: Sale deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SaleResponse'
 *       400:
 *         description: Invalid sale ID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       404:
 *         description: Sale not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router
  .route("/:id")
  .get(validate(saleIdSchema, "params"), getSaleById)
  .put(
    validate(saleIdSchema, "params"),
    validate(updateSaleSchema),
    updateSale
  )
  .delete(validate(saleIdSchema, "params"), deleteSale);

export default router;
