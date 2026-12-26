import Joi from "joi";

const objectIdPattern = /^[0-9a-fA-F]{24}$/;
const phonePattern = /^[0-9+\-\s()]{7,20}$/;

export const customerIdSchema = Joi.object({
  id: Joi.string().pattern(objectIdPattern).required().messages({
    "string.pattern.base": "Invalid customer ID",
    "any.required": "Customer ID is required",
  }),
});

export const createCustomerSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).required().messages({
    "string.base": "Customer name must be a string",
    "string.empty": "Customer name is required",
    "string.max": "Customer name cannot exceed 100 characters",
    "any.required": "Customer name is required",
  }),
  phone: Joi.string().trim().pattern(phonePattern).required().messages({
    "string.base": "Phone number must be a string",
    "string.empty": "Phone number is required",
    "string.pattern.base": "Please provide a valid phone number",
    "any.required": "Phone number is required",
  }),
  address: Joi.string().trim().allow("").max(300).messages({
    "string.base": "Address must be a string",
    "string.max": "Address cannot exceed 300 characters",
  }),
  notes: Joi.string().trim().allow("").max(500).messages({
    "string.base": "Notes must be a string",
    "string.max": "Notes cannot exceed 500 characters",
  }),
});

export const updateCustomerSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).messages({
    "string.base": "Customer name must be a string",
    "string.empty": "Customer name cannot be empty",
    "string.max": "Customer name cannot exceed 100 characters",
  }),
  phone: Joi.string().trim().pattern(phonePattern).messages({
    "string.base": "Phone number must be a string",
    "string.empty": "Phone number cannot be empty",
    "string.pattern.base": "Please provide a valid phone number",
  }),
  address: Joi.string().trim().allow("").max(300).messages({
    "string.base": "Address must be a string",
    "string.max": "Address cannot exceed 300 characters",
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

export const listCustomersQuerySchema = Joi.object({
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
});
