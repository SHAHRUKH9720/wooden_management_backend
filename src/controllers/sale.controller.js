import Customer from "../models/customer.model.js";
import Sale, { roundToTwo } from "../models/sale.model.js";
import { sendSuccess, sendPaginated, sendError } from "../utils/apiResponse.js";
import { escapeRegex } from "../utils/escapeRegex.js";

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// @desc    Create a new sale with full payment
// @route   POST /api/sales
export const createSale = async (req, res) => {
  const { customer: customerId, quantity, pricePerKg, payment, saleDate, notes } =
    req.body;

  // Ensure the referenced customer actually exists
  const customerExists = await Customer.exists({ _id: customerId });
  if (!customerExists) {
    return sendError(res, 404, "Customer not found");
  }

  // Never trust client-supplied totalAmount; calculate it on the server
  const totalAmount = roundToTwo(quantity * pricePerKg);
  const resolvedSaleDate = saleDate ? new Date(saleDate) : new Date();
  const isDue = payment.paymentMethod === "due";

  let paymentAmount = 0;
  let resolvedPaymentDate = null;

  if (!isDue) {
    paymentAmount = roundToTwo(payment.amount);
    if (paymentAmount !== totalAmount) {
      return sendError(
        res,
        400,
        `Payment amount (${paymentAmount}) must equal total amount (${totalAmount}). Use paymentMethod "due" for unpaid sales.`
      );
    }
    resolvedPaymentDate = payment.paymentDate
      ? new Date(payment.paymentDate)
      : resolvedSaleDate;
  }

  const sale = await Sale.create({
    customer: customerId,
    quantity,
    pricePerKg,
    totalAmount,
    payment: {
      amount: paymentAmount,
      paymentMethod: payment.paymentMethod,
      paymentDate: resolvedPaymentDate,
    },
    saleDate: resolvedSaleDate,
    notes,
  });

  await sale.populate("customer", "name phone address");

  return sendSuccess(res, 201, "Sale created successfully", sale);
};

// @desc    Get all sales (search, filter, sort, pagination)
// @route   GET /api/sales
export const getAllSales = async (req, res) => {
  const {
    search,
    page,
    limit,
    sortOrder,
    customer,
    paymentMethod,
    startDate,
    endDate,
  } = req.validatedQuery;

  const filter = {};

  if (customer) {
    filter.customer = customer;
  }

  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), "i");
    const customerSearchQuery = {
      $or: [{ name: safeRegex }, { phone: safeRegex }],
    };

    if (customer) {
      customerSearchQuery._id = customer;
    }

    const matchedCustomers = await Customer.find(customerSearchQuery)
      .select("_id")
      .lean();

    if (matchedCustomers.length === 0) {
      return sendPaginated(res, [], {
        totalRecords: 0,
        currentPage: page,
        totalPages: 0,
        limit,
      });
    }

    filter.customer = { $in: matchedCustomers.map((c) => c._id) };
  }

  if (paymentMethod) {
    filter["payment.paymentMethod"] = paymentMethod;
  }

  if (startDate || endDate) {
    filter.saleDate = {};

    if (startDate) {
      filter.saleDate.$gte = new Date(startDate);
    }

    if (endDate) {
      const end = new Date(endDate);
      // Treat date-only strings (YYYY-MM-DD) as inclusive through end of day
      if (DATE_ONLY_PATTERN.test(String(req.query.endDate || "").trim())) {
        end.setUTCHours(23, 59, 59, 999);
      }
      filter.saleDate.$lte = end;
    }
  }

  const sort = { saleDate: sortOrder === "asc" ? 1 : -1, createdAt: -1 };
  const skip = (page - 1) * limit;

  const [sales, totalRecords] = await Promise.all([
    Sale.find(filter)
      .populate("customer", "name phone address")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Sale.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalRecords / limit);

  return sendPaginated(res, sales, {
    totalRecords,
    currentPage: page,
    totalPages,
    limit,
  });
};

// @desc    Get all due (unpaid) sales (search, filter, sort, pagination)
// @route   GET /api/sales/due
export const getDueSales = async (req, res) => {
  req.validatedQuery = {
    ...req.validatedQuery,
    paymentMethod: "due",
  };

  return getAllSales(req, res);
};

// @desc    Get single sale by ID
// @route   GET /api/sales/:id
export const getSaleById = async (req, res) => {
  const sale = await Sale.findById(req.params.id)
    .populate("customer", "name phone address")
    .lean();

  if (!sale) {
    return sendError(res, 404, "Sale not found");
  }

  return sendSuccess(res, 200, "Sale fetched successfully", sale);
};

// @desc    Update sale by ID
// @route   PUT /api/sales/:id
export const updateSale = async (req, res) => {
  const sale = await Sale.findById(req.params.id);

  if (!sale) {
    return sendError(res, 404, "Sale not found");
  }

  const { customer, quantity, pricePerKg, payment, saleDate, notes } = req.body;

  if (customer !== undefined && customer !== sale.customer.toString()) {
    const customerExists = await Customer.exists({ _id: customer });
    if (!customerExists) {
      return sendError(res, 404, "Customer not found");
    }
    sale.customer = customer;
  }

  if (quantity !== undefined) sale.quantity = quantity;
  if (pricePerKg !== undefined) sale.pricePerKg = pricePerKg;
  if (saleDate !== undefined) sale.saleDate = new Date(saleDate);
  if (notes !== undefined) sale.notes = notes;

  if (payment) {
    const wasDue = sale.payment.paymentMethod === "due";

    if (payment.paymentMethod !== undefined) {
      sale.payment.paymentMethod = payment.paymentMethod;
    }

    if (payment.amount !== undefined) {
      sale.payment.amount = payment.amount;
    } else if (wasDue && sale.payment.paymentMethod !== "due") {
      // When converting due -> paid mode without an explicit amount, settle full total
      sale.payment.amount = roundToTwo(sale.quantity * sale.pricePerKg);
    }

    if (payment.paymentDate !== undefined) {
      sale.payment.paymentDate = payment.paymentDate
        ? new Date(payment.paymentDate)
        : null;
    } else if (wasDue && sale.payment.paymentMethod !== "due") {
      sale.payment.paymentDate = new Date();
    }
  }

  // pre("validate") hook recalculates totalAmount and enforces due / full-payment rules
  await sale.save();
  await sale.populate("customer", "name phone address");

  return sendSuccess(res, 200, "Sale updated successfully", sale);
};

// @desc    Delete sale by ID
// @route   DELETE /api/sales/:id
export const deleteSale = async (req, res) => {
  const sale = await Sale.findByIdAndDelete(req.params.id)
    .populate("customer", "name phone address")
    .lean();

  if (!sale) {
    return sendError(res, 404, "Sale not found");
  }

  return sendSuccess(res, 200, "Sale deleted successfully", sale);
};
