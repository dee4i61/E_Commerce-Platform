// const B2bModel = require('../models/b2b.model');
// const B2cModel = require('../models/b2c.model');


// exports.getNewCustomersStatus = async(req,res) => {
//       try{

//             const now = new Date();

//             const startofCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
//             const endofCurrentMonth =  new Date(now.getFullYear(), now.getMonth() + 10, 23, 59, 59, 999);

//             const totalNewCustomers = await Promise.all([
//             B2bModel.countDocuments({createdAt: {$gte: startofCurrentMonth, $lte: endofCurrentMonth}}),
//             B2cModel.countDocuments({createdAt: {$gte: startofCurrentMonth, $lte: endofCurrentMonth}})
//             ]).then(([b2c, b2b]) => b2c +b2b);

//             return res.status(200).json({totalNewCustomers});


//       }catch(error){
//         console.error("Error fetching new customers status:", error);
//         res.status(500).json({ message: "Internal Server Error" });
//       }
// }

// exports.getCustomerDestribution = async (req, res) => {
//       try{
//             const [b2bCount, b2cCount] = await Promise.all([
//                   B2bModel.countDocuments(),
//                   B2cModel.countDocuments(),
//             ]);

//             res.status(200).json({
//                   b2bCount,
//                   b2cCount,
//             });


//       }catch(error){
//         console.error("Error fetching customer distribution:", error);
//         res.status(500).json({ message: "Internal Server Error" });
//       }
// }




const mongoose = require("mongoose");
const Order = require("../models/order.model");
const QueryModel = require("../models/query.model");
const B2b = require("../models/b2b.model");
const B2c = require("../models/b2c.model");
const subProductModel = require("../models/subProduct.model");

exports.getDashboardData = async (req, res) => {
      try {
            const { startDate, endDate } = req.query;
            const start = startDate ? new Date(startDate) : new Date("2000-01-01");
            const end = endDate ? new Date(endDate) : new Date();

            end.setHours(23, 59, 59, 999)

            // Orders and Sales Data
            const orders = await Order.find({
                  createdAt: { $gte: start, $lte: end }
            }).populate("items.productId");

            const totalOrders = orders.length;
            const totalSales = orders.reduce((sum, o) => sum + o.payableAmount, 0);
            const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

            // Order Status Count
            const statusCount = await Order.aggregate([
                  {
                        $match: { createdAt: { $gte: start, $lte: end } }
                  },
                  {
                        $group: {
                              _id: "$orderStatus",
                              count: { $sum: 1 }
                        }
                  }
            ]);

            const orderStatusCounts = {};
            statusCount.forEach(stat => {
                  orderStatusCounts[stat._id] = stat.count;
            });

            // Top 5 Selling SubProducts
            const subProductSales = {};
            orders.forEach(order => {
                  order.items.forEach(item => {
                        const id = item.productId?._id?.toString();
                        if (!id) return;
                        if (!subProductSales[id]) {
                              subProductSales[id] = { quantity: 0, subProduct: item.productId };
                        }
                        subProductSales[id].quantity += item.quantity;
                  });
            });

            const topSelling = Object.values(subProductSales)
                  .sort((a, b) => b.quantity - a.quantity)
                  .slice(0, 5);

            // Recent Orders
            const recentOrders = await Order.find({
                  createdAt: { $gte: start, $lte: end }
            })
                  .sort({ createdAt: -1 })
                  .limit(10)
                  .select("createdAt payableAmount orderStatus items");

            // Daily Sales Breakdown
            const dailySales = await Order.aggregate([
                  {
                        $match: { createdAt: { $gte: start, $lte: end } }
                  },
                  {
                        $group: {
                              _id: {
                                    year: { $year: "$createdAt" },
                                    month: { $month: "$createdAt" },
                                    day: { $dayOfMonth: "$createdAt" }
                              },
                              totalSales: { $sum: "$payableAmount" },
                              orderCount: { $sum: 1 }
                        }
                  },
                  { $sort: { "_id": 1 } }
            ]);

            const formattedDailySales = dailySales.map(d => ({
                  date: `${d._id.year}-${String(d._id.month).padStart(2, '0')}-${String(d._id.day).padStart(2, '0')}`,
                  totalSales: d.totalSales,
                  orderCount: d.orderCount
            }));

            // Query Analytics
            const queries = await QueryModel.find({ createdAt: { $gte: start, $lte: end } });
            const totalQueries = queries.length;
            const queryStats = {
                  total: totalQueries,
                  resolved: queries.filter(q => q.isresolve).length,
                  unresolved: queries.filter(q => !q.isresolve).length,
                  typeCount: {},
                  customerTypeCount: { b2b: 0, b2c: 0 }
            };

            queries.forEach(q => {
                  queryStats.typeCount[q.query_type] = (queryStats.typeCount[q.query_type] || 0) + 1;
                  queryStats.customerTypeCount[q.customer_type] += 1;
            });

            // Customer Analytics
            const [totalB2b, totalB2c] = await Promise.all([
                  B2b.countDocuments({}),
                  B2c.countDocuments({})
            ]);

            const [newB2b, newB2c] = await Promise.all([
                  B2b.countDocuments({ createdAt: { $gte: start, $lte: end } }),
                  B2c.countDocuments({ createdAt: { $gte: start, $lte: end } })
            ]);

            const activeCustomerIds = new Set(orders.map(o => o.customer_id.toString()));
            const activeCustomers = {
                  total: activeCustomerIds.size,
                  b2b: 0,
                  b2c: 0
            };

            for (let id of activeCustomerIds) {
                  const isB2c = await B2c.exists({ _id: id });
                  if (isB2c) activeCustomers.b2c += 1;
                  else activeCustomers.b2b += 1;
            }

            // ✅ Final Dashboard Data
            res.json({
                  totalOrders,
                  totalSales,
                  averageOrderValue,
                  orderStatusCounts,
                  topSelling,
                  recentOrders,
                  dailySales: formattedDailySales,
                  queries: queryStats,
                  customers: {
                        total: totalB2b + totalB2c,
                        b2b: {
                              total: totalB2b,
                              new: newB2b
                        },
                        b2c: {
                              total: totalB2c,
                              new: newB2c
                        },
                        active: activeCustomers
                  }
            });

      } catch (error) {
            console.error("Dashboard error:", error);
            res.status(500).json({ error: "Internal server error" });
      }
};