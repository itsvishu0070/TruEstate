import React, { useMemo, useCallback, useState } from "react";
import {
  Routes,
  Route,
  Link,
  useSearchParams,
  useLocation,
} from "react-router-dom";
import {
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from "@tanstack/react-query";
import { Download, RefreshCw, Sun, Moon, BarChart2 } from "lucide-react";

import TransactionTable from "./components/TransactionTable";
import TransactionModal from "./components/TransactionModal";
import FilterPanel from "./components/FilterPanel";
import SearchBar from "./components/SearchBar";
import Pagination from "./components/Pagination";
import Analytics from "./pages/Analytics";
import { ThemeProvider, useTheme } from "./contexts/ThemeContext";
import { ToastProvider, useToast } from "./contexts/ToastContext";
import {
  useTransactions,
  useFilterOptions,
  useTransactionStats,
} from "./hooks/useTransactions";
import { transactionApi } from "./services/api";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

// Custom SVG Icons for Stats Cards
const IconTransactions = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <line x1="10" y1="9" x2="8" y2="9" />
  </svg>
);

const IconRevenue = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <ellipse cx="12" cy="5" rx="9" ry="3" />
    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
  </svg>
);

const IconCompleted = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const IconFilter = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

function StatsCard({ icon: Icon, label, value, color = "primary" }) {
  const colorClasses = {
    primary: "border-primary-500/30 text-primary-400",
    emerald: "border-emerald-500/30 text-emerald-400",
    amber: "border-amber-500/30 text-amber-400",
    blue: "border-blue-500/30 text-blue-400",
  };

  return (
    <div className={`glass-card p-4 ${colorClasses[color]}`}>
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-surface-700/50">
          <Icon className={`w-5 h-5 ${colorClasses[color].split(" ").pop()}`} />
        </div>
        <div>
          <div className="text-xs text-surface-400">{label}</div>
          <div className="text-lg font-semibold text-surface-100">{value}</div>
        </div>
      </div>
    </div>
  );
}

function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const qClient = useQueryClient();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // Parse URL params
  const queryParams = useMemo(
    () => ({
      page: parseInt(searchParams.get("page")) || 1,
      limit: parseInt(searchParams.get("limit")) || 10,
      keyword: searchParams.get("keyword") || "",
      region: searchParams.getAll("region"),
      gender: searchParams.getAll("gender"),
      status: searchParams.getAll("status"),
      paymentMethod: searchParams.getAll("paymentMethod"),
      productCategory: searchParams.getAll("productCategory"),
      tags: searchParams.getAll("tags"),
      deliveryType: searchParams.getAll("deliveryType"),
      minAge: searchParams.get("minAge") || undefined,
      maxAge: searchParams.get("maxAge") || undefined,
      minAmount: searchParams.get("minAmount") || undefined,
      maxAmount: searchParams.get("maxAmount") || undefined,
      startDate: searchParams.get("startDate") || undefined,
      endDate: searchParams.get("endDate") || undefined,
      sortBy: searchParams.get("sortBy") || "date_desc",
    }),
    [searchParams]
  );

  // Fetch data
  const {
    data: transactionsData,
    isLoading,
    isError,
  } = useTransactions(queryParams);
  const { data: filterOptionsData, isLoading: isLoadingFilters } =
    useFilterOptions();
  const { data: statsData } = useTransactionStats(queryParams);

  const transactions = transactionsData?.data || [];
  const pagination = transactionsData?.pagination || {
    page: 1,
    totalPages: 1,
    totalCount: 0,
  };
  const filterOptions = filterOptionsData?.data || {};
  const stats = statsData?.data || {};

  // Refresh all data
  const handleRefresh = useCallback(() => {
    qClient.invalidateQueries({ queryKey: ["transactions"] });
    qClient.invalidateQueries({ queryKey: ["transactionStats"] });
    qClient.invalidateQueries({ queryKey: ["filterOptions"] });
    toast.success("Data refreshed");
  }, [qClient, toast]);

  // Update URL params
  const updateParams = useCallback(
    (updates) => {
      const newParams = new URLSearchParams(searchParams);

      Object.entries(updates).forEach(([key, value]) => {
        newParams.delete(key);
        if (value === null || value === undefined || value === "") return;

        if (Array.isArray(value)) {
          value.forEach((v) => {
            if (v !== null && v !== undefined && v !== "") {
              newParams.append(key, v);
            }
          });
        } else {
          newParams.set(key, value);
        }
      });

      // Reset to page 1 when filters change (except for page changes)
      if (!("page" in updates)) {
        newParams.set("page", "1");
      }

      setSearchParams(newParams);
    },
    [searchParams, setSearchParams]
  );

  const handleSearch = (keyword) => {
    updateParams({ keyword });
  };

  const handleFilterChange = (newFilters) => {
    const filterUpdates = {
      region: newFilters.region || [],
      gender: newFilters.gender || [],
      status: newFilters.status || [],
      paymentMethod: newFilters.paymentMethod || [],
      productCategory: newFilters.productCategory || [],
      deliveryType: newFilters.deliveryType || [],
      tags: newFilters.tags || [],
      minAge: newFilters.minAge || null,
      maxAge: newFilters.maxAge || null,
      minAmount: newFilters.minAmount || null,
      maxAmount: newFilters.maxAmount || null,
      startDate: newFilters.startDate || null,
      endDate: newFilters.endDate || null,
    };
    updateParams(filterUpdates);
  };

  const handlePageChange = (page) => {
    updateParams({ page });
  };

  const handleSortChange = (sortBy) => {
    updateParams({ sortBy });
  };

  const handleExport = () => {
    try {
      transactionApi.exportCSV(queryParams);
      toast.success("Export started - check your downloads");
    } catch (err) {
      toast.error("Export failed");
    }
  };

  const handleRowClick = (transaction) => {
    setSelectedTransaction(transaction);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
      notation: "compact",
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900">
      {/* Premium Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-gradient-to-r from-indigo-900/80 via-purple-900/80 to-slate-900/80 border-b border-indigo-700/30 shadow-xl">
        <div className="max-w-[1920px] mx-auto px-8 py-6 flex items-center justify-between gap-8">
          {/* Premium Logo */}
          <div className="flex items-center gap-4">
            <svg
              width="48"
              height="48"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-lg"
            >
              <rect
                x="0"
                y="0"
                width="64"
                height="64"
                rx="18"
                fill="url(#logoGradient)"
              />
              <rect
                x="14"
                y="28"
                width="10"
                height="20"
                rx="4"
                fill="#6366f1"
              />
              <rect
                x="27"
                y="18"
                width="10"
                height="30"
                rx="4"
                fill="#a78bfa"
              />
              <rect
                x="40"
                y="24"
                width="10"
                height="24"
                rx="4"
                fill="#818cf8"
              />
              <path
                d="M14 24L32 10L50 24"
                stroke="#6366f1"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient
                  id="logoGradient"
                  x1="0"
                  y1="0"
                  x2="64"
                  y2="64"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#6366f1" />
                  <stop offset="1" stopColor="#818cf8" />
                </linearGradient>
              </defs>
            </svg>
            <div>
              <h1 className="text-2xl font-extrabold text-white tracking-wide drop-shadow">
                TruEstate
              </h1>
              <p className="text-sm text-indigo-200 font-medium">
                RMS Dashboard
              </p>
            </div>
          </div>

          {/* SearchBar with glass effect */}
          <div className="flex-1 mx-8">
            <SearchBar
              value={queryParams.keyword}
              onChange={handleSearch}
              placeholder="Search customers, phone, products..."
              className="rounded-xl bg-white/10 backdrop-blur border border-indigo-400/20 shadow-md px-4 py-2 text-white focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          {/* Premium Actions */}
          <div className="flex items-center gap-4">
            <Link
              to="/analytics"
              className="btn-secondary flex items-center gap-2 rounded-xl shadow-md bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2 hover:scale-105 transition"
            >
              <BarChart2 className="w-5 h-5" />
              Analytics
            </Link>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-white/10 text-indigo-200 hover:bg-indigo-700/30 transition-colors shadow"
              title={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
            >
              {theme === "dark" ? (
                <Sun className="w-6 h-6" />
              ) : (
                <Moon className="w-6 h-6" />
              )}
            </button>
            <button
              onClick={handleRefresh}
              className="btn-secondary flex items-center gap-2 rounded-xl shadow bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-4 py-2 hover:scale-105 transition"
            >
              <RefreshCw className="w-5 h-5" />
              Refresh
            </button>
            <button
              onClick={handleExport}
              className="btn-primary flex items-center gap-2 rounded-xl shadow bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-4 py-2 hover:scale-105 transition"
            >
              <Download className="w-5 h-5" />
              Export CSV
            </button>
          </div>
        </div>
      </header>

      {/* Premium Stats Bar */}
      <div className="max-w-[1920px] mx-auto px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            icon={IconTransactions}
            label="Total Transactions"
            value={stats.totalTransactions?.toLocaleString() || "—"}
            color="primary"
          />
          <StatsCard
            icon={IconRevenue}
            label="Total Revenue"
            value={formatCurrency(stats.totalRevenue || 0)}
            color="emerald"
          />
          <StatsCard
            icon={IconCompleted}
            label="Completed Orders"
            value={
              stats.statusBreakdown
                ?.find((s) => s.status === "Completed")
                ?.count.toLocaleString() || "—"
            }
            color="blue"
          />
          <StatsCard
            icon={IconFilter}
            label="Filtered Results"
            value={pagination.totalCount?.toLocaleString() || "—"}
            color="amber"
          />
        </div>
      </div>

      {/* Main Content with glass and shadow */}
      <main className="max-w-[1920px] mx-auto px-8 pb-8">
        <div className="flex gap-8">
          {/* Sidebar - Filters with glass effect */}
          <aside className="w-80 flex-shrink-0">
            <div className="sticky top-32">
              <div className="rounded-2xl bg-white/10 backdrop-blur-xl shadow-lg p-4">
                <FilterPanel
                  filterOptions={filterOptions}
                  filters={{
                    region: queryParams.region,
                    gender: queryParams.gender,
                    status: queryParams.status,
                    paymentMethod: queryParams.paymentMethod,
                    productCategory: queryParams.productCategory,
                    tags: queryParams.tags,
                    deliveryType: queryParams.deliveryType,
                    minAge: queryParams.minAge,
                    maxAge: queryParams.maxAge,
                    minAmount: queryParams.minAmount,
                    maxAmount: queryParams.maxAmount,
                    startDate: queryParams.startDate,
                    endDate: queryParams.endDate,
                  }}
                  onFilterChange={handleFilterChange}
                  isLoading={isLoadingFilters}
                />
              </div>
            </div>
          </aside>

          {/* Data Grid with premium card effect */}
          <div className="flex-1 space-y-6">
            {isError && (
              <div className="rounded-2xl bg-gradient-to-r from-red-500/10 to-indigo-500/10 shadow-lg p-8 text-center text-red-400">
                <p className="font-semibold text-lg">
                  Failed to load transactions
                </p>
                <p className="text-sm text-indigo-200 mt-2">
                  Please check if the backend server is running
                </p>
                <button
                  onClick={handleRefresh}
                  className="btn-secondary mt-6 rounded-xl px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow hover:scale-105 transition"
                >
                  Try Again
                </button>
              </div>
            )}

            <div className="rounded-2xl bg-white/10 backdrop-blur-xl shadow-lg p-4">
              <TransactionTable
                transactions={transactions}
                isLoading={isLoading}
                sortBy={queryParams.sortBy}
                onSortChange={handleSortChange}
                onRowClick={handleRowClick}
              />
            </div>

            {!isLoading && transactions.length > 0 && (
              <div className="rounded-2xl bg-white/10 backdrop-blur-xl shadow-lg p-4">
                <Pagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  totalCount={pagination.totalCount}
                  limit={queryParams.limit}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Transaction Detail Modal */}
      {selectedTransaction && (
        <TransactionModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}
      {/* Premium Footer */}
      <footer className="w-full py-6 mt-8 bg-gradient-to-r from-indigo-900/80 via-purple-900/80 to-slate-900/80 text-center text-indigo-200 text-sm font-medium shadow-inner">
        &copy; {new Date().getFullYear()} Estate Dashboard.
      </footer>
    </div>
  );


}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/analytics" element={<Analytics />} />
          </Routes>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}




