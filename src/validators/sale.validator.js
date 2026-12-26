import Joi from "joi";
import { PAYMENT_METHODS } from "../models/sale.model.js";

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

export const saleIdSchema = Joi.object({
  id: Joi.string().pattern(objectIdPattern).required().messages({
    "string.pattern.base": "Invalid sale ID",
    "any.required": "Sale ID is required",
  }),
});

export const createSaleSchema = Joi.object({
  customer: Joi.string().pattern(objectIdPattern).required().messages({
    "string.pattern.base": "Invalid customer ID",
    "any.required": "Customer ID is required",
  }),
  quantity: Joi.number().positive().required().messages({
    "number.base": "Quantity must be a number",
    "number.positive": "Quantity must be greater than 0 kg",
    "any.required": "Quantity (in kg) is required",
  }),
  pricePerKg: Joi.number().positive().required().messages({
    "number.base": "Price per kg must be a number",
    "number.positive": "Price per kg must be greater than 0",
    "any.required": "Price per kg is required",
  }),
  payment: Joi.object({
    paymentMethod: Joi.string()
      .valid(...PAYMENT_METHODS)
      .required()
      .messages({
        "any.only": `Payment method must be one of: ${PAYMENT_METHODS.join(", ")}`,
        "any.required": "Payment method is required",
      }),
    amount: Joi.number().when("paymentMethod", {
      is: "due",
      then: Joi.number().valid(0).messages({
        "number.base": "Payment amount must be a number",
        "any.only": "Payment amount must be 0 when paymentMethod is 'due'",
      }),
      otherwise: Joi.number().positive().required().messages({
        "number.base": "Payment amount must be a number",
        "number.positive": "Payment amount must be greater than 0",
        "any.required": "Payment amount is required",
      }),
    }),
    paymentDate: Joi.date().iso().allow(null).messages({
      "date.base": "Payment date must be a valid date",
      "date.format": "Payment date must be a valid ISO date",
    }),
  })
    .required()
    .messages({
      "any.required": "Payment details are required",
    }),
  saleDate: Joi.date().iso().messages({
    "date.base": "Sale date must be a valid date",
    "date.format": "Sale date must be a valid ISO date",
  }),
  notes: Joi.string().trim().allow("").max(500).messages({
    "string.base": "Notes must be a string",
    "string.max": "Notes cannot exceed 500 characters",
  }),
});

export const updateSaleSchema = Joi.object({
  customer: Joi.string().pattern(objectIdPattern).messages({
    "string.pattern.base": "Invalid customer ID",
  }),
  quantity: Joi.number().positive().messages({
    "number.base": "Quantity must be a number",
    "number.positive": "Quantity must be greater than 0 kg",
  }),
  pricePerKg: Joi.number().positive().messages({
    "number.base": "Price per kg must be a number",
    "number.positive": "Price per kg must be greater than 0",
  }),
  payment: Joi.object({
    amount: Joi.number().min(0).messages({
      "number.base": "Payment amount must be a number",
      "number.min": "Payment amount cannot be negative",
    }),
    paymentMethod: Joi.string()
      .valid(...PAYMENT_METHODS)
      .messages({
        "any.only": `Payment method must be one of: ${PAYMENT_METHODS.join(", ")}`,
      }),
    paymentDate: Joi.date().iso().allow(null).messages({
      "date.base": "Payment date must be a valid date",
      "date.format": "Payment date must be a valid ISO date",
    }),
  }).min(1),
  saleDate: Joi.date().iso().messages({
    "date.base": "Sale date must be a valid date",
    "date.format": "Sale date must be a valid ISO date",
  }),
  notes: Joi.string().trim().allow("").max(500).messages({
    "string.base": "Notes must be a string",
    "string.max": "Notes cannot exceed 500 characters",
  }),
})
  .min(1)
  .messages({
    "object.min": "At least one field is required to update",
  });

export const listSalesQuerySchema = Joi.object({
  search: Joi.string().trim().allow("").max(100).default(""),
  page: Joi.number().integer().min(1).default(1).messages({
    "number.base": "Page must be a number",
    "number.integer": "Page must be an integer",
    "number.min": "Page must be at least 1",
  }),
  limit: Joi.number().integer().min(1).max(100).default(10).messages({
    "number.base": "Limit must be a number",
    "number.integer": "Limit must be an integer",
    "number.min": "Limit must be at least 1",
    "number.max": "Limit cannot exceed 100",
  }),
  sortOrder: Joi.string().valid("asc", "desc").default("desc").messages({
    "any.only": "sortOrder must be either 'asc' or 'desc'",
  }),
  customer: Joi.string().pattern(objectIdPattern).messages({
    "string.pattern.base": "Invalid customer ID filter",
  }),
  paymentMethod: Joi.string()
    .valid(...PAYMENT_METHODS)
    .messages({
      "any.only": `paymentMethod must be one of: ${PAYMENT_METHODS.join(", ")}`,
    }),
  startDate: Joi.date().iso().messages({
    "date.base": "startDate must be a valid date",
    "date.format": "startDate must be a valid ISO date (e.g. YYYY-MM-DD)",
  }),
  endDate: Joi.date()
    .iso()
    .when("startDate", {
      is: Joi.exist(),
      then: Joi.date().min(Joi.ref("startDate")),
    })
    .messages({
      "date.base": "endDate must be a valid date",
      "date.format": "endDate must be a valid ISO date (e.g. YYYY-MM-DD)",
      "date.min": "endDate must be on or after startDate",
    }),
});
