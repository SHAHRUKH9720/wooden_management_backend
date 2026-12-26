import mongoose from "mongoose";

export const PAYMENT_METHODS = ["cash", "UPI", "bank transfer", "due"];

export const roundToTwo = (value) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const paymentSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, "Payment amount is required"],
      min: [0, "Payment amount cannot be negative"],
    },
    paymentMethod: {
      type: String,
      required: [true, "Payment method is required"],
      enum: {
        values: PAYMENT_METHODS,
        message: "Payment method must be one of: cash, UPI, bank transfer, due",
      },
    },
    paymentDate: {
      type: Date,
      default: null,
    },
  },
  { _id: false }
);

const saleSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Customer is required"],
    },
    quantity: {
      type: Number,
      required: [true, "Wood quantity (in kg) is required"],
      min: [0.001, "Quantity must be greater than 0 kg"],
    },
    pricePerKg: {
      type: Number,
      required: [true, "Price per kg is required"],
      min: [0.01, "Price per kg must be greater than 0"],
    },
    totalAmount: {
      type: Number,
      required: [true, "Total amount is required"],
      min: [0.01, "Total amount must be greater than 0"],
    },
    payment: {
      type: paymentSchema,
      required: [true, "Payment details are required"],
    },
    saleDate: {
      type: Date,
      required: [true, "Sale date is required"],
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, "Notes cannot exceed 500 characters"],
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Always derive totalAmount on the server and enforce due / full-payment rules
saleSchema.pre("validate", function () {
  if (
    typeof this.quantity === "number" &&
    typeof this.pricePerKg === "number"
  ) {
    this.totalAmount = roundToTwo(this.quantity * this.pricePerKg);
  }

  if (this.payment) {
    if (this.payment.paymentMethod === "due") {
      this.payment.amount = 0;
      this.payment.paymentDate = null;
      return;
    }

    if (!this.payment.paymentDate) {
      this.payment.paymentDate = this.saleDate || new Date();
    }

    if (
      typeof this.payment.amount === "number" &&
      typeof this.totalAmount === "number"
    ) {
      const normalizedPayment = roundToTwo(this.payment.amount);
      if (normalizedPayment !== this.totalAmount) {
        this.invalidate(
          "payment.amount",
          `Payment amount must equal totalAmount (${this.totalAmount}). Use paymentMethod "due" for unpaid sales.`
        );
      } else {
        this.payment.amount = normalizedPayment;
      }
    }
  }
});

// Indexes for customer history, sales listing filters, sorting, and dashboard aggregations
saleSchema.index({ customer: 1, saleDate: -1 });
saleSchema.index({ saleDate: -1 });
saleSchema.index({ "payment.paymentMethod": 1 });

const Sale = mongoose.model("Sale", saleSchema);

export default Sale;
