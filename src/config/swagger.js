import path from "path";
import { fileURLToPath } from "url";
import swaggerJsdoc from "swagger-jsdoc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const port = process.env.PORT || 5000;

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Wooden Sales Management API",
      version: "1.0.0",
      description:
        "REST API for managing customers, wood sales by weight (kg), and dashboard statistics.",
    },
    servers: [
      {
        url: `http://localhost:${port}`,
        description: "Local development server",
      },
    ],
    tags: [
      { name: "Health", description: "Server health check" },
      { name: "Customers", description: "Customer management APIs" },
      { name: "Sales", description: "Sales management APIs" },
      { name: "Dashboard", description: "Business analytics and statistics" },
    ],
    components: {
      schemas: {
        Customer: {
          type: "object",
          properties: {
            _id: {
              type: "string",
              example: "676a1f2c9b8d4e1a2c3d4e5f",
            },
            name: {
              type: "string",
              example: "Ravi Traders",
            },
            phone: {
              type: "string",
              example: "+91 9876543210",
            },
            address: {
              type: "string",
              example: "Industrial Area, Pune",
            },
            notes: {
              type: "string",
              example: "Prefers teak wood",
            },
            createdAt: {
              type: "string",
              format: "date-time",
              example: "2026-12-24T16:15:00.000Z",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
              example: "2026-12-24T16:15:00.000Z",
            },
            __v: {
              type: "integer",
              example: 0,
            },
          },
        },
        CreateCustomerRequest: {
          type: "object",
          required: ["name", "phone"],
          properties: {
            name: {
              type: "string",
              maxLength: 100,
              example: "Ravi Traders",
            },
            phone: {
              type: "string",
              example: "+91 9876543210",
            },
            address: {
              type: "string",
              maxLength: 300,
              example: "Industrial Area, Pune",
            },
            notes: {
              type: "string",
              maxLength: 500,
              example: "Prefers teak wood",
            },
          },
        },
        UpdateCustomerRequest: {
          type: "object",
          minProperties: 1,
          properties: {
            name: {
              type: "string",
              maxLength: 100,
              example: "Ravi Timber Traders",
            },
            phone: {
              type: "string",
              example: "+91 9876543211",
            },
            address: {
              type: "string",
              maxLength: 300,
              example: "New Timber Market, Pune",
            },
            notes: {
              type: "string",
              maxLength: 500,
              example: "Regular bulk buyer",
            },
          },
        },
        CustomerResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", example: "Customer created successfully" },
            data: { $ref: "#/components/schemas/Customer" },
          },
        },
        PurchaseHistoryItem: {
          type: "object",
          properties: {
            saleId: {
              type: "string",
              example: "676a2a9e9b8d4e1a2c3d4e99",
            },
            saleDate: {
              type: "string",
              format: "date-time",
              example: "2026-12-24T16:45:00.000Z",
            },
            quantity: {
              type: "number",
              description: "Wood quantity in kilograms",
              example: 250,
            },
            pricePerKg: {
              type: "number",
              example: 50,
            },
            totalAmount: {
              type: "number",
              example: 12500,
            },
            paymentMethod: {
              type: "string",
              enum: ["cash", "UPI", "bank transfer", "due"],
              example: "UPI",
            },
          },
        },
        PurchaseSummary: {
          type: "object",
          properties: {
            totalTransactions: { type: "integer", example: 3 },
            totalQuantityKg: { type: "number", example: 650 },
            totalAmountSpent: { type: "number", example: 32500 },
            totalPaid: { type: "number", example: 20000 },
            totalDue: { type: "number", example: 12500 },
          },
        },
        CustomerDetails: {
          allOf: [
            { $ref: "#/components/schemas/Customer" },
            {
              type: "object",
              properties: {
                purchaseSummary: {
                  $ref: "#/components/schemas/PurchaseSummary",
                },
                purchaseHistory: {
                  type: "array",
                  items: { $ref: "#/components/schemas/PurchaseHistoryItem" },
                },
              },
            },
          ],
        },
        CustomerDetailsResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", example: "Customer fetched successfully" },
            data: { $ref: "#/components/schemas/CustomerDetails" },
          },
        },
        PaginationMeta: {
          type: "object",
          properties: {
            totalRecords: { type: "integer", example: 100 },
            currentPage: { type: "integer", example: 1 },
            totalPages: { type: "integer", example: 10 },
            limit: { type: "integer", example: 10 },
          },
        },
        CustomerListResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/Customer" },
            },
            pagination: { $ref: "#/components/schemas/PaginationMeta" },
          },
        },
        HealthResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", example: "Wooden Sales API is running" },
            data: {
              type: "object",
              properties: {
                status: { type: "string", example: "ok" },
              },
            },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Customer not found" },
          },
        },
        ValidationErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Validation failed" },
            errors: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  field: { type: "string", example: "phone" },
                  message: {
                    type: "string",
                    example: "Please provide a valid phone number",
                  },
                },
              },
            },
          },
        },
        Payment: {
          type: "object",
          required: ["paymentMethod"],
          properties: {
            amount: {
              type: "number",
              description: "Required and equal to totalAmount for paid modes; 0 (or omitted) for 'due'",
              example: 12500,
            },
            paymentMethod: {
              type: "string",
              enum: ["cash", "UPI", "bank transfer", "due"],
              example: "UPI",
            },
            paymentDate: {
              type: "string",
              format: "date-time",
              nullable: true,
              example: "2026-12-24T16:45:00.000Z",
            },
          },
        },
        Sale: {
          type: "object",
          properties: {
            _id: {
              type: "string",
              example: "676a2a9e9b8d4e1a2c3d4e99",
            },
            customer: {
              type: "object",
              properties: {
                _id: { type: "string", example: "676a1f2c9b8d4e1a2c3d4e5f" },
                name: { type: "string", example: "Ravi Traders" },
                phone: { type: "string", example: "+91 9876543210" },
                address: { type: "string", example: "Industrial Area, Pune" },
              },
            },
            quantity: {
              type: "number",
              description: "Weight in kilograms",
              example: 250,
            },
            pricePerKg: {
              type: "number",
              example: 50,
            },
            totalAmount: {
              type: "number",
              example: 12500,
            },
            payment: {
              $ref: "#/components/schemas/Payment",
            },
            saleDate: {
              type: "string",
              format: "date-time",
              example: "2026-12-24T16:45:00.000Z",
            },
            notes: {
              type: "string",
              example: "Grade A teak logs",
            },
            createdAt: {
              type: "string",
              format: "date-time",
              example: "2026-12-24T16:45:00.000Z",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
              example: "2026-12-24T16:45:00.000Z",
            },
            __v: {
              type: "integer",
              example: 0,
            },
          },
        },
        CreateSaleRequest: {
          type: "object",
          required: ["customer", "quantity", "pricePerKg", "payment"],
          properties: {
            customer: {
              type: "string",
              description: "Existing Customer ObjectId",
              example: "676a1f2c9b8d4e1a2c3d4e5f",
            },
            quantity: {
              type: "number",
              description: "Weight in kilograms",
              example: 250,
            },
            pricePerKg: {
              type: "number",
              example: 50,
            },
            payment: {
              $ref: "#/components/schemas/Payment",
            },
            saleDate: {
              type: "string",
              format: "date-time",
              example: "2026-12-24T16:45:00.000Z",
            },
            notes: {
              type: "string",
              maxLength: 500,
              example: "Grade A teak logs",
            },
          },
        },
        SaleResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", example: "Sale created successfully" },
            data: { $ref: "#/components/schemas/Sale" },
          },
        },
        UpdateSaleRequest: {
          type: "object",
          minProperties: 1,
          properties: {
            customer: {
              type: "string",
              example: "676a1f2c9b8d4e1a2c3d4e5f",
            },
            quantity: {
              type: "number",
              example: 300,
            },
            pricePerKg: {
              type: "number",
              example: 50,
            },
            payment: {
              type: "object",
              properties: {
                amount: { type: "number", example: 15000 },
                paymentMethod: {
                  type: "string",
                  enum: ["cash", "UPI", "bank transfer", "due"],
                  example: "bank transfer",
                },
                paymentDate: {
                  type: "string",
                  format: "date-time",
                  nullable: true,
                  example: "2026-12-24T17:00:00.000Z",
                },
              },
            },
            saleDate: {
              type: "string",
              format: "date-time",
              example: "2026-12-24T16:45:00.000Z",
            },
            notes: {
              type: "string",
              maxLength: 500,
              example: "Updated quantity after re-weighing",
            },
          },
        },
        SaleListResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/Sale" },
            },
            pagination: { $ref: "#/components/schemas/PaginationMeta" },
          },
        },
        TodayStats: {
          type: "object",
          properties: {
            salesCount: { type: "integer", example: 4 },
            revenue: { type: "number", example: 18500 },
            woodSoldKg: { type: "number", example: 370 },
          },
        },
        MonthlySaleStat: {
          type: "object",
          properties: {
            month: { type: "string", example: "2026-12" },
            salesCount: { type: "integer", example: 22 },
            woodSoldKg: { type: "number", example: 1120 },
            revenue: { type: "number", example: 56000 },
            amountCollected: { type: "number", example: 56000 },
          },
        },
        DashboardStats: {
          type: "object",
          properties: {
            totalCustomers: { type: "integer", example: 25 },
            totalSales: { type: "integer", example: 120 },
            totalWoodSoldKg: { type: "number", example: 5400.5 },
            totalSalesRevenue: { type: "number", example: 270025 },
            totalAmountCollected: { type: "number", example: 245025 },
            totalDueAmount: { type: "number", example: 25000 },
            dueSalesCount: { type: "integer", example: 3 },
            today: { $ref: "#/components/schemas/TodayStats" },
            monthlySales: {
              type: "array",
              items: { $ref: "#/components/schemas/MonthlySaleStat" },
            },
          },
        },
        DashboardStatsResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: {
              type: "string",
              example: "Dashboard statistics fetched successfully",
            },
            data: { $ref: "#/components/schemas/DashboardStats" },
          },
        },
      },
    },
  },
  // Use forward slashes so glob matching works reliably on Windows
  apis: [
    path.join(__dirname, "../app.js").replace(/\\/g, "/"),
    path.join(__dirname, "../routes/*.js").replace(/\\/g, "/"),
  ],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
