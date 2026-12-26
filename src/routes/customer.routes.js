import express from "express";
import {
  createCustomer,
  getAllCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
} from "../controllers/customer.controller.js";
import {
  customerIdSchema,
  createCustomerSchema,
  updateCustomerSchema,
  listCustomersQuerySchema,
} from "../validators/customer.validator.js";
import { validate } from "../middleware/validate.middleware.js";

const router = express.Router();

/**
 * @openapi
 * /api/customers:
 *   post:
 *     tags:
 *       - Customers
 *     summary: Create a new customer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCustomerRequest'
 *     responses:
 *       201:
 *         description: Customer created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CustomerResponse'
 *       400:
 *         description: Validation failed or invalid JSON payload
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *   get:
 *     tags:
 *       - Customers
 *     summary: Get all customers with search, sorting, and pagination
 *     parameters:
 *       - in: query
 *         name: search
 *         required: false
 *         description: Search by customer name or phone (case-insensitive)
 *         schema:
 *           type: string
 *           example: Ravi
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
 *         description: Number of records per page (max 100)
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *       - in: query
 *         name: sortOrder
 *         required: false
 *         description: Sort by creation date (createdAt)
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *     responses:
 *       200:
 *         description: Paginated list of customers
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CustomerListResponse'
 *       400:
 *         description: Invalid query parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 */
router
  .route("/")
  .post(validate(createCustomerSchema), createCustomer)
  .get(validate(listCustomersQuerySchema, "query"), getAllCustomers);

/**
 * @openapi
 * /api/customers/{id}:
 *   get:
 *     tags:
 *       - Customers
 *     summary: Get customer by ID with purchasing history and summary
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: MongoDB ObjectId of the customer
 *         schema:
 *           type: string
 *           example: 676a1f2c9b8d4e1a2c3d4e5f
 *     responses:
 *       200:
 *         description: Customer fetched successfully with purchase history and totals
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CustomerDetailsResponse'
 *       400:
 *         description: Invalid customer ID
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
 *   put:
 *     tags:
 *       - Customers
 *     summary: Update customer by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: MongoDB ObjectId of the customer
 *         schema:
 *           type: string
 *           example: 676a1f2c9b8d4e1a2c3d4e5f
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateCustomerRequest'
 *     responses:
 *       200:
 *         description: Customer updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CustomerResponse'
 *       400:
 *         description: Validation failed or invalid customer ID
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
 *   delete:
 *     tags:
 *       - Customers
 *     summary: Delete customer by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: MongoDB ObjectId of the customer
 *         schema:
 *           type: string
 *           example: 676a1f2c9b8d4e1a2c3d4e5f
 *     responses:
 *       200:
 *         description: Customer deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CustomerResponse'
 *       400:
 *         description: Invalid customer ID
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
 *       409:
 *         description: Cannot delete customer with existing sales records
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router
  .route("/:id")
  .get(validate(customerIdSchema, "params"), getCustomerById)
  .put(
    validate(customerIdSchema, "params"),
    validate(updateCustomerSchema),
    updateCustomer
  )
  .delete(validate(customerIdSchema, "params"), deleteCustomer);

export default router;
