import mongoose from "mongoose";
import Customer from "../models/customer.model.js";
import Sale, { roundToTwo } from "../models/sale.model.js";
import { sendSuccess, sendPaginated, sendError } from "../utils/apiResponse.js";
import { escapeRegex } from "../utils/escapeRegex.js";

const roundToThree = (value) =>
  Math.round((value + Number.EPSILON) * 1000) / 1000;

// @desc    Create a new customer
// @route   POST /api/customers
export const createCustomer = async (req, res) => {
  const { name, phone, address, notes } = req.body;

  const customer = await Customer.create({
    name,
    phone,
    address,
    notes,
    
  });

  return sendSuccess(res, 201, "Customer created successfully", customer);
};

// @desc    Get all customers (with search, sorting, and pagination)
// @route   GET /api/customers
export const getAllCustomers = async (req, res) => {
  const { search, page, limit, sortOrder } = req.validatedQuery;

  const filter = {};
  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: safeRegex }, { phone: safeRegex }];
  }

  const sort = { createdAt: sortOrder === "asc" ? 1 : -1 };
  const skip = (page - 1) * limit;

  const [customers, totalRecords] = await Promise.all([
    Customer.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Customer.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalRecords / limit);

  return sendPaginated(res, customers, {
    totalRecords,
    currentPage: page,
    totalPages,
    limit,
  });
};

// @desc    Get single customer by ID with purchasing history and summary
// @route   GET /api/customers/:id
export const getCustomerById = async (req, res) => {
  const customer = await Customer.findById(req.params.id).lean();

  if (!customer) {
    return sendError(res, 404, "Customer not found");
  }

  // Aggregation pipelines do not auto-cast string IDs to ObjectId
  const customerObjectId = new mongoose.Types.ObjectId(req.params.id);

  const [result] = await Sale.aggregate([
    { $match: { customer: customerObjectId } },
    { $sort: { saleDate: -1, createdAt: -1 } },
    {
      $facet: {
        summary: [
          {
            $group: {
              _id: null,
              totalTransactions: { $sum: 1 },
              totalQuantityKg: { $sum: "$quantity" },
              totalAmountSpent: { $sum: "$totalAmount" },
              totalPaid: { $sum: "$payment.amount" },
              totalDue: {
                $sum: {
                  $cond: [
                    { $eq: ["$payment.paymentMethod", "due"] },
                    "$totalAmount",
                    0,
                  ],
                },
              },
            },
          },
        ],
        purchaseHistory: [
          {
            $project: {
              _id: 0,
              saleId: "$_id",
              saleDate: 1,
              quantity: 1,
              pricePerKg: 1,
              totalAmount: 1,
              paymentMethod: "$payment.paymentMethod",
            },
          },
        ],
      },
    },
  ]);

  const stats = result?.summary[0];
  const purchaseSummary = {
    totalTransactions: stats?.totalTransactions || 0,
    totalQuantityKg: roundToThree(stats?.totalQuantityKg || 0),
    totalAmountSpent: roundToTwo(stats?.totalAmountSpent || 0),
    totalPaid: roundToTwo(stats?.totalPaid || 0),
    totalDue: roundToTwo(stats?.totalDue || 0),
  };
  const purchaseHistory = result?.purchaseHistory || [];

  return sendSuccess(res, 200, "Customer fetched successfully", {
    ...customer,
    purchaseSummary,
    purchaseHistory,
  });
};

// @desc    Update customer by ID
// @route   PUT /api/customers/:id
export const updateCustomer = async (req, res) => {
  const { name, phone, address, notes } = req.body;
  const updates = {};

  if (name !== undefined) updates.name = name;
  if (phone !== undefined) updates.phone = phone;
  if (address !== undefined) updates.address = address;
  if (notes !== undefined) updates.notes = notes;

  if (Object.keys(updates).length === 0) {
    return sendError(res, 400, "At least one field is required to update");
  }

  const customer = await Customer.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { returnDocument: "after", runValidators: true }
  ).lean();

  if (!customer) {
    return sendError(res, 404, "Customer not found");
  }

  return sendSuccess(res, 200, "Customer updated successfully", customer);
};

// @desc    Delete customer by ID
// @route   DELETE /api/customers/:id
export const deleteCustomer = async (req, res) => {
  const existingSale = await Sale.exists({ customer: req.params.id });
  if (existingSale) {
    return sendError(
      res,
      409,
      "Cannot delete customer with existing sales records"
    );
  }

  const customer = await Customer.findByIdAndDelete(req.params.id).lean();

  if (!customer) {
    return sendError(res, 404, "Customer not found");
  }

  return sendSuccess(res, 200, "Customer deleted successfully", customer);
};
