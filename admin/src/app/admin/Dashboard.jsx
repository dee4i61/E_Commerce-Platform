"use client";

import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Home,
  ShoppingBag,
  Users,
  DollarSign,
  ArrowUp,
  ArrowDown,
  Activity,
  Building,
  Package,
  HelpCircle,
  RefreshCw,
  ChevronDown,
  IndianRupee,
} from "lucide-react";
import { getDashboardData } from "@/services/dashboard";
import { useRouter } from "next/navigation";
import OrdersTable from "@/components/Dashboard/OrdersTable";
import TopSellingProductsTable from "@/components/Dashboard/TopSellingProductsTable";


export default function DashboardOverview() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [b2cSalesData, setB2cSalesData] = useState([]);
  const [range, setRange] = useState('7');
  const [customerDistribution, setCustomerDistribution] = useState([
    { name: "B2B", value: 0 },
    { name: "B2C", value: 0 },
  ]);
  const router = useRouter();

  // Initialize data on component mount

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setRefreshing(true)
    const { startDate, endDate } = getDateRange(range);
    try {
      const response = await getDashboardData({ startDate, endDate });
      console.log("dashboard Data::", response);
      setData(response);
      setCustomerDistribution([
        { name: "B2B", value: response.customers.b2b.total },
        { name: "B2C", value: response.customers.b2c.total },
      ]);
      setB2cSalesData(
        response.dailySales.map((d) => ({
          date: d.date,
          revenue: d.totalSales,
        }))
      );
    } catch (error) {
      console.log("error while fetching dashboard Data ::", error);
    } finally {
      setIsLoading(false);
      setRefreshing(false)
    }
  };
  useEffect(() => {
    fetchDashboardData();
  }, [range]);

  // Handle data refresh
  const handleRefresh = () => {
   fetchDashboardData();
  };

    const getDateRange = (value) => {
    const endDate = new Date();
    const startDate = new Date();

    switch (value) {
      case '7':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90':
        startDate.setDate(endDate.getDate() - 90);
        break;
      case '6m':
        startDate.setMonth(endDate.getMonth() - 6);
        break;
      case '1y':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      default:
        break;
    }

    return { startDate, endDate };
  };

  // Chart colors
  const colors = {
    b2b: darkMode ? "#60a5fa" : "#3b82f6", // blue
    b2c: darkMode ? "#c084fc" : "#8b5cf6", // purple
    background: darkMode ? "#1f2937" : "#ffffff",
    text: darkMode ? "#f9fafb" : "#1f2937",
  };

  // Format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "inr",
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Format large numbers
  const formatNumber = (value) => {
    return new Intl.NumberFormat("en-US").format(value);
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  // Loading state
  if (isLoading || !data) {
    return (
      <>
       <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">Dashboard Overview</h1>
          <p className={darkMode ? "text-gray-300" : "text-gray-500"}>
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <div
            className={`
            flex items-center p-2 rounded-lg text-sm
            ${darkMode ? "bg-gray-700" : "bg-white border border-gray-200"}
          `}
          >
            <select
              className={`
                border-none focus:ring-0 focus:outline-none p-1
                ${
                  darkMode ? "bg-gray-700 text-white" : "bg-white text-gray-900"
                }
              `}
            >
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="90days">Last 90 Days</option>
            </select>
            
          </div>

          <button
            onClick={handleRefresh}
            className={`
              p-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white
            `}
          >
            <RefreshCw
              className={`h-5 w-5 ${refreshing ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>
      <div className="flex items-center justify-center min-h-[50vh] ">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
      </>
      
    );
  }

  return (
    <div
      className={`p-0 ${
        darkMode ? "bg-gray-900 text-gray-100" : "bg-gray-50 text-gray-900"
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">Dashboard Overview</h1>
          <p className={darkMode ? "text-gray-300" : "text-gray-500"}>
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <div
            className={`
            flex items-center p-2 rounded-lg text-sm bg-white border border-gray-200
          `}
          >
            <select
             value={range}
              onChange={(e) => setRange(e.target.value)}
              className={`
                border-none focus:ring-0 focus:outline-none p-1 bg-white text-gray-900
               
              `}
            >
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
              <option value="6m">Last 6 Months</option>
              <option value="1y">Last 1 Year</option>
            </select>
          </div>

          <button
            onClick={handleRefresh}
            className={`
              p-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white
            `}
          >
            <RefreshCw
              className={`h-5 w-5 ${refreshing ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Total Sales */}
        <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-200">
          <div className="flex justify-between items-center">
            {/* Left Side: Label & Value */}
            <div>
              <p className="text-sm text-gray-500 mb-1">Total B2C Sales</p>
              <h3 className="text-2xl font-bold text-gray-900">
                {formatCurrency(data.totalSales)}
              </h3>
            </div>

            {/* Right Side: Icon */}
            <div className="bg-blue-100 p-2 rounded-full">
              <IndianRupee className="h-5 w-5 text-blue-600" />
            </div>
          </div>
        </div>

        {/* Total Orders */}
        <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-200">
          <div className="flex justify-between items-center">
            {/* Left Side: Label & Value */}
            <div>
              <p className="text-sm text-gray-500 mb-1">Total B2C Orders</p>
              <h3 className="text-2xl font-bold text-gray-900">
                {formatNumber(data.totalOrders)}
              </h3>
            </div>

            {/* Right Side: Icon */}
            <div className="bg-purple-100 p-2 rounded-full">
              <ShoppingBag className="h-5 w-5 text-purple-600" />
            </div>
          </div>
        </div>

        {/* New Customers */}
        <div className="rounded-2xl p-4 shadow-sm bg-white border border-gray-200">
          <div className="flex items-center justify-between">
            {/* Left Side: Labels and Values */}
            <div>
              <p className="text-sm text-gray-500 mb-1">New Customers</p>
              <div className="flex gap-4">
                <div>
                  <p className="text-xs text-gray-400 uppercase">B2B</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {formatNumber(data.customers.b2b.new)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase">B2C</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {formatNumber(data.customers.b2c.new)}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Side: Icon */}
            <div className="bg-indigo-100 p-2 rounded-full">
              <Users className="h-5 w-5 text-indigo-600" />
            </div>
          </div>
        </div>

        {/* Average Order Value */}
        <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-200">
          <div className="flex justify-between items-center">
            {/* Left Side */}
            <div>
              <p className="text-sm text-gray-500 mb-1">Avg B2C Order Value</p>
              <h3 className="text-2xl font-bold text-gray-900">
                {formatCurrency(data.averageOrderValue)}
              </h3>
            </div>

            {/* Right Side: Icon */}
            <div className="bg-amber-100 p-2 rounded-full">
              <Activity className="h-5 w-5 text-amber-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Sales Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Daily Sales Line Chart */}
        <div
          className={`
          col-span-1 lg:col-span-2 rounded-lg p-4 shadow-sm bg-white border border-gray-200
        `}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Daily Sales Overview</h3>
            <div className="flex items-center space-x-2">
              <div className="flex items-center">
                <div className="w-3 h-3 rounded-full bg-purple-500 mr-1"></div>
                <span
                  className={`text-xs ${
                    darkMode ? "text-gray-300" : "text-gray-600"
                  }`}
                >
                  B2C
                </span>
              </div>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={b2cSalesData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={darkMode ? "#374151" : "#e5e7eb"}
                />
                <XAxis
                  dataKey="date"
                  tick={{ fill: darkMode ? "#9ca3af" : "#4b5563" }}
                  axisLine={{ stroke: darkMode ? "#4b5563" : "#d1d5db" }}
                  tickLine={{ stroke: darkMode ? "#4b5563" : "#d1d5db" }}
                />
                <YAxis
                  tick={{ fill: darkMode ? "#9ca3af" : "#4b5563" }}
                  axisLine={{ stroke: darkMode ? "#4b5563" : "#d1d5db" }}
                  tickLine={{ stroke: darkMode ? "#4b5563" : "#d1d5db" }}
                  tickFormatter={(value) => `₹${(value / 1000).toFixed(1)}k`}
                />
                <Tooltip
                  formatter={(value) => [`₹${formatNumber(value)}`, "Revenue"]}
                  contentStyle={{
                    backgroundColor: darkMode ? "#1f2937" : "#ffffff",
                    borderColor: darkMode ? "#374151" : "#e5e7eb",
                    color: darkMode ? "#f9fafb" : "#1f2937",
                  }}
                />
                {/* Single B2C line */}
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="B2C Revenue"
                  stroke={colors.b2c}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6, fill: colors.b2c }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Customer Distribution */}
        <div
          className={`
          rounded-lg p-4 shadow-sm
          ${
            darkMode
              ? "bg-gray-800 border border-gray-700"
              : "bg-white border border-gray-200"
          }
        `}
        >
          <h3 className="font-semibold mb-4">Customer Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart width={300} height={300}>
                <Pie
                  data={customerDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {customerDistribution.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={index === 0 ? colors.b2b : colors.b2c}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [value, "Customers"]}
                  contentStyle={{
                    backgroundColor: darkMode ? "#1f2937" : "#ffffff",
                    borderColor: darkMode ? "#374151" : "#e5e7eb",
                    color: darkMode ? "#f9fafb" : "#1f2937",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex items-center justify-around">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-blue-500 mr-1"></div>
              <span
                className={`text-xs ${
                  darkMode ? "text-gray-300" : "text-gray-600"
                }`}
              >
                B2B
              </span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-purple-500 mr-1"></div>
              <span
                className={`text-xs ${
                  darkMode ? "text-gray-300" : "text-gray-600"
                }`}
              >
                B2C
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders & Top Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Recent Orders */}
        <div
          className={`
          rounded-lg p-4 shadow-sm overflow-hidden bg-white border border-gray-200`}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Recent Orders</h3>
            <button
              className={`text-sm text-blue-600 hover:text-blue-700 cursor-pointer `}
              onClick={() => {
                router.push("admin/orders");
              }}
            >
              View All
            </button>
          </div>
          <div className="overflow-x-auto">
            <OrdersTable recentOrders={data.recentOrders} />
          </div>
        </div>

        {/* Top Selling Products */}
        <div
          className={`
          rounded-lg p-4 shadow-sm
          ${
            darkMode
              ? "bg-gray-800 border border-gray-700"
              : "bg-white border border-gray-200"
          }
        `}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Top Selling Products</h3>
            <button
              onClick={()=>{router.push('/admin/products')}}
              className={`text-sm cursor-pointer ${
                darkMode
                  ? "text-blue-400 hover:text-blue-300"
                  : "text-blue-600 hover:text-blue-700"
              }`}
            >
              View All
            </button>
          </div>
          <TopSellingProductsTable topSellingProducts={data.topSelling} />
        </div>
      </div>
    </div>
  );
}
