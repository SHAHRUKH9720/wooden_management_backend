import Customer from "../models/customer.model.js";
import Sale, { roundToTwo } from "../models/sale.model.js";
import { sendSuccess } from "../utils/apiResponse.js";

const roundToThree = (value) =>
  Math.round((value + Number.EPSILON) * 1000) / 1000;

// @desc    Get dashboard business statistics
// @route   GET /api/dashboard/stats
export const getDashboardStats = async (req, res) => {
  const now = new Date();

  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0
  );
  const endOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );

  // Rolling 12-month window starting from the 1st of the month 11 months ago
  const startOfMonthlyWindow = new Date(
    now.getFullYear(),
    now.getMonth() - 11,
    1,
    0,
    0,
    0,
    0
  );

  const [totalCustomers, saleStatsResult] = await Promise.all([
    Customer.countDocuments(),
    Sale.aggregate([
      {
        $facet: {
          overall: [
            {
              $group: {
                _id: null,
                totalSales: { $sum: 1 },
                totalWoodSoldKg: { $sum: "$quantity" },
                totalSalesRevenue: { $sum: "$totalAmount" },
                totalAmountCollected: { $sum: "$payment.amount" },
                dueSalesCount: {
                  $sum: {
                    $cond: [{ $eq: ["$payment.paymentMethod", "due"] }, 1, 0],
                  },
                },
                totalDueAmount: {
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
          today: [
            {
              $match: {
                saleDate: { $gte: startOfToday, $lte: endOfToday },
              },
            },
            {
              $group: {
                _id: null,
                salesCount: { $sum: 1 },
                revenue: { $sum: "$totalAmount" },
                woodSoldKg: { $sum: "$quantity" },
              },
            },
          ],
          monthlySales: [
            {
              $match: {
                saleDate: { $gte: startOfMonthlyWindow },
              },
            },
            {
              $group: {
                _id: {
                  $dateToString: { format: "%Y-%m", date: "$saleDate" },
                },
                salesCount: { $sum: 1 },
                woodSoldKg: { $sum: "$quantity" },
                revenue: { $sum: "$totalAmount" },
                amountCollected: { $sum: "$payment.amount" },
              },
            },
            { $sort: { _id: 1 } },
            {
              $project: {
                _id: 0,
                month: "$_id",
                salesCount: 1,
                woodSoldKg: 1,
                revenue: 1,
                amountCollected: 1,
              },
            },
          ],
        },
      },
    ]),
  ]);

  const facets = saleStatsResult[0] || {};
  const overall = facets.overall?.[0] || {};
  const today = facets.today?.[0] || {};
  const monthlySales = (facets.monthlySales || []).map((item) => ({
    month: item.month,
    salesCount: item.salesCount,
    woodSoldKg: roundToThree(item.woodSoldKg),
    revenue: roundToTwo(item.revenue),
    amountCollected: roundToTwo(item.amountCollected),
  }));

  return sendSuccess(res, 200, "Dashboard statistics fetched successfully", {
    totalCustomers,
    totalSales: overall.totalSales || 0,
    totalWoodSoldKg: roundToThree(overall.totalWoodSoldKg || 0),
    totalSalesRevenue: roundToTwo(overall.totalSalesRevenue || 0),
    totalAmountCollected: roundToTwo(overall.totalAmountCollected || 0),
    totalDueAmount: roundToTwo(overall.totalDueAmount || 0),
    dueSalesCount: overall.dueSalesCount || 0,
    today: {
      salesCount: today.salesCount || 0,
      revenue: roundToTwo(today.revenue || 0),
      woodSoldKg: roundToThree(today.woodSoldKg || 0),
    },
    monthlySales,
  });
};
