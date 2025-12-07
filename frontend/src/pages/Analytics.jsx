import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  ArrowLeft,
  TrendingUp,
  MapPin,
  ShoppingBag,
  CreditCard,
} from "lucide-react";
import { useTransactionStats } from "../hooks/useTransactions";

const COLORS = [
  "#6366f1",
  "#14b8a6",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
];

export default function Analytics() {
  const { data: statsData, isLoading } = useTransactionStats({});
  const stats = statsData?.data || {};

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-surface-400">Loading analytics...</div>
      </div>
    );
  }

  // Prepare chart data
  const statusData =
    stats.statusBreakdown?.map((s, i) => ({
      name: s.status,
      value: s.count,
      fill: COLORS[i % COLORS.length],
    })) || [];

  const regionData =
    stats.regionBreakdown?.map((r, i) => ({
      name: r.region,
      revenue: r.revenue,
      count: r.count,
      fill: COLORS[i % COLORS.length],
    })) || [];

  const categoryData =
    stats.categoryBreakdown?.map((c, i) => ({
      name: c.category,
      revenue: c.revenue,
      count: c.count,
      fill: COLORS[i % COLORS.length],
    })) || [];

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900">
      {/* Premium Analytics Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-gradient-to-r from-indigo-900/80 via-purple-900/80 to-slate-900/80 border-b border-indigo-700/30 shadow-xl">
        <div className="max-w-[1920px] mx-auto px-10 py-8 flex items-center gap-8">
          <Link
            to="/"
            className="flex items-center gap-3 text-indigo-200 hover:text-white font-semibold text-lg transition drop-shadow"
          >
            <ArrowLeft className="w-6 h-6" />
            Back to Transactions
          </Link>
          <div className="h-8 w-px bg-indigo-700/40" />
          <h1 className="text-3xl font-extrabold text-white tracking-wide drop-shadow">
            Analytics & Insights
          </h1>
        </div>
      </header>

      {/* Premium Stats Summary */}
      <div className="max-w-[1920px] mx-auto px-10 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <StatCard
            icon={TrendingUp}
            label="Total Transactions"
            value={stats.totalTransactions?.toLocaleString() || "0"}
            color="primary"
          />
          <StatCard
            icon={CreditCard}
            label="Total Revenue"
            value={formatCurrency(stats.totalRevenue || 0)}
            color="emerald"
          />
          <StatCard
            icon={ShoppingBag}
            label="Categories"
            value={categoryData.length}
            color="amber"
          />
        </div>

        {/* Premium Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Order Status Pie Chart */}
          <div className="rounded-2xl bg-white/10 backdrop-blur-xl shadow-xl p-8 hover:scale-[1.02] transition-transform">
            <h3 className="text-2xl font-bold text-white mb-6 tracking-wide">
              Orders by Status
            </h3>
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={120}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} (${(percent * 100).toFixed(0)}%)`
                  }
                  labelLine={false}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => value.toLocaleString()}
                  contentStyle={{
                    backgroundColor: "#312e81",
                    border: "1px solid #6366f1",
                    borderRadius: "12px",
                    color: "#f1f5f9",
                    fontWeight: "bold",
                    fontSize: "1rem",
                  }}
                  labelStyle={{ color: "#818cf8", fontWeight: "bold" }}
                  itemStyle={{ color: "#f1f5f9" }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  wrapperStyle={{ color: "#fff", fontWeight: "bold" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Revenue by Region Pie Chart */}
          <div className="rounded-2xl bg-white/10 backdrop-blur-xl shadow-xl p-8 hover:scale-[1.02] transition-transform">
            <h3 className="text-2xl font-bold text-white mb-6 tracking-wide">
              Revenue by Region
            </h3>
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={regionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={120}
                  paddingAngle={3}
                  dataKey="revenue"
                  label={({ name }) => name}
                  labelLine={false}
                >
                  {regionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: "#312e81",
                    border: "1px solid #6366f1",
                    borderRadius: "12px",
                    color: "#f1f5f9",
                    fontWeight: "bold",
                    fontSize: "1rem",
                  }}
                  labelStyle={{ color: "#818cf8", fontWeight: "bold" }}
                  itemStyle={{ color: "#f1f5f9" }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  wrapperStyle={{ color: "#fff", fontWeight: "bold" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Top Categories Bar Chart */}
          <div className="rounded-2xl bg-white/10 backdrop-blur-xl shadow-xl p-8 col-span-1 lg:col-span-2 hover:scale-[1.01] transition-transform">
            <h3 className="text-2xl font-bold text-white mb-6 tracking-wide">
              Top Categories by Revenue
            </h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart
                data={categoryData}
                layout="vertical"
                barCategoryGap="20%"
              >
                <XAxis
                  type="number"
                  tickFormatter={formatCurrency}
                  stroke="#818cf8"
                  fontSize={14}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={140}
                  stroke="#818cf8"
                  tick={{ fontSize: 16, fontWeight: "bold", fill: "#fff" }}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: "#312e81",
                    border: "1px solid #6366f1",
                    borderRadius: "12px",
                    color: "#f1f5f9",
                    fontWeight: "bold",
                    fontSize: "1rem",
                  }}
                  labelStyle={{ color: "#818cf8", fontWeight: "bold" }}
                  itemStyle={{ color: "#f1f5f9" }}
                />
                <Bar dataKey="revenue" radius={[0, 8, 8, 0]}>
                  {categoryData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Bar>
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  wrapperStyle={{ color: "#fff", fontWeight: "bold" }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      {/* Premium Footer */}
      <footer className="w-full py-8 mt-12 bg-gradient-to-r from-indigo-900/80 via-purple-900/80 to-slate-900/80 text-center text-indigo-200 text-lg font-semibold shadow-inner">
        &copy; {new Date().getFullYear()} Estate Analytics.
      </footer>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  const colorClasses = {
    primary: "border-primary-500/30 text-primary-400",
    emerald: "border-emerald-500/30 text-emerald-400",
    amber: "border-amber-500/30 text-amber-400",
  };

  return (
    <div className={`glass-card p-5 ${colorClasses[color]}`}>
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-xl bg-surface-700/50">
          <Icon className={`w-6 h-6 ${colorClasses[color].split(" ").pop()}`} />
        </div>
        <div>
          <div className="text-sm text-surface-400">{label}</div>
          <div className="text-2xl font-bold text-surface-100">{value}</div>
        </div>
      </div>
    </div>
  );
}
