import React from 'react';
import { useMetrics } from '../hooks/useApi';
import { MetricsLineChart, PlatformPieChart } from './Charts';
import DashboardShell from './dashboard/DashboardShell';
import {
  LayoutDashboard,
  BarChart3,
  Search,
  ShoppingBag,
  Users,
  Activity,
  Settings,
  FileText,
  TrendingUp,
} from 'lucide-react';

const realtimeStats = [
  {
    label: 'Active Now',
    value: '563',
    change: '+6.5% from last period',
    changePositive: true,
  },
  {
    label: 'Active Users',
    value: '8,234',
    change: '+6.5% from last period',
    changePositive: true,
  },
  {
    label: 'Avg. Session Time',
    value: '3m 24s',
    change: '+6.5% from last period',
    changePositive: true,
  },
  {
    label: 'Bounce Rate',
    value: '42.3%',
    change: '-6.5% from last period',
    changePositive: false,
  },
];

const financialSummary = {
  roi: '150%',
  roiChange: '+5.8% from last period',
  revenue: '2,450,000',
  revenueChange: '+8.2% from last period',
  profit: '1,470,000',
  profitChange: '+8.2% from last period',
  cost: '980,000',
  costChange: '-8.2% from last period',
};

const conversionStats = {
  activeUsers: 45,
  newLeads: 30,
  conversions: 15,
};

export const Dashboard: React.FC = () => {
  const { metrics, loading, error } = useMetrics();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#fdf6f0]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#fdf6f0] flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl max-w-md">
          <p className="font-semibold mb-1">Error loading dashboard</p>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardShell
      title="Overview Dashboard"
      subtitle="Real-time marketing performance insights"
      roleLabel="Admin  Overview"
      menuItems={[
        { label: 'Overview Dashboard', icon: <LayoutDashboard />, active: true },
        { label: 'Campaign Performance', icon: <BarChart3 /> },
        { label: 'SEO & Web Analytics', icon: <Search /> },
        { label: 'E-commerce Insights', icon: <ShoppingBag /> },
        { label: 'CRM & Leads', icon: <Users /> },
        { label: 'Trend Analysis', icon: <TrendingUp /> },
      ]}
      actions={
        <button className="inline-flex items-center px-4 py-2 rounded-full bg-white shadow-md text-sm font-medium text-gray-800 hover:shadow-lg transition">
          Filter
        </button>
      }
    >
      <div className="space-y-8">
        {/* Real-Time Analytics */}
        <section className="bg-white rounded-3xl shadow-[0_18px_40px_rgba(0,0,0,0.08)] p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Real-Time Analytics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {realtimeStats.map((stat) => (
              <div
                key={stat.label}
                className="bg-gray-50 rounded-2xl px-4 py-4 flex flex-col justify-between border border-gray-100"
              >
                <p className="text-xs font-medium text-gray-500 uppercase tracking-[0.12em]">
                  {stat.label}
                </p>
                <p className="mt-2 text-3xl font-semibold text-gray-900">{stat.value}</p>
                <p
                  className={`mt-1 text-xs font-medium ${
                    stat.changePositive ? 'text-emerald-600' : 'text-red-500'
                  }`}
                >
                  {stat.change}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Middle row: Financial Overview + User Conversion Funnel */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Financial Overview */}
          <section className="bg-white rounded-3xl shadow-[0_18px_40px_rgba(0,0,0,0.08)] p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Financial Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-[220px,1fr] gap-6 items-center">
              <div className="flex justify-center">
                <PlatformPieChart metrics={metrics} title="Revenue by Platform" />
              </div>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-[0.12em] mb-1">
                    ROI
                  </p>
                  <p className="text-2xl font-semibold text-gray-900">{financialSummary.roi}</p>
                  <p className="text-xs text-emerald-600">{financialSummary.roiChange}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-gray-50 p-3 border border-gray-100">
                    <p className="text-xs text-gray-500">Total Revenue</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {financialSummary.revenue}
                    </p>
                    <p className="text-xs text-emerald-600">{financialSummary.revenueChange}</p>
                  </div>
                  <div className="rounded-2xl bg-gray-50 p-3 border border-gray-100">
                    <p className="text-xs text-gray-500">Total Profit</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {financialSummary.profit}
                    </p>
                    <p className="text-xs text-emerald-600">{financialSummary.profitChange}</p>
                  </div>
                  <div className="rounded-2xl bg-gray-50 p-3 border border-gray-100">
                    <p className="text-xs text-gray-500">Total Cost</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {financialSummary.cost}
                    </p>
                    <p className="text-xs text-red-500">{financialSummary.costChange}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* User Conversion Funnel */}
          <section className="bg-white rounded-3xl shadow-[0_18px_40px_rgba(0,0,0,0.08)] p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">User Conversion Funnel</h2>
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex-1 flex flex-col items-center gap-2">
                <div className="w-40 h-10 bg-red-500 rounded-t-xl" />
                <div className="w-32 h-10 bg-orange-400" />
                <div className="w-24 h-10 bg-amber-300 rounded-b-xl" />
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-red-500" />
                    <span className="text-gray-700">Active Users</span>
                  </div>
                  <span className="font-semibold text-gray-900">{conversionStats.activeUsers}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-orange-400" />
                    <span className="text-gray-700">New Leads</span>
                  </div>
                  <span className="font-semibold text-gray-900">{conversionStats.newLeads}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-amber-300" />
                    <span className="text-gray-700">Conversion</span>
                  </div>
                  <span className="font-semibold text-gray-900">
                    {conversionStats.conversions}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Bottom row: LTV:CAC Ratio + Conversions Platform */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <section className="bg-white rounded-3xl shadow-[0_18px_40px_rgba(0,0,0,0.08)] p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">LTV:CAC Ratio</h2>
            <MetricsLineChart
              metrics={metrics}
              metric="revenue"
              title="Revenue Trend (proxy for LTV:CAC)"
              color="#f97316"
            />
          </section>
          <section className="bg-white rounded-3xl shadow-[0_18px_40px_rgba(0,0,0,0.08)] p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Conversions Platform</h2>
            <PlatformPieChart metrics={metrics} title="Conversions by Platform" />
          </section>
        </div>
      </div>
    </DashboardShell>
  );
};
