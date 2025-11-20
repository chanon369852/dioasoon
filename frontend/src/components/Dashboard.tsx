import React, { useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMetrics, useCampaigns } from '../hooks/useApi';
import DashboardShell from './dashboard/DashboardShell';
import {
  LayoutDashboard,
  BarChart3,
  Search,
  ShoppingBag,
  Users,
  Settings,
  FileText,
  TrendingUp,
  Filter,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  CheckSquare,
  Share2,
  Bell,
} from 'lucide-react';
import { MetricsLineChart, MetricsBarChart, PlatformPieChart, ChartDatum } from './Charts';
import {
  mockOverviewHighlights,
  mockPlatformShare,
  mockCampaignList,
  mockSeoSnapshots,
  mockSeoRealtimeStats,
  mockSeoTechnicalScores,
  mockSeoKeywordsDetailed,
  mockSeoCompetitors,
  mockSeoPositionDistribution,
  mockSeoCompetitiveMap,
  mockSeoConversionSummary,
  mockSeoIssues,
  mockSeoAuthorityScores,
  mockSeoBacklinkHighlights,
  mockSeoOrganicSearch,
  mockSeoAnchors,
  mockSeoReferringDomains,
  mockSeoRegionalPerformance,
  mockSeoRightRailStats,
  mockSeoUrlRatings,
  mockCommerceInsights,
  mockCommerceRealtime,
  mockCommerceProfitability,
  mockCommerceConversionFunnel,
  mockCommerceRevenueTrend,
  mockOverviewRealtime,
  mockCrmPipeline,
  mockCrmRealtime,
  mockCrmStages,
  mockCrmAgeRange,
  mockCrmLeads,
  mockTrendInsights,
  mockTrendRealtime,
  mockTrendRevenueByChannel,
  mockTrendSalesFunnel,
  mockTrendRevenueTrend,
  mockTrendLeadSources,
  mockTrendSalesReps,
  mockSettingsShortcuts,
  mockSettingsKpis,
  mockSettingsBranding,
  mockSettingsRefresh,
  mockSettingsIntegrations,
  mockSettingsUsers,
  mockSettingsAlerts,
  mockReportAutomation,
  mockReportBuilders,
  mockReportStatus,
  mockRealtimeStats,
  mockFinancialOverview,
  mockConversionFunnel,
  mockLtvTrend,
  mockConversionPlatforms,
  mockProductPerformance,
  mockCampaignSourceInsights,
  mockNotifications,
} from '../data/mockDashboard';

type SectionKey =
  | 'overview'
  | 'commerce'
  | 'campaign'
  | 'trend'
  | 'crm'
  | 'seo'
  | 'settings'
  | 'reports';

interface StatConfig {
  label: string;
  value: string;
  helper?: string;
}

const StatCard: React.FC<StatConfig> = ({ label, value, helper }) => (
  <div className="bg-white rounded-2xl px-4 py-5 border border-gray-100 shadow-sm">
    <p className="text-xs font-semibold text-gray-500 uppercase tracking-[0.24em]">{label}</p>
    <p className="mt-2 text-3xl font-semibold text-gray-900">{value}</p>
    {helper && <p className="text-xs text-gray-500">{helper}</p>}
  </div>
);

const RealTimeCard: React.FC<{
  label: string;
  value: string;
  delta: string;
  positive?: boolean;
  active?: boolean;
  onSelect?: () => void;
}> = ({ label, value, delta, positive = true, active = false, onSelect }) => {
  const interactive = Boolean(onSelect);
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive || !onSelect) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect();
    }
  };

  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
      className={`rounded-2xl border px-5 py-5 text-left transition bg-white shadow-sm flex flex-col gap-2 ${
        active ? 'border-gray-900 ring-2 ring-gray-900/10 shadow-lg translate-y-0' : 'border-gray-200 hover:-translate-y-0.5'
      } ${interactive ? 'cursor-pointer focus:outline-none focus:ring-2 focus:ring-gray-900/30' : ''}`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500">{label}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
      <div className={`inline-flex items-center gap-1 text-sm font-semibold ${positive ? 'text-emerald-600' : 'text-red-500'}`}>
        {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
        {delta}
      </div>
      <p className="text-xs text-gray-500">from last period</p>
    </div>
  );
};

const ReportBuilderCard: React.FC<{ builder: typeof mockReportBuilders.builders[0]; actionLabel: string }> = ({ builder, actionLabel }) => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">Report</p>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
      <div>
        <p className="text-xs text-gray-500">Name Report</p>
        <p className="mt-1 font-semibold text-gray-900">{builder.name}</p>
      </div>
      <div>
        <p className="text-xs text-gray-500">Menu</p>
        <p className="mt-1 font-semibold text-gray-900">{builder.menu}</p>
      </div>
      <div>
        <p className="text-xs text-gray-500">Date Range</p>
        <p className="mt-1 font-semibold text-gray-900">{builder.dateRange}</p>
      </div>
    </div>
    <div>
      <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Format</p>
      <div className="mt-2 flex flex-wrap gap-3">
        {builder.format.map((format) => (
          <button key={format} className="rounded-2xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700">
            {format}
          </button>
        ))}
      </div>
    </div>
    <button className="w-full rounded-full border border-gray-200 bg-gray-50 py-2 text-sm font-semibold text-gray-700 hover:border-gray-400">
      {actionLabel}
    </button>
  </div>
);

const ScheduleReportCard: React.FC<{ schedule: typeof mockReportBuilders.schedule }> = ({ schedule }) => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">Schedule Report</p>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
      <div>
        <p className="text-xs text-gray-500">Name Report</p>
        <p className="mt-1 font-semibold text-gray-900">{schedule.name}</p>
      </div>
      <div>
        <p className="text-xs text-gray-500">Menu</p>
        <p className="mt-1 font-semibold text-gray-900">{schedule.menu}</p>
      </div>
      <div>
        <p className="text-xs text-gray-500">Date Range</p>
        <p className="mt-1 font-semibold text-gray-900">{schedule.dateRange}</p>
      </div>
      <div>
        <p className="text-xs text-gray-500">Schedule Time</p>
        <p className="mt-1 font-semibold text-gray-900">{schedule.scheduleTime}</p>
      </div>
    </div>
    <div>
      <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Email Recipients</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {schedule.recipients.map((email) => (
          <span key={email} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">
            {email}
          </span>
        ))}
      </div>
    </div>
    <div>
      <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Format</p>
      <div className="mt-2 flex flex-wrap gap-3">
        {mockReportBuilders.builders[0].format.map((format) => (
          <button key={format} className="rounded-2xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700">
            {format}
          </button>
        ))}
      </div>
    </div>
    <button className="w-full rounded-full border border-gray-200 bg-gray-50 py-2 text-sm font-semibold text-gray-700 hover:border-gray-400">
      Schedule Report
    </button>
  </div>
);

const ReportStatusTable: React.FC = () => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">Report Status</p>
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-[0.2em] text-gray-500">
            <th className="py-2 pr-4">Name</th>
            <th className="py-2 pr-4">Role</th>
            <th className="py-2 pr-4">Status</th>
            <th className="py-2">Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {mockReportStatus.map((row) => (
            <tr key={row.email} className="text-gray-800">
              <td className="py-3 pr-4">
                <p className="font-semibold">{row.name}</p>
                <p className="text-xs text-gray-400">{row.email}</p>
              </td>
              <td className="py-3 pr-4">
                <span className="px-3 py-1 rounded-full bg-gray-900 text-white text-xs">{row.role}</span>
              </td>
              <td className="py-3 pr-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    row.status === 'Download'
                      ? 'bg-blue-50 text-blue-600'
                      : row.status === 'Scheduled'
                      ? 'bg-amber-50 text-amber-600'
                      : 'bg-emerald-50 text-emerald-600'
                  }`}
                >
                  {row.status}
                </span>
              </td>
              <td className="py-3">{row.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const KpiSettingsTable: React.FC = () => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-semibold text-gray-900">KPI Setup & Thresholds</p>
        <p className="text-xs text-gray-500">Configure alert logic for every dashboard</p>
      </div>
      <button className="px-3 py-1 rounded-full border border-gray-200 text-xs">+ Add KPI</button>
    </div>
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-[0.2em] text-gray-500">
            <th className="py-2 pr-4">Alert Name</th>
            <th className="py-2 pr-4">Metric</th>
            <th className="py-2 pr-4">Condition</th>
            <th className="py-2">Threshold</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {mockSettingsKpis.map((kpi) => (
            <tr key={kpi.id} className="text-gray-800">
              <td className="py-3 pr-4">{kpi.alertName}</td>
              <td className="py-3 pr-4">{kpi.metric}</td>
              <td className="py-3 pr-4">{kpi.condition}</td>
              <td className="py-3">{kpi.threshold}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const ThemeBrandingCard: React.FC = () => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">Theme & Branding</p>
    <div className="grid grid-cols-2 gap-4 text-sm">
      <div>
        <p className="text-xs text-gray-500">Color Theme</p>
        <p className="mt-1 font-semibold text-gray-900">{mockSettingsBranding.theme}</p>
      </div>
      <div>
        <p className="text-xs text-gray-500">Accent Color</p>
        <div className="mt-1 flex items-center gap-2">
          <span className="h-6 w-6 rounded-full border" style={{ backgroundColor: mockSettingsBranding.accentColor }} />
          <span className="font-semibold">{mockSettingsBranding.accentColor}</span>
        </div>
      </div>
      <div>
        <p className="text-xs text-gray-500">Color Menu</p>
        <div className="mt-1 flex items-center gap-2">
          <span className="h-6 w-6 rounded-full border" style={{ backgroundColor: mockSettingsBranding.menuColor }} />
          <span className="font-semibold">{mockSettingsBranding.menuColor}</span>
        </div>
      </div>
      <div>
        <p className="text-xs text-gray-500">Company Name</p>
        <p className="mt-1 font-semibold text-gray-900">{mockSettingsBranding.companyName}</p>
      </div>
    </div>
    <div className="space-y-2 text-sm">
      <p className="text-xs text-gray-500">Company Logo</p>
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-2xl border border-dashed border-gray-200 flex items-center justify-center text-xs text-gray-400">
          Logo
        </div>
        <button className="px-3 py-1 rounded-full border border-gray-200 text-xs">Upload Logo</button>
      </div>
    </div>
  </div>
);

const DataRefreshCard: React.FC = () => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">Data Refresh Schedule</p>
    <div className="space-y-3 text-sm">
      <div>
        <p className="text-xs text-gray-500">Refresh Frequency</p>
        <p className="mt-1 font-semibold text-gray-900">{mockSettingsRefresh.frequency}</p>
      </div>
      <div>
        <p className="text-xs text-gray-500">Refresh Manual</p>
        <p className="mt-1 font-semibold text-gray-900">{mockSettingsRefresh.manual}</p>
      </div>
      <div>
        <p className="text-xs text-gray-500">Refresh Real-Time</p>
        <p className="mt-1 font-semibold text-gray-900">{mockSettingsRefresh.realtime}</p>
      </div>
    </div>
  </div>
);

const ApiIntegrationCard: React.FC = () => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">API Integration</p>
    <div className="space-y-3">
      {mockSettingsIntegrations.map((integration) => (
        <div key={integration.id} className="flex items-center justify-between rounded-2xl border border-gray-100 p-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-500">
              {integration.name[0]}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">{integration.name}</p>
              <p className="text-xs text-gray-500">{integration.syncedAt}</p>
            </div>
          </div>
          <button
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${
              integration.status === 'Connected' ? 'border-emerald-200 text-emerald-600 bg-emerald-50' : 'border-gray-200 text-gray-600'
            }`}
          >
            {integration.status}
          </button>
        </div>
      ))}
    </div>
  </div>
);

const UserRolesCard: React.FC = () => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <div className="flex items-center justify-between">
      <p className="text-sm font-semibold text-gray-900">User Roles & Permissions</p>
      <button className="px-3 py-1 rounded-full border border-gray-200 text-xs">+ Add User</button>
    </div>
    <div className="space-y-3 text-sm">
      {mockSettingsUsers.map((user) => (
        <div key={user.id} className="flex items-center justify-between rounded-2xl border border-gray-100 p-3">
          <div>
            <p className="font-semibold text-gray-900">{user.name}</p>
            <p className="text-xs text-gray-500">{user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-gray-900 text-white text-xs">{user.role}</span>
            <span className="text-xs text-emerald-600">{user.status}</span>
          </div>
        </div>
      ))}
    </div>
    <div className="text-xs text-gray-500">
      <p>Role Permissions:</p>
      <p>Admin: Access to all features and configuration.</p>
      <p>Analyst: View-only dashboards, reports, and KPIs.</p>
      <p>Executive: View-only access to dashboards and reports.</p>
    </div>
  </div>
);

const AlertSettingsCard: React.FC = () => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">Alert & Notification Settings</p>
    <div className="space-y-4 text-sm">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Alert Types</p>
        <div className="mt-2 space-y-2">
          {mockSettingsAlerts.alertTypes.map((alert) => (
            <label key={alert.label} className="flex items-center justify-between text-gray-700">
              <span>{alert.label}</span>
              <input type="checkbox" checked={alert.enabled} readOnly className="h-4 w-4 rounded border-gray-300" />
            </label>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Delivery Channels</p>
        <div className="mt-2 space-y-2">
          {mockSettingsAlerts.deliveryChannels.map((channel) => (
            <label key={channel.label} className="flex items-center justify-between text-gray-700">
              <span>{channel.label}</span>
              <input type="checkbox" checked={channel.enabled} readOnly className="h-4 w-4 rounded border-gray-300" />
            </label>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Email Recipients</p>
        <div className="mt-2 space-y-2">
          {mockSettingsAlerts.recipients.map((email) => (
            <div key={email} className="rounded-2xl border border-gray-100 px-3 py-2 text-gray-700">
              {email}
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const SeoConversionCard: React.FC<{ summary: typeof mockSeoConversionSummary }> = ({ summary }) => {
  const total = summary.breakdown.reduce((sum, item) => sum + item.value, 0) || 1;
  let cumulative = 0;
  const segments = summary.breakdown.map((item) => {
    const from = (cumulative / total) * 100;
    cumulative += item.value;
    const to = (cumulative / total) * 100;
    return `${item.color} ${from}% ${to}%`;
  });

  return (
    <div className="rounded-3xl border border-orange-100 bg-gradient-to-br from-white to-orange-50/40 p-6 flex flex-col gap-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
      <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="relative h-32 w-32">
            <div
              className="h-full w-full rounded-full"
              style={{ background: `conic-gradient(${segments.join(', ')})` }}
            />
            <div className="absolute inset-3 rounded-full bg-white flex flex-col items-center justify-center">
              <p className="text-xl font-semibold text-gray-900">{summary.total.toLocaleString('en-US')}</p>
              <p className="text-[11px] text-gray-500 uppercase tracking-wide">Total</p>
            </div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Conversions</p>
            <p className="text-2xl font-semibold text-gray-900">{summary.goalName}</p>
            <p className="text-sm font-medium text-emerald-600">{summary.delta}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white/80 border border-orange-100 px-4 py-3 text-sm text-gray-600">
          Track how each segment contributes to the total goal. The highest values bubble to the top so you can focus instantly.
        </div>
      </div>
      <div className="flex-1 space-y-3 text-sm bg-white/60 rounded-2xl border border-orange-100 p-4">
        {summary.breakdown.map((item) => (
          <div key={item.label} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-gray-700 font-medium">{item.label}</span>
            </div>
            <span className="font-semibold text-gray-900">{item.value.toLocaleString('en-US')}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const ChannelComparisonChart: React.FC<{ data: typeof mockTrendRevenueByChannel }> = ({ data }) => {
  const max = Math.max(...data.flatMap((d) => [d.revenue, d.cost]), 1);
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
      <p className="text-sm font-semibold text-gray-900">Revenue and costs by channel</p>
      <div className="space-y-4">
        {data.map((item) => (
          <div key={item.channel}>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{item.channel}</span>
              <span>${item.revenue}K</span>
            </div>
            <div className="mt-2 space-y-1">
              <div className="h-3 rounded-full bg-pink-200">
                <div className="h-full rounded-full bg-pink-500" style={{ width: `${(item.revenue / max) * 100}%` }} />
              </div>
              <div className="h-3 rounded-full bg-gray-200">
                <div className="h-full rounded-full bg-gray-500" style={{ width: `${(item.cost / max) * 100}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-4 text-xs text-gray-500">
        <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-pink-500" />Revenue</span>
        <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-gray-500" />Cost</span>
      </div>
    </div>
  );
};

const SalesFunnelChart: React.FC<{ stages: typeof mockTrendSalesFunnel }> = ({ stages }) => {
  const max = Math.max(...stages.map((stage) => stage.value), 1);
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
      <p className="text-sm font-semibold text-gray-900">Sales Funnel</p>
      <div className="space-y-4">
        {stages.map((stage) => (
          <div key={stage.stage} className="space-y-1">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{stage.stage}</span>
              <span>{stage.value.toLocaleString()}</span>
            </div>
            <div className="h-6 rounded-full bg-emerald-100">
              <div className="h-full rounded-full bg-emerald-500" style={{ width: `${(stage.value / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const RevenueTrendChart: React.FC<{ data: typeof mockTrendRevenueTrend }> = ({ data }) => {
  const max = Math.max(...data.map((point) => point.revenue), 1);
  const points = data
    .map((point, idx) => {
      const x = (idx / (data.length - 1)) * 100;
      const y = 100 - (point.revenue / max) * 100;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
      <p className="text-sm font-semibold text-gray-900">Revenue Trend</p>
      <div className="h-64">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full text-purple-500">
          <polyline fill="none" stroke="currentColor" strokeWidth="2" points={points} />
          <polyline fill="rgba(167,139,250,0.2)" stroke="none" points={`0,100 ${points} 100,100`} />
        </svg>
      </div>
      <div className="flex justify-between text-xs text-gray-500">
        {data.map((point) => (
          <span key={point.month}>{point.month}</span>
        ))}
      </div>
    </div>
  );
};

const YtdRevenueCard: React.FC<{ data: typeof mockTrendRevenueTrend }> = ({ data }) => {
  const total = data.reduce((sum, point) => sum + point.revenue, 0);
  const peak = data.reduce((prev, curr) => (curr.revenue > prev.revenue ? curr : prev), data[0]);
  const low = data.reduce((prev, curr) => (curr.revenue < prev.revenue ? curr : prev), data[0]);
  const avg = Math.round(total / data.length);
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
      <p className="text-sm font-semibold text-gray-900">YTD revenue</p>
      <p className="text-3xl font-bold text-indigo-600">${(total / 1000).toFixed(0)}K</p>
      <p className="text-xs text-gray-500">+2.5% from last period</p>
      <div className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-gray-500">Peak: ${peak.revenue.toLocaleString()} ({peak.month})</span>
          <span className="text-emerald-600 text-xs">+2.8%</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-500">Lowest: ${low.revenue.toLocaleString()} ({low.month})</span>
          <span className="text-red-500 text-xs">-3.7%</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-500">Average: ${avg.toLocaleString()}</span>
          <span className="text-emerald-600 text-xs">+2.3%</span>
        </div>
      </div>
    </div>
  );
};

const LeadSourceTable: React.FC<{ sources: typeof mockTrendLeadSources }> = ({ sources }) => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">Where Leads Come From</p>
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-[0.2em] text-gray-500">
            <th className="py-2 pr-4">Source</th>
            <th className="py-2 pr-4">Leads</th>
            <th className="py-2 pr-4">Cost</th>
            <th className="py-2 pr-4">Revenue</th>
            <th className="py-2">ROI</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {sources.map((row) => (
            <tr key={row.source} className="text-gray-800">
              <td className="py-3 pr-4 font-semibold">{row.source}</td>
              <td className="py-3 pr-4">{row.leads}</td>
              <td className="py-3 pr-4">${row.cost.toLocaleString()}</td>
              <td className="py-3 pr-4">${row.revenue.toLocaleString()}</td>
              <td className="py-3">{row.roi}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const SalesRepTable: React.FC<{ reps: typeof mockTrendSalesReps }> = ({ reps }) => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">Who Closed The Deal</p>
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-[0.2em] text-gray-500">
            <th className="py-2 pr-4">Sales Rep</th>
            <th className="py-2 pr-4">Leads Assigned</th>
            <th className="py-2 pr-4">Conversion Rate</th>
            <th className="py-2">Revenue Closed</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {reps.map((rep) => (
            <tr key={rep.rep} className="text-gray-800">
              <td className="py-3 pr-4 font-semibold">{rep.rep}</td>
              <td className="py-3 pr-4">{rep.leadsAssigned}</td>
              <td className="py-3 pr-4">{rep.conversionRate}</td>
              <td className="py-3">{rep.revenue}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const CrmStageChart: React.FC<{ stages: typeof mockCrmStages }> = ({ stages }) => {
  const max = Math.max(...stages.map((stage) => stage.value), 1);
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
      <p className="text-sm font-semibold text-gray-900">Pipeline status</p>
      <div className="space-y-3">
        {stages.map((stage) => (
          <div key={stage.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{stage.label}</span>
              <span>{stage.value.toFixed(1)}x</span>
            </div>
            <div className="h-6 rounded-full bg-gray-100">
              <div className="h-full rounded-full" style={{ width: `${(stage.value / max) * 100}%`, backgroundColor: stage.color }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CrmAgeDonut: React.FC<{ ranges: typeof mockCrmAgeRange }> = ({ ranges }) => {
  const total = ranges.reduce((sum, range) => sum + range.customers, 0) || 1;
  let cumulative = 0;
  const gradients = ranges.map((range) => {
    const from = (cumulative / total) * 100;
    cumulative += range.customers;
    const to = (cumulative / total) * 100;
    return `${range.color} ${from}% ${to}%`;
  });

  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
      <p className="text-sm font-semibold text-gray-900">Age Range</p>
      <div className="flex items-center gap-4">
        <div className="h-36 w-36 rounded-full" style={{ background: `conic-gradient(${gradients.join(', ')})` }}>
          <div className="h-full w-full flex items-center justify-center">
            <div className="h-18 w-18 rounded-full bg-white flex flex-col items-center justify-center">
              <p className="text-xl font-semibold text-gray-900">{total}</p>
              <p className="text-xs text-gray-500">Customers</p>
            </div>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          {ranges.map((range) => (
            <div key={range.label} className="grid grid-cols-4 gap-2 items-center">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: range.color }} />
                <span className="text-gray-700">{range.label}</span>
              </div>
              <span className="text-gray-500">{range.customers}</span>
              <span className="text-gray-500">{range.value}</span>
              <span className="font-semibold text-gray-900">{range.roi}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const LeadTrackingTable: React.FC<{ leads: typeof mockCrmLeads }> = ({ leads }) => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-semibold text-gray-900">Lead Tracking</p>
        <p className="text-xs text-gray-500">7 leads</p>
      </div>
      <button className="px-3 py-1 rounded-full border border-gray-200 text-xs">Export</button>
    </div>
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-[0.2em] text-gray-500">
            <th className="py-2 pr-4">Lead</th>
            <th className="py-2 pr-4">Company</th>
            <th className="py-2 pr-4">Source</th>
            <th className="py-2 pr-4">Status</th>
            <th className="py-2 pr-4">Value</th>
            <th className="py-2">Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {leads.map((lead) => (
            <tr key={`${lead.lead}-${lead.company}`} className="text-gray-800">
              <td className="py-3 pr-4">
                <p className="font-semibold">{lead.lead}</p>
                <p className="text-xs text-gray-400">{lead.lead.toLowerCase().replace(' ', '.')}@example.com</p>
              </td>
              <td className="py-3 pr-4">{lead.company}</td>
              <td className="py-3 pr-4">{lead.source}</td>
              <td className="py-3 pr-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    lead.status === 'Converted'
                      ? 'bg-emerald-50 text-emerald-600'
                      : lead.status === 'In Progress'
                      ? 'bg-amber-50 text-amber-600'
                      : lead.status === 'Lost'
                      ? 'bg-red-50 text-red-600'
                      : 'bg-blue-50 text-blue-600'
                  }`}
                >
                  {lead.status}
                </span>
              </td>
              <td className="py-3 pr-4">{lead.value}</td>
              <td className="py-3">{lead.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const CommerceFunnelChart: React.FC<{ steps: typeof mockCommerceConversionFunnel }> = ({ steps }) => {
  const max = steps[0]?.value || 1;
  const animated = useAnimatedReveal();
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
      <p className="text-sm font-semibold text-gray-900">Conversion Rate</p>
      <div className="space-y-2">
        {steps.map((step, index) => {
          const width = ((steps.length - index) / steps.length) * 100;
          return (
            <div key={step.label} className="flex flex-col items-center gap-1">
              <div
                className="rounded-full h-8 transition-all duration-700 ease-out"
                style={{ width: animated ? `${width}%` : '0%', backgroundColor: step.color }}
              />
              <div className="text-xs text-gray-600 flex items-center gap-2">
                <span className="font-semibold text-gray-900">{step.label}</span>
                <span>{step.value}%</span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-3 text-xs text-gray-500">
        {steps.map((step) => (
          <span key={step.label} className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: step.color }} />
            {step.label}
          </span>
        ))}
      </div>
    </div>
  );
};

const SeoIssuesCard: React.FC<{ issues: typeof mockSeoIssues }> = ({ issues }) => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">Platform health</p>
    <div className="space-y-3">
      {issues.map((issue) => (
        <div key={issue.label} className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-900">{issue.label}</p>
            <p className="text-xs text-gray-500">{issue.helper}</p>
          </div>
          <span className={`text-sm font-semibold ${issue.positive ? 'text-emerald-600' : 'text-orange-500'}`}>{issue.value}</span>
        </div>
      ))}
    </div>
  </div>
);

const SectionTitle: React.FC<{ title: string; subtitle?: string; actions?: React.ReactNode; badge?: React.ReactNode }> = ({
  title,
  subtitle,
  actions,
  badge,
}) => (
  <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
    <div>
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
    </div>
    {(badge || actions) && (
      <div className="flex items-center gap-2">
        {badge}
        {actions}
      </div>
    )}
  </div>
);

const ZeroState: React.FC<{ message?: string }> = ({ message }) => (
  <div className="bg-gradient-to-br from-white to-orange-50 border border-dashed border-orange-200 rounded-3xl p-6 text-center">
    <p className="text-lg font-semibold text-gray-900">No data available</p>
    <p className="text-sm text-gray-500 mt-2">{message || 'Sample data only • connect your live API sources when ready'}</p>
  </div>
);

const AlertBadge: React.FC<{ label: string; severity?: 'info' | 'warning' | 'success' }> = ({ label, severity = 'info' }) => {
  const styles = {
    info: 'bg-blue-100 text-blue-700',
    warning: 'bg-amber-100 text-amber-800',
    success: 'bg-emerald-100 text-emerald-700',
  };
  return <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[severity]}`}>{label}</span>;
};

const NotificationCenter: React.FC = () => {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  const severityClass = (severity: string) => {
    if (severity === 'warning') return 'bg-amber-50 border-amber-100 text-amber-800';
    if (severity === 'success') return 'bg-emerald-50 border-emerald-100 text-emerald-800';
    return 'bg-blue-50 border-blue-100 text-blue-800';
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        className="relative inline-flex items-center justify-center rounded-full border border-gray-200 bg-white p-2 text-gray-700 hover:border-gray-300"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-[10px] font-semibold text-white flex items-center justify-center">
          {mockNotifications.length}
        </span>
      </button>
      {open && (
        <div className="absolute right-0 mt-3 w-80 rounded-3xl border border-gray-100 bg-white p-4 shadow-2xl z-20">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-gray-900">Notifications</p>
            <button className="text-xs text-gray-500" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
          <div className="space-y-3 max-h-80 overflow-auto">
            {mockNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`rounded-2xl border p-3 space-y-1 ${severityClass(notification.severity)}`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">{notification.title}</span>
                  <span>{notification.time}</span>
                </div>
                <p className="text-sm">{notification.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const useAnimatedReveal = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return ready;
};

const ProfitabilityChart: React.FC<{ data: typeof mockCommerceProfitability }> = ({ data }) => {
  const max = Math.max(...data.map((item) => item.value)) || 1;
  const animated = useAnimatedReveal();
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-gray-900">Profitability and Cost Analysis</p>
          <p className="text-xs text-gray-500">Sample dataset • replace with live metric when available</p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-[0.3em] text-gray-400">Final Cash Balance</p>
          <p className="text-lg font-semibold text-gray-900">+3.5% from last period</p>
        </div>
      </div>
      <div className="flex items-end gap-4 h-56">
        {data.map((item) => (
          <div key={item.label} className="flex-1 flex flex-col items-center gap-2">
            <div
              className="w-10 rounded-t-2xl"
              style={{ backgroundColor: item.color, height: `${(item.value / max) * 100}%` }}
            />
            <p className="text-xs font-medium text-gray-900">{item.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const RevenueOrdersTrendChart: React.FC<{ data: typeof mockCommerceRevenueTrend }> = ({ data }) => {
  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);
  const maxOrders = Math.max(...data.map((d) => d.orders), 1);
  const animated = useAnimatedReveal();
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-900">Revenue & Orders Trend</p>
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-orange-500" />Revenue</span>
          <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-red-500" />Orders</span>
        </div>
      </div>
      <div className="relative h-64">
        <div className="absolute inset-0 grid grid-rows-4 text-gray-100 text-sm">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="border-t border-dashed border-gray-200 flex-1" />
          ))}
        </div>
        <div className="relative z-10 flex h-full items-end gap-6">
          {data.map((point) => (
            <div key={point.month} className="flex-1 flex flex-col items-center gap-2">
              <div className="flex items-end gap-2 h-44">
                <div
                  className="w-8 rounded-t-2xl bg-gradient-to-t from-orange-500 to-amber-200 shadow transition-all duration-700 ease-out"
                  style={{ height: animated ? `${(point.revenue / maxRevenue) * 100}%` : '0%' }}
                />
                <div
                  className="w-1 bg-red-500 rounded transition-all duration-700 ease-out"
                  style={{ height: animated ? `${(point.orders / maxOrders) * 100}%` : '0%' }}
                />
              </div>
              <p className="text-xs text-gray-500">{point.month}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const DonutChart: React.FC<{ segments: { name: string; value: number; color: string }[] }> = ({ segments }) => {
  const total = segments.reduce((sum, seg) => sum + seg.value, 0);
  let cumulative = 0;
  const animated = useAnimatedReveal();
  const gradients = segments.map((seg) => {
    const from = (cumulative / total) * 100;
    cumulative += seg.value;
    const to = (cumulative / total) * 100;
    return `${seg.color} ${from}% ${to}%`;
  });
  return (
    <div className="flex items-center gap-4">
      <div
        className="h-32 w-32 rounded-full transition-transform duration-700 ease-out"
        style={{
          background: `conic-gradient(${gradients.join(', ')})`,
          transform: animated ? 'scale(1)' : 'scale(0.85)',
        }}
      >
        <div className="h-full w-full flex items-center justify-center">
          <div className="h-16 w-16 rounded-full bg-white" />
        </div>
      </div>
      <div className="space-y-2 text-sm">
        {segments.map((seg) => (
          <div key={seg.name} className="flex items-center gap-2 text-gray-700">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: seg.color }} />
            {seg.name}: THB {seg.value.toLocaleString('en-US')}
          </div>
        ))}
      </div>
    </div>
  );
};

const SeoSparkline: React.FC<{ values: number[]; color?: string }> = ({ values, color = '#f97316' }) => {
  if (!values.length) return null;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = Math.max(max - min, 1);
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1 || 1)) * 100;
      const y = 100 - ((value - min) / range) * 100;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg viewBox="0 0 100 100" className="w-full h-16">
      <polyline points={points} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
};

const SearchVisibilityCard: React.FC<{ snapshot: typeof mockSeoSnapshots }> = ({ snapshot }) => {
  const gaugeValue = snapshot.healthScore;
  return (
    <div className="rounded-3xl border border-gray-100 p-5 space-y-4 bg-white">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-gray-900">Search Visibility</p>
          <p className="text-xs text-gray-500">Live health and ranking signals</p>
        </div>
        <span className="text-xs text-gray-400">Updated 5 min ago</span>
      </div>
      <div className="flex flex-col md:flex-row md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="relative h-28 w-28">
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: `conic-gradient(#f97316 ${gaugeValue}%, #f3f4f6 ${gaugeValue}% 100%)`,
              }}
            />
            <div className="absolute inset-2 rounded-full bg-white flex flex-col items-center justify-center">
              <p className="text-2xl font-semibold text-gray-900">{gaugeValue}%</p>
              <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Health</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Avg. Position</p>
              <p className="text-2xl font-semibold text-gray-900">{snapshot.avgPosition}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Organic Sessions</p>
              <p className="text-2xl font-semibold text-gray-900">{snapshot.organicSessions.toLocaleString('en-US')}</p>
            </div>
          </div>
        </div>
        <div className="flex-1 border-l border-dashed border-gray-200 pl-6">
          <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Sessions (7d)</p>
          <p className="text-sm text-gray-900">Week-on-week trend</p>
          <SeoSparkline values={snapshot.sessionTrend} />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        {snapshot.keywords.map((keyword) => (
          <div key={keyword.keyword} className="rounded-2xl border border-gray-100 p-3">
            <p className="text-xs text-gray-500 truncate">{keyword.keyword}</p>
            <p className="text-lg font-semibold text-gray-900">#{keyword.position}</p>
            <p className="text-xs text-emerald-500">{keyword.change} • Vol. {keyword.volume.toLocaleString('en-US')}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const TechnicalScoreList: React.FC<{ scores: typeof mockSeoTechnicalScores }> = ({ scores }) => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">Technical Readiness</p>
    <div className="space-y-3">
      {scores.map((item) => (
        <div key={item.label} className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-900">{item.label}</p>
            <p className="text-xs text-gray-500">{item.helper}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-gray-900">{item.value}%</span>
            <div className="w-24 h-2 rounded-full bg-gray-100">
              <div className="h-2 rounded-full bg-gradient-to-r from-orange-500 to-pink-500" style={{ width: `${item.value}%` }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const SeoChannelMix: React.FC<{ channels: typeof mockSeoSnapshots.channels }> = ({ channels }) => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">Organic Channel Mix</p>
    <div className="space-y-3 text-sm">
      {channels.map((channel) => (
        <div key={channel.label}>
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>{channel.label}</span>
            <span>{channel.value}%</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-gray-100">
            <div className="h-full rounded-full" style={{ width: `${channel.value}%`, backgroundColor: channel.color }} />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const SeoKeywordsTable: React.FC<{ keywords: typeof mockSeoKeywordsDetailed }> = ({ keywords }) => (
  <div className="rounded-3xl border-2 border-[#0066ff]/20 bg-white p-5 shadow-md">
    <div className="flex items-center justify-between mb-4">
      <div>
        <p className="text-sm font-semibold text-gray-900">Top Organic Keywords (07)</p>
        <p className="text-xs text-gray-500">Most impactful search queries</p>
      </div>
      <button className="px-3 py-1 rounded-full border border-blue-100 text-xs font-medium text-blue-600">View All</button>
    </div>
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-[0.2em] text-gray-500">
            <th className="py-2 pr-4">Keywords</th>
            <th className="py-2 pr-4">Pos.</th>
            <th className="py-2 pr-4">Volume</th>
            <th className="py-2 pr-4">CPUT(THB)</th>
            <th className="py-2">Traffic %</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {keywords.map((row, index) => (
            <tr key={`${row.keyword}-${index}`} className="text-gray-800">
              <td className="py-3 pr-4 font-semibold text-blue-600">{row.keyword}</td>
              <td className="py-3 pr-4">{row.pos}</td>
              <td className="py-3 pr-4">
                <span className="inline-flex items-center px-2 py-1 rounded-md bg-yellow-100 text-yellow-700 text-xs font-semibold">
                  {row.volume}
                </span>
              </td>
              <td className="py-3 pr-4">{row.cpu.toLocaleString('en-US')}</td>
              <td className="py-3">{row.traffic}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const SeoCompetitorsCard: React.FC<{ competitors: typeof mockSeoCompetitors }> = ({ competitors }) => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <div className="flex items-center justify-between">
      <p className="text-sm font-semibold text-gray-900">Top organic Competitors</p>
      <button className="px-3 py-1 rounded-full border border-gray-200 text-xs">View All</button>
    </div>
    <div className="space-y-3 text-sm">
      {competitors.map((competitor) => (
        <div key={competitor.name} className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-gray-900">{competitor.name}</p>
            <p className="text-xs text-gray-500">Com. Level {competitor.competition}</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-500">Com.keyWords {competitor.keywords}</span>
            <div className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold">
              {competitor.refDomains}
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const SeoBacklinkSummaryCard: React.FC = () => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">Backlinks overview</p>
    <div className="grid grid-cols-2 gap-4 text-sm">
      <div>
        <p className="text-xs text-gray-500">Backlinks</p>
        <p className="text-2xl font-semibold text-gray-900">{mockSeoBacklinkHighlights.totalBacklinks}</p>
      </div>
      <div>
        <p className="text-xs text-gray-500">Referring Domains</p>
        <p className="text-2xl font-semibold text-gray-900">{mockSeoBacklinkHighlights.referringDomains}</p>
      </div>
      <div>
        <p className="text-xs text-gray-500">Keywords</p>
        <p className="text-2xl font-semibold text-gray-900">{mockSeoBacklinkHighlights.keywords}</p>
      </div>
      <div>
        <p className="text-xs text-gray-500">Traffic Cost</p>
        <p className="text-2xl font-semibold text-gray-900">{mockSeoBacklinkHighlights.trafficCost}</p>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-4 text-sm">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-gray-500 mb-2">Anchors</p>
        <div className="space-y-2">
          {mockSeoAnchors.map((anchor) => (
            <div key={anchor.anchor} className="flex items-center justify-between">
              <span className="text-gray-700 truncate pr-2">{anchor.anchor}</span>
              <span className="font-semibold text-gray-900">{anchor.percent}%</span>
            </div>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-gray-500 mb-2">Referring domains</p>
        <div className="space-y-2">
          {mockSeoReferringDomains.map((item) => (
            <div key={item.label} className="flex items-center justify-between">
              <span className="text-gray-600">{item.label}</span>
              <span className="font-semibold text-gray-900">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const SeoRightRailCard: React.FC = () => (
  <div className="rounded-3xl border border-blue-100 bg-blue-50/30 p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">Crawled metrics</p>
    <div className="space-y-2 text-sm">
      {mockSeoRightRailStats.map((stat) => (
        <div key={stat.label} className="flex items-center justify-between">
          <span>{stat.label}</span>
          <span className="font-semibold text-gray-900">{stat.value}</span>
        </div>
      ))}
    </div>
    <div>
      <p className="text-xs uppercase tracking-[0.2em] text-gray-500 mb-2">URL Rating Distribution</p>
      <div className="space-y-2">
        {mockSeoUrlRatings.map((rating) => (
          <div key={rating.label} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: rating.label === '81-100' ? '#22c55e' : rating.label === '61-80' ? '#10b981' : rating.label === '41-60' ? '#facc15' : rating.label === '21-40' ? '#fb923c' : '#f87171' }} />
              <span>{rating.label}</span>
            </div>
            <span className="text-gray-700">{rating.value} • {rating.percent}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const SeoRegionalPerformanceCard: React.FC = () => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">Regional SEO Performance</p>
    <div className="flex items-center gap-4">
      <div className="h-32 w-32 rounded-full" style={{ background: `conic-gradient(${mockSeoRegionalPerformance.map((r) => `${r.color} ${r.value}%`).join(', ')})` }}>
        <div className="h-full w-full flex items-center justify-center">
          <div className="h-16 w-16 rounded-full bg-white flex items-center justify-center text-2xl font-semibold text-gray-900">110</div>
        </div>
      </div>
      <div className="space-y-2 text-sm">
        {mockSeoRegionalPerformance.map((region) => (
          <div key={region.region} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: region.color }} />
            <span className="w-20 text-gray-600">{region.region}</span>
            <span className="font-semibold text-gray-900">{region.value}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const SeoAuthorityCard: React.FC = () => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">Authority metrics</p>
    <div className="grid grid-cols-2 gap-4">
      {mockSeoAuthorityScores.map((score) => (
        <div key={score.label} className="rounded-2xl border border-gray-100 p-3">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">{score.label}</p>
          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-gray-900">{score.value}</span>
            <div className="flex-1 h-2 rounded-full bg-gray-100">
              <div className="h-full rounded-full bg-gradient-to-r from-green-400 to-lime-500" style={{ width: `${score.value}%` }} />
            </div>
          </div>
          <p className="text-xs text-gray-500">{score.helper}</p>
        </div>
      ))}
    </div>
  </div>
);

const SeoOrganicSummaryCard: React.FC = () => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-3">
    <p className="text-sm font-semibold text-gray-900">Organic Search</p>
    <div className="grid grid-cols-3 gap-4 text-sm">
      <div>
        <p className="text-xs text-gray-500">Keywords</p>
        <p className="text-xl font-semibold text-gray-900">{mockSeoOrganicSearch.keywords}</p>
      </div>
      <div>
        <p className="text-xs text-gray-500">Traff. Cost</p>
        <p className="text-xl font-semibold text-gray-900">{mockSeoOrganicSearch.trafficCost}</p>
      </div>
      <div>
        <p className="text-xs text-gray-500">Traffic</p>
        <p className="text-xl font-semibold text-gray-900">{mockSeoOrganicSearch.traffic}</p>
      </div>
    </div>
  </div>
);

const SeoPositionDistributionCard: React.FC<{ distribution: typeof mockSeoPositionDistribution }> = ({ distribution }) => {
  const max = Math.max(...distribution.map((item) => item.value), 1);
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
      <p className="text-sm font-semibold text-gray-900">Organic Position Distribution</p>
      <div className="space-y-3">
        {distribution.map((item) => (
          <div key={item.range}>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{item.range}</span>
              <span>{item.value}%</span>
            </div>
            <div className="mt-1 h-3 rounded-full bg-gray-100">
              <div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-pink-500" style={{ width: `${(item.value / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const SeoCompetitiveMapCard: React.FC<{ snapshot: typeof mockSeoCompetitiveMap }> = ({ snapshot }) => (
  <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
    <p className="text-sm font-semibold text-gray-900">Competitive Positioning Map</p>
    <div className="relative h-48 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
      {snapshot.map((brand) => (
        <div
          key={brand.brand}
          className="absolute rounded-full flex items-center justify-center text-xs font-semibold text-white"
          style={{
            width: `${brand.share / 1.2}%`,
            height: `${brand.share / 1.2}%`,
            left: `${brand.authority / 1.4}%`,
            top: `${100 - brand.share}%`,
            backgroundColor: brand.color,
            transform: 'translate(-50%, -50%)',
          }}
        >
          {brand.brand}
        </div>
      ))}
    </div>
    <p className="text-xs text-gray-500">Bubble size = share of voice • Axis = authority & momentum</p>
  </div>
);

type CampaignSource = typeof mockCampaignSourceInsights[number];

const AgeRangeDonut: React.FC<{ ranges: CampaignSource['ageRange'] }> = ({ ranges }) => {
  const total = ranges.reduce((sum, range) => sum + range.value, 0) || 1;
  let cumulative = 0;
  const gradients = ranges.map((range) => {
    const from = (cumulative / total) * 100;
    cumulative += range.value;
    const to = (cumulative / total) * 100;
    return `${range.color} ${from}% ${to}%`;
  });

  return (
    <div className="flex items-center gap-4">
      <div className="h-32 w-32 rounded-full" style={{ background: `conic-gradient(${gradients.join(', ')})` }}>
        <div className="h-full w-full flex items-center justify-center">
          <div className="h-16 w-16 rounded-full bg-white" />
        </div>
      </div>
      <div className="space-y-2 text-sm">
        {ranges.map((range) => (
          <div key={range.name} className="flex items-center gap-2 text-gray-600">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: range.color }} />
            <span className="font-medium text-gray-900">{range.value}%</span>
            <span>{range.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const ConversionRateBars: React.FC<{ data: CampaignSource['conversionRate'] }> = ({ data }) => {
  const max = Math.max(...data.map((item) => item.value)) || 1;

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-4 h-48">
        {data.map((item) => (
          <div key={item.label} className="flex-1 flex flex-col items-center gap-1">
            <div
              className="w-10 rounded-t-2xl shadow-md"
              style={{ background: item.color, height: `${(item.value / max) * 100}%` }}
            />
            <p className="text-xs font-semibold text-gray-900">{item.value}%</p>
            <p className="text-[11px] text-gray-500 text-center uppercase tracking-wide">{item.label}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 text-xs text-gray-500">
        {data.map((item) => (
          <span key={item.label} className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
};

const GenderDistributionChart: React.FC<{ data: CampaignSource['genderDistribution'] }> = ({ data }) => {
  const max = Math.max(
    ...data.flatMap((item) => [item.male, item.female, item.unknown]),
    1
  );

  const genderStyles: Record<'male' | 'female' | 'unknown', string> = {
    male: 'bg-blue-500',
    female: 'bg-pink-500',
    unknown: 'bg-gray-400',
  };

  const labels: Record<'male' | 'female' | 'unknown', string> = {
    male: 'Male',
    female: 'Female',
    unknown: 'Unknown',
  };

  return (
    <div className="space-y-4">
      {data.map((segment) => (
        <div key={segment.segment}>
          <div className="flex items-center justify-between text-xs text-gray-500">
            <p className="font-semibold text-gray-900">{segment.segment}</p>
            <p>Audience</p>
          </div>
          <div className="flex items-end gap-3 h-32">
            {(['male', 'female', 'unknown'] as const).map((key) => (
              <div key={key} className="flex flex-col items-center gap-1">
                <div
                  className={`w-6 rounded-t-lg ${genderStyles[key]}`}
                  style={{ height: `${(segment[key] / max) * 100}%` }}
                />
                <span className="text-[11px] text-gray-500">{labels[key]}</span>
                <span className="text-xs font-semibold text-gray-900">{segment[key]}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className="flex gap-4 text-xs text-gray-500">
        {(['male', 'female', 'unknown'] as const).map((key) => (
          <span key={key} className="flex items-center gap-1">
            <span className={`h-2 w-2 rounded-full ${genderStyles[key]}`} />
            {labels[key]}
          </span>
        ))}
      </div>
    </div>
  );
};

const CampaignSourceTabs: React.FC<{ sources: CampaignSource[] }> = ({ sources }) => {
  const [activeSourceId, setActiveSourceId] = useState(sources[0]?.id || '');
  const activeSource = sources.find((source) => source.id === activeSourceId) || sources[0];

  if (!activeSource) {
    return <ZeroState message="No sample campaign is available for this platform yet" />;
  }

  const statusClasses = (status: string) => {
    const normalized = status.toLowerCase();
    if (normalized === 'active') return 'bg-emerald-100 text-emerald-700';
    if (normalized === 'learning') return 'bg-amber-100 text-amber-700';
    if (normalized === 'paused') return 'bg-gray-200 text-gray-700';
    return 'bg-gray-100 text-gray-600';
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {sources.map((source) => {
          const isActive = source.id === activeSource.id;
          return (
            <button
              key={source.id}
              onClick={() => setActiveSourceId(source.id)}
              aria-pressed={isActive}
              className={`flex items-center gap-3 rounded-2xl border px-4 py-3 transition shadow-sm ${
                isActive ? 'bg-gray-900 text-white border-gray-900 shadow-lg' : 'bg-white text-gray-800 border-gray-200 hover:border-gray-400'
              }`}
            >
              <div className="h-10 w-10 rounded-2xl bg-white flex items-center justify-center">
                <img src={source.logo} alt={source.label} className="h-6 w-6 object-contain" />
              </div>
              <div className="text-left">
                <p className="text-xs uppercase tracking-[0.3em]">Ads</p>
                <p className="text-sm font-semibold">{source.label}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-6">
        <div>
          <p className="text-sm font-semibold text-gray-900">Real-Time Analytics</p>
          <p className="text-xs text-gray-500">Updated on mock data • swap with live API anytime</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {activeSource.summary.map((stat) => (
            <div key={stat.id} className="rounded-2xl border border-gray-100 p-4">
              <p className="text-xs uppercase tracking-[0.3em] text-gray-500">{stat.label}</p>
              <p className="mt-2 text-2xl font-semibold text-gray-900">{stat.value}</p>
              <p className={`text-xs font-medium ${stat.positive ? 'text-emerald-600' : 'text-red-500'}`}>{stat.delta}</p>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <p className="font-semibold text-gray-900">{activeSource.label} Campaigns</p>
            <div className="flex items-center gap-2 text-xs">
              <span>DATE</span>
              <CheckSquare className="h-4 w-4" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-[0.2em] text-gray-500">
                  <th className="py-2 pr-4">Campaign</th>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Budget</th>
                  <th className="py-2 pr-4">Spent</th>
                  <th className="py-2 pr-4">Conversions</th>
                  <th className="py-2 pr-4">ROI</th>
                  <th className="py-2">Show</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {activeSource.campaigns.map((campaign) => (
                  <tr key={campaign.id} className="text-gray-800">
                    <td className="py-3 pr-4 font-semibold">{campaign.name}</td>
                    <td className="py-3 pr-4 text-gray-500">{campaign.date}</td>
                    <td className="py-3 pr-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusClasses(campaign.status)}`}>
                        {campaign.status}
                      </span>
                    </td>
                    <td className="py-3 pr-4">THB {campaign.budget.toLocaleString('en-US')}</td>
                    <td className="py-3 pr-4">THB {campaign.spent.toLocaleString('en-US')}</td>
                    <td className="py-3 pr-4">{campaign.conversions.toLocaleString('en-US')}</td>
                    <td className="py-3 pr-4">{campaign.roi}%</td>
                    <td className="py-3">
                      <button className="rounded-full border border-gray-200 p-2 hover:border-gray-400">
                        <CheckSquare className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
          <p className="text-sm font-semibold text-gray-900">Age Range</p>
          <AgeRangeDonut ranges={activeSource.ageRange} />
        </div>
        <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
          <p className="text-sm font-semibold text-gray-900">Conversion Rate</p>
          <ConversionRateBars data={activeSource.conversionRate} />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
          <p className="text-sm font-semibold text-gray-900">Gender Distribution</p>
          <GenderDistributionChart data={activeSource.genderDistribution} />
        </div>
        <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
          <p className="text-sm font-semibold text-gray-900">Detailed Ad Performance</p>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-[0.2em] text-gray-500">
                  <th className="py-2 pr-4">Campaign</th>
                  <th className="py-2 pr-4">Spend</th>
                  <th className="py-2 pr-4">Impressions</th>
                  <th className="py-2 pr-4">Clicks</th>
                  <th className="py-2 pr-4">CTR</th>
                  <th className="py-2 pr-4">CPC</th>
                  <th className="py-2">CPM</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {activeSource.adPerformance.map((row) => (
                  <tr key={row.campaign} className="text-gray-800">
                    <td className="py-3 pr-4 font-semibold">{row.campaign}</td>
                    <td className="py-3 pr-4">THB {row.spend.toLocaleString('en-US')}</td>
                    <td className="py-3 pr-4">{row.impressions.toLocaleString('en-US')}</td>
                    <td className="py-3 pr-4">{row.clicks.toLocaleString('en-US')}</td>
                    <td className="py-3 pr-4">{row.ctr}%</td>
                    <td className="py-3 pr-4">THB {row.cpc.toLocaleString('en-US')}</td>
                    <td className="py-3">THB {row.cpm.toLocaleString('en-US')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-gray-900">Detailed from {activeSource.label}</p>
          <p className="text-xs text-gray-500">Creative previews</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {activeSource.creatives.map((creative) => (
            <div key={creative.id} className="rounded-2xl border border-gray-100 p-4 space-y-3">
              <div className="h-28 rounded-2xl bg-gray-100" />
              <div>
                <p className="text-sm font-semibold text-gray-900">{creative.name}</p>
                <p className="text-xs text-gray-500">Type: {creative.type}</p>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Reach {creative.reach.toLocaleString('en-US')}</span>
                <span>Reactions {creative.reactions.toLocaleString('en-US')}</span>
              </div>
              <span className="inline-flex items-center justify-center rounded-full bg-gray-900 text-white text-xs px-3 py-1 uppercase tracking-wide">
                {creative.cta}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const LtvComparisonChart: React.FC<{ data: { label: string; ltv: number; cac: number }[] }> = ({ data }) => {
  const max = Math.max(...data.flatMap((d) => [d.ltv, d.cac])) || 1;
  const animated = useAnimatedReveal();

  return (
    <div className="relative h-60">
      <div className="absolute inset-0 flex flex-col justify-between">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="w-full border-t border-dashed border-gray-100" />
        ))}
      </div>
      <div className="relative z-10 flex items-end gap-4 h-full">
        {data.map((item) => (
          <div key={item.label} className="flex-1">
            <div className="flex items-end justify-center gap-2 h-48">
              <div className="flex flex-col items-center gap-1">
                <div
                  className="w-10 rounded-t-2xl bg-gradient-to-t from-orange-600 to-amber-300 shadow-lg transition-all duration-700 ease-out"
                  style={{ height: animated ? `${(item.ltv / max) * 100}%` : '0%' }}
                />
                <span className="text-xs font-semibold text-gray-900">THB {item.ltv.toLocaleString('en-US')}</span>
                <span className="text-[11px] uppercase tracking-wide text-orange-500">LTV</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <div
                  className="w-10 rounded-t-2xl bg-gradient-to-t from-indigo-600 to-purple-400 shadow-lg transition-all duration-700 ease-out"
                  style={{ height: animated ? `${(item.cac / max) * 100}%` : '0%' }}
                />
                <span className="text-xs font-semibold text-gray-900">THB {item.cac.toLocaleString('en-US')}</span>
                <span className="text-[11px] uppercase tracking-wide text-indigo-500">CAC</span>
              </div>
            </div>
            <p className="mt-3 text-xs text-center text-gray-500 uppercase">{item.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const ConversionPlatformBars: React.FC<{ data: { platform: string; value: number }[] }> = ({ data }) => {
  const max = Math.max(...data.map((item) => item.value)) || 1;
  const animated = useAnimatedReveal();

  return (
    <div className="space-y-4">
      <div className="relative h-60">
        <div className="absolute inset-0 flex flex-col justify-between">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="w-full border-t border-dashed border-gray-100" />
          ))}
        </div>
        <div className="relative z-10 flex items-end gap-6 h-full">
          {data.map((item) => (
            <div key={item.platform} className="flex-1 flex flex-col items-center gap-2">
              <div className="flex flex-col justify-end items-center h-48 w-full">
                <div
                  className="w-full max-w-[52px] rounded-t-2xl bg-gradient-to-t from-orange-600 via-orange-400 to-amber-200 shadow-lg transition-all duration-700 ease-out"
                  style={{ height: animated ? `${(item.value / max) * 100}%` : '0%' }}
                />
              </div>
              <p className="text-base font-semibold text-gray-900">{item.value.toLocaleString('en-US')}</p>
              <p className="text-[11px] text-gray-500 uppercase tracking-[0.2em]">{item.platform}</p>
            </div>
          ))}
        </div>
      </div>
      <p className="text-[11px] text-gray-400 text-center">Sample conversions per platform • Replace with live API data when available</p>
    </div>
  );
};

const FunnelVisualizer: React.FC<{ steps: { label: string; value: number; color: string }[] }> = ({ steps }) => {
  const animated = useAnimatedReveal();
  return (
    <div className="space-y-4">
      {steps.map((step, index) => {
        const percent = ((steps.length - index) / steps.length) * 100;
        const topRadius = 18 - index * 4;
        return (
          <div key={step.label} className="flex items-center gap-4">
            <div
              className="h-10 transition-all duration-700 ease-out"
              style={{
                width: animated ? `${percent}%` : '0%',
                maxWidth: '100%',
                background: `linear-gradient(90deg, ${step.color}, ${step.color})`,
                borderTopLeftRadius: `${topRadius}px`,
                borderTopRightRadius: `${topRadius}px`,
                borderBottomLeftRadius: `${Math.max(topRadius - 4, 4)}px`,
                borderBottomRightRadius: `${Math.max(topRadius - 4, 4)}px`,
              }}
            />
            <div className="text-sm text-gray-600">
              <p className="font-semibold text-gray-900">{step.label}</p>
              <p>{step.value.toLocaleString('en-US')}</p>
            </div>
          </div>
        );
      })}
      <div className="flex gap-4 text-xs text-gray-500">
        {steps.map((step) => (
          <span key={step.label} className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: step.color }} />
            {step.label}
          </span>
        ))}
      </div>
    </div>
  );
};

interface DashboardProps {
  onLogout?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onLogout }) => {
  const navigate = useNavigate();
  const {
    metrics: rawMetrics,
    loading: metricsLoading,
    error: metricsError,
    refetch: refetchMetrics,
  } = useMetrics();
  const {
    campaigns,
    loading: campaignsLoading,
    error: campaignsError,
    refetch: refetchCampaigns,
  } = useCampaigns();
  const [activeSection, setActiveSection] = useState<SectionKey>('overview');
  const initialRealtime = mockOverviewRealtime['7D']?.[0]?.id || 'active-now';
  const [selectedRealtimeId, setSelectedRealtimeId] = useState<string>(initialRealtime);
  const [selectedRange, setSelectedRange] = useState<'Today' | '7D' | '30D'>('7D');
  const [compareMode, setCompareMode] = useState<'previous' | 'target'>('previous');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [productCategory, setProductCategory] = useState<string>('All');
  const filterOptions = [
    { key: '1d', label: 'Last 1 Day' },
    { key: '7d', label: 'Last 7 Days' },
    { key: '30d', label: 'Last 30 Days' },
    { key: '90d', label: 'Last 90 Days' },
    { key: '365d', label: 'Last 365 Days' },
  ] as const;
  const [campaignDateRange, setCampaignDateRange] = useState<typeof filterOptions[number]['key']>('30d');
  const [campaignFilterOpen, setCampaignFilterOpen] = useState(false);
  const [globalDateRange, setGlobalDateRange] = useState<typeof filterOptions[number]['key']>('30d');
  const [globalFilterOpen, setGlobalFilterOpen] = useState(false);

  const isLoading = metricsLoading || campaignsLoading;
  const error = metricsError || campaignsError;

  const chartSeries: ChartDatum[] = useMemo(
    () =>
      rawMetrics.map((point) => ({
        date: point.date,
        impressions: point.impressions ?? 0,
        clicks: point.clicks ?? 0,
        conversions: point.conversions ?? 0,
        spend: Number(point.spend || 0),
        revenue: Number(point.revenue || 0),
      })),
    [rawMetrics]
  );

  const aggregated = useMemo(() => {
    const totals = chartSeries.reduce(
      (acc, point) => ({
        impressions: acc.impressions + Number(point.impressions || 0),
        clicks: acc.clicks + Number(point.clicks || 0),
        conversions: acc.conversions + Number(point.conversions || 0),
        spend: acc.spend + Number(point.spend || 0),
        revenue: acc.revenue + Number(point.revenue || 0),
      }),
      { impressions: 0, clicks: 0, conversions: 0, spend: 0, revenue: 0 }
    );

    const platformTotals: Record<string, number> = {};
    campaigns.forEach((campaign) => {
      const revenue = (campaign.metrics || []).reduce((sum, metric) => sum + Number(metric.revenue || 0), 0);
      platformTotals[campaign.platform] = (platformTotals[campaign.platform] || 0) + revenue;
    });

    const platformBreakdown = Object.entries(platformTotals).map(([platform, value]) => ({
      name: platform.toUpperCase(),
      value,
    }));

    return { totals, platformBreakdown };
  }, [chartSeries, campaigns]);

  const campaignTotals = useMemo(
    () =>
      campaigns.reduce(
        (acc, campaign) => {
          (campaign.metrics || []).forEach((metric) => {
            acc.spend += Number(metric.spend || 0);
            acc.revenue += Number(metric.revenue || 0);
            acc.orders += Number(metric.orders || 0);
          });
          return acc;
        },
        { spend: 0, revenue: 0, orders: 0 }
      ),
    [campaigns]
  );

  const currentRealtimeStats = useMemo(() => {
    return mockOverviewRealtime[selectedRange] || mockOverviewRealtime['7D'];
  }, [selectedRange]);

  useEffect(() => {
    if (!currentRealtimeStats?.length) return;
    if (!currentRealtimeStats.find((stat) => stat.id === selectedRealtimeId)) {
      setSelectedRealtimeId(currentRealtimeStats[0].id);
    }
  }, [currentRealtimeStats, selectedRealtimeId]);

  const activeRealtimeStat = useMemo(
    () => currentRealtimeStats.find((stat) => stat.id === selectedRealtimeId) || currentRealtimeStats[0],
    [currentRealtimeStats, selectedRealtimeId]
  );

  const productCategories = useMemo(() => {
    const categories = Array.from(new Set(mockProductPerformance.map((product) => product.category)));
    return ['All', ...categories];
  }, []);

  const filteredProductPerformance = useMemo(() => {
    if (productCategory === 'All') return mockProductPerformance;
    return mockProductPerformance.filter((product) => product.category === productCategory);
  }, [productCategory]);

  useEffect(() => {
    const existing = document.querySelector('link[data-fontawesome="true"]') as HTMLLinkElement | null;
    if (existing) {
      return;
    }

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css';
    link.crossOrigin = 'anonymous';
    link.referrerPolicy = 'no-referrer';
    link.dataset.fontawesome = 'true';
    document.head.appendChild(link);

    return () => {
      if (link.parentNode) {
        link.parentNode.removeChild(link);
      }
    };
  }, []);

  const menuItems = useMemo(
    () =>
      [
        { label: 'Overview Dashboard', icon: <LayoutDashboard />, key: 'overview' as SectionKey },
        { label: 'Campaign Performance', icon: <BarChart3 />, key: 'campaign' as SectionKey },
        { label: 'SEO & Web Analytics', icon: <Search />, key: 'seo' as SectionKey },
        { label: 'E-commerce Insights', icon: <ShoppingBag />, key: 'commerce' as SectionKey },
        { label: 'CRM & Leads Insights', icon: <Users />, key: 'crm' as SectionKey },
        { label: 'Trend Analysis', icon: <TrendingUp />, key: 'trend' as SectionKey },
        { label: 'Settings', icon: <Settings />, key: 'settings' as SectionKey },
        { label: 'Reports & Automation', icon: <FileText />, key: 'reports' as SectionKey },
      ].map((item) => ({
        ...item,
        active: item.key === activeSection,
        onClick: () => setActiveSection(item.key),
      })),
    [activeSection]
  );

  const handleRefresh = () => {
    refetchMetrics();
    refetchCampaigns();
  };

  const renderOverview = () => (
    <div className="space-y-8">
      <section className="bg-white rounded-3xl shadow p-6 space-y-6">
        <div className="flex flex-col gap-4">
          <SectionTitle title="Overview Dashboard" subtitle="Real-time marketing performance insights" />
          <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
            <span className="uppercase tracking-[0.3em] text-gray-400">Range</span>
            {(['Today', '7D', '30D'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setSelectedRange(range)}
                className={`rounded-full border px-3 py-1 font-semibold ${selectedRange === range ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-200 text-gray-700'}`}
              >
                {range}
              </button>
            ))}
            <span className="ml-4 uppercase tracking-[0.3em] text-gray-400">Compare</span>
            {(['previous', 'target'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setCompareMode(mode)}
                className={`rounded-full border px-3 py-1 font-semibold capitalize ${compareMode === mode ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-200 text-gray-700'}`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white shadow p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-900">Real-Time Analytics</p>
              <p className="text-xs text-gray-500">Monitors live marketing signals</p>
            </div>
            <p className="text-xs text-gray-500">+6.5% vs last period</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {currentRealtimeStats.map((stat) => (
              <RealTimeCard
                key={stat.id}
                label={stat.label}
                value={stat.value}
                delta={compareMode === 'previous' ? stat.delta : stat.deltaTarget || stat.delta}
                positive={stat.positive}
                active={stat.id === selectedRealtimeId}
                onSelect={() => setSelectedRealtimeId(stat.id)}
              />
            ))}
          </div>
          <div className="rounded-2xl bg-gray-50 border border-dashed border-gray-200 p-5 text-sm text-gray-600 flex flex-wrap gap-6">
            <div className="space-y-1 min-w-[150px]">
              <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Focused metric</p>
              <p className="text-base font-semibold text-gray-900">{activeRealtimeStat?.label}</p>
            </div>
            <div className="space-y-1 min-w-[120px]">
              <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Range</p>
              <p className="text-base font-semibold text-gray-900">{selectedRange}</p>
            </div>
            <div className="space-y-1 min-w-[170px]">
              <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Comparison</p>
              <p className="text-base font-semibold text-gray-900">{compareMode === 'previous' ? 'Previous period' : 'Quarter target'}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-gray-100 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-base font-semibold text-gray-900 flex items-center gap-2">
                  <i className="fa-solid fa-chart-simple text-orange-500" /> Financial Overview
                </p>
                <p className="text-xs text-gray-500">ROI {mockFinancialOverview.roi} ({mockFinancialOverview.roiChange})</p>
              </div>
              <button className="text-xs font-semibold text-gray-700 underline">Download CSV</button>
            </div>
            <DonutChart segments={mockFinancialOverview.breakdown} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-600">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.15em] text-gray-500">Total Revenue</p>
                <p className="text-lg font-semibold text-gray-900">THB {mockFinancialOverview.revenue.toLocaleString('en-US')}</p>
                <p className="text-xs text-emerald-500">{mockFinancialOverview.revenueChange}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.15em] text-gray-500">Total Profit</p>
                <p className="text-lg font-semibold text-gray-900">THB {mockFinancialOverview.profit.toLocaleString('en-US')}</p>
                <p className="text-xs text-emerald-500">{mockFinancialOverview.profitChange}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.15em] text-gray-500">Total Cost</p>
                <p className="text-lg font-semibold text-gray-900">THB {mockFinancialOverview.cost.toLocaleString('en-US')}</p>
                <p className="text-xs text-red-500">{mockFinancialOverview.costChange}</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-gray-100 p-4 space-y-4">
            <p className="text-base font-semibold text-gray-900">User Conversion Funnel</p>
            <FunnelVisualizer steps={mockConversionFunnel} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-gray-100 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-base font-semibold text-gray-900">LTV : CAC Ratio</p>
              <p className="text-xs text-gray-500">Goal ≥ 3.0</p>
            </div>
            <div className="overflow-x-auto pb-2">
              <LtvComparisonChart data={mockLtvTrend} />
            </div>
            <div className="flex flex-wrap items-start gap-8 text-sm text-gray-700">
              <div className="space-y-1">
                <p className="uppercase text-[11px] text-gray-500 tracking-[0.2em]">Current Ratio</p>
                <p className="text-3xl font-bold text-gray-900">3.4x</p>
              </div>
              <div className="space-y-1">
                <p className="uppercase text-[11px] text-gray-500 tracking-[0.2em]">Trend</p>
                <p className="text-emerald-500 text-base font-semibold">+0.2 vs last month</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-gray-100 p-4 space-y-4">
            <p className="text-base font-semibold text-gray-900">Conversions Platform</p>
            <ConversionPlatformBars data={mockConversionPlatforms} />
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-base font-semibold text-gray-900 flex items-center gap-2">
                <i className="fa-solid fa-box-open text-indigo-500" /> Product Performance
              </p>
              <p className="text-xs text-gray-500">Sample data table • Refreshed hourly</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <label className="text-gray-500">Category</label>
              <select
                value={productCategory}
                onChange={(event) => setProductCategory(event.target.value)}
                className="rounded-full border border-gray-200 bg-white px-3 py-1 font-semibold text-gray-700 text-sm focus:outline-none"
              >
                {productCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-[0.15em] text-gray-500">
                  <th className="py-2 pr-4 whitespace-nowrap font-semibold">Product Name</th>
                  <th className="py-2 pr-4 whitespace-nowrap font-semibold">Category</th>
                  <th className="py-2 pr-4 whitespace-nowrap font-semibold">Sales</th>
                  <th className="py-2 pr-4 whitespace-nowrap font-semibold">Revenue</th>
                  <th className="py-2 pr-4 whitespace-nowrap font-semibold">Stock</th>
                  <th className="py-2 whitespace-nowrap font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredProductPerformance.map((product) => (
                  <tr key={product.name} className="text-gray-800">
                    <td className="py-3 pr-4 font-semibold text-gray-900">{product.name}</td>
                    <td className="py-3 pr-4 text-gray-600">{product.category}</td>
                    <td className="py-3 pr-4 whitespace-nowrap">{product.sales.toLocaleString('en-US')}</td>
                    <td className="py-3 pr-4 whitespace-nowrap">THB {product.revenue.toLocaleString('en-US')}</td>
                    <td className="py-3 pr-4 whitespace-nowrap">{product.stock}</td>
                    <td className="py-3">
                      <span className="px-3 py-1 rounded-full text-[11px] uppercase tracking-wide bg-gray-900 text-white">
                        {product.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );

  const renderCommerce = () => (
    <div className="space-y-8">
      <section className="bg-gradient-to-br from-[#fff5ec] to-white rounded-3xl p-6 shadow-lg space-y-6">
        <SectionTitle title="E-commerce Insights" subtitle="Track and optimize your marketing campaigns" />

        <div className="rounded-3xl border border-gray-100 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-900">Real-Time Analytics</p>
              <p className="text-xs text-gray-500">Live KPI snapshot across your store</p>
            </div>
            <p className="text-xs text-gray-500">+6.5% vs last period</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {mockCommerceRealtime.map((stat) => (
              <RealTimeCard key={stat.id} label={stat.label} value={stat.value} delta={stat.helper} positive={stat.positive} />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <ProfitabilityChart data={mockCommerceProfitability} />
          <CommerceFunnelChart steps={mockCommerceConversionFunnel} />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <RevenueOrdersTrendChart data={mockCommerceRevenueTrend} />
          <div className="rounded-3xl border border-gray-100 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-900">Product Performance</p>
              <p className="text-xs text-gray-500">Mock table • Updated hourly</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-[0.2em] text-gray-500">
                    <th className="py-2 pr-4">Product Name</th>
                    <th className="py-2 pr-4">Category</th>
                    <th className="py-2 pr-4">Sales</th>
                    <th className="py-2 pr-4">Revenue</th>
                    <th className="py-2 pr-4">Stock</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {mockProductPerformance.map((product) => (
                    <tr key={product.name} className="text-gray-800">
                      <td className="py-3 pr-4 font-semibold">{product.name}</td>
                      <td className="py-3 pr-4 text-gray-500">{product.category}</td>
                      <td className="py-3 pr-4">{product.sales.toLocaleString('en-US')}</td>
                      <td className="py-3 pr-4">THB {product.revenue.toLocaleString('en-US')}</td>
                      <td className="py-3 pr-4">{product.stock}</td>
                      <td className="py-3">
                        <span className="px-3 py-1 rounded-full text-[11px] uppercase tracking-wide bg-gray-900 text-white">
                          {product.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );

  const renderCampaign = () => (
    <div className="space-y-8">
      <section className="bg-gradient-to-br from-[#fff5ec] to-white rounded-3xl p-6 shadow-lg space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Campaign Performance</p>
            <h2 className="text-2xl font-semibold text-gray-900">Track and optimize your marketing campaigns</h2>
            <p className="text-sm text-gray-500">Choose a source that interests you</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700" onClick={handleRefresh}>
              <RefreshCw className="h-4 w-4" /> Refresh mock
            </button>
            <div className="relative">
              <button
                className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700"
                onClick={() => setCampaignFilterOpen((prev) => !prev)}
              >
                <Filter className="h-4 w-4" /> {filterOptions.find((option) => option.key === campaignDateRange)?.label || 'Filter'}
              </button>
              {campaignFilterOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-2xl border border-gray-100 bg-white p-2 shadow-lg z-10">
                  {filterOptions.map((option) => (
                    <button
                      key={option.key}
                      onClick={() => {
                        setCampaignDateRange(option.key);
                        setCampaignFilterOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium ${
                        campaignDateRange === option.key ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                  <button className="w-full mt-2 rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">
                    Custom
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <CampaignSourceTabs sources={mockCampaignSourceInsights} />
      </section>
    </div>
  );

  const renderSEO = () => (
    <div className="space-y-8">
      <section className="bg-white rounded-3xl shadow-lg p-6 space-y-6">
        <SectionTitle title="SEO & Web Analytics" subtitle="Real-time SERP visibility & organic insights" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {mockSeoRealtimeStats.map((stat) => (
            <div key={stat.id} className="rounded-2xl border border-gray-100 p-4">
              <p className="text-xs uppercase tracking-[0.3em] text-gray-500">{stat.label}</p>
              <p className="mt-2 text-2xl font-semibold text-gray-900">{stat.value}</p>
              <p className={`text-xs font-medium ${stat.positive ? 'text-emerald-600' : 'text-red-500'}`}>{stat.delta}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="space-y-4 xl:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SeoAuthorityCard />
              <SeoOrganicSummaryCard />
            </div>
            <SearchVisibilityCard snapshot={mockSeoSnapshots} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <SeoConversionCard summary={mockSeoConversionSummary} />
              <SeoIssuesCard issues={mockSeoIssues} />
            </div>
            <SeoKeywordsTable keywords={mockSeoKeywordsDetailed} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <SeoCompetitorsCard competitors={mockSeoCompetitors} />
              <SeoPositionDistributionCard distribution={mockSeoPositionDistribution} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <SeoBacklinkSummaryCard />
              <SeoCompetitiveMapCard snapshot={mockSeoCompetitiveMap} />
            </div>
          </div>
          <div className="xl:col-span-1 space-y-4">
            <SeoRegionalPerformanceCard />
            <TechnicalScoreList scores={mockSeoTechnicalScores} />
            <SeoChannelMix channels={mockSeoSnapshots.channels} />
            <SeoRightRailCard />
          </div>
        </div>
      </section>
    </div>
  );

  const renderTrend = () => (
    <div className="space-y-8">
      <section className="bg-gradient-to-br from-[#fff5ec] to-white rounded-3xl p-6 shadow-lg space-y-6">
        <SectionTitle title="Trend Analysis & History" subtitle="Track your metrics over time and compare performance across periods" />

        <div className="rounded-3xl border border-gray-100 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-900">Real-Time Analytics</p>
              <p className="text-xs text-gray-500">Comparative metrics this period vs last</p>
            </div>
            <button className="px-3 py-1 rounded-full border border-gray-200 text-xs">Filter</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {mockTrendRealtime.map((stat) => (
              <RealTimeCard key={stat.id} label={stat.label} value={stat.value} delta={stat.delta} positive={stat.positive} />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <ChannelComparisonChart data={mockTrendRevenueByChannel} />
          <SalesFunnelChart stages={mockTrendSalesFunnel} />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="xl:col-span-2">
            <RevenueTrendChart data={mockTrendRevenueTrend} />
          </div>
          <YtdRevenueCard data={mockTrendRevenueTrend} />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <LeadSourceTable sources={mockTrendLeadSources} />
          <SalesRepTable reps={mockTrendSalesReps} />
        </div>
      </section>
    </div>
  );

  const renderCRM = () => (
    <div className="space-y-8">
      <section className="bg-gradient-to-br from-[#fff5ec] to-white rounded-3xl p-6 shadow-lg space-y-6">
        <SectionTitle title="CRM & Leads" subtitle="Track leads, analyze customers, and manage integrations" />

        <div className="rounded-3xl border border-gray-100 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-900">Real-Time Analytics</p>
              <p className="text-xs text-gray-500">Performance overview for your pipeline</p>
            </div>
            <p className="text-xs text-gray-500">+6.5% from last period</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {mockCrmRealtime.map((stat) => (
              <RealTimeCard key={stat.id} label={stat.label} value={stat.value} delta={stat.delta} positive={stat.positive} />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <CrmStageChart stages={mockCrmStages} />
          <CrmAgeDonut ranges={mockCrmAgeRange} />
        </div>

        <LeadTrackingTable leads={mockCrmLeads} />
      </section>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-8">
      <section className="bg-gradient-to-br from-[#fff5ec] to-white rounded-3xl p-6 shadow-lg space-y-6">
        <SectionTitle title="Settings" subtitle="Track and optimize your marketing campaigns" />

        <KpiSettingsTable />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ThemeBrandingCard />
          <DataRefreshCard />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ApiIntegrationCard />
          <UserRolesCard />
        </div>

        <AlertSettingsCard />
      </section>
    </div>
  );

  const renderReports = () => (
    <div className="space-y-8">
      <section className="bg-gradient-to-br from-[#fff5ec] to-white rounded-3xl p-6 shadow-lg space-y-6">
        <SectionTitle title="Reports & Automation" subtitle="Track and optimize your marketing campaigns" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {mockReportBuilders.builders.map((builder) => (
            <ReportBuilderCard key={builder.id} builder={builder} actionLabel="Download" />
          ))}
          <ScheduleReportCard schedule={mockReportBuilders.schedule} />
        </div>

        <ReportStatusTable />
      </section>
    </div>
  );

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return renderOverview();
      case 'commerce':
        return renderCommerce();
      case 'campaign':
        return renderCampaign();
      case 'crm':
        return renderCRM();
      case 'trend':
        return renderTrend();
      case 'seo':
        return renderSEO();
      case 'settings':
        return renderSettings();
      case 'reports':
        return renderReports();
      default:
        return null;
    }
  };

  if (isLoading) {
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
          <p className="font-semibold mb-1">Unable to load dashboard data</p>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardShell
      title={
        activeSection === 'overview'
          ? 'Overview Dashboard'
          : activeSection === 'campaign'
          ? 'Campaign Performance'
          : activeSection === 'seo'
          ? 'SEO & Web Analytics'
          : activeSection === 'commerce'
          ? 'E-commerce Insights'
          : activeSection === 'crm'
          ? 'CRM & Leads'
          : activeSection === 'trend'
          ? 'Trend Analysis'
          : activeSection === 'settings'
          ? 'Settings'
          : 'Reports & Automation'
      }
      subtitle="Demonstration data prepared for UX/UI validation (mock dataset)"
      roleLabel="Admin Overview"
      menuItems={menuItems}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <button
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700"
              onClick={handleRefresh}
            >
              <RefreshCw className="h-4 w-4" /> Refresh mock
            </button>
            <button className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700">
              <Share2 className="h-4 w-4" /> Share
            </button>
            <button
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium ${
                notificationsEnabled ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-gray-200 bg-white text-gray-700'
              }`}
              onClick={() => setNotificationsEnabled((prev) => !prev)}
            >
              <Bell className="h-4 w-4" /> {notificationsEnabled ? 'Notifications on' : 'Notifications off'}
            </button>
          </div>
          <div className="relative">
            <button
              className="inline-flex items-center px-4 py-2 rounded-full bg-white shadow-md text-sm font-medium text-gray-800 hover:shadow-lg transition"
              onClick={() => setGlobalFilterOpen((prev) => !prev)}
            >
              <Filter className="h-4 w-4 mr-2" /> {filterOptions.find((option) => option.key === globalDateRange)?.label || 'Filter'}
            </button>
            {globalFilterOpen && (
              <div className="absolute right-0 mt-2 w-44 rounded-2xl border border-gray-100 bg-white p-2 shadow-lg z-20">
                {filterOptions.map((option) => (
                  <button
                    key={option.key}
                    onClick={() => {
                      setGlobalDateRange(option.key);
                      setGlobalFilterOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium ${
                      globalDateRange === option.key ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
                <button className="w-full mt-2 rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">
                  Custom
                </button>
              </div>
            )}
          </div>
          <NotificationCenter />
        </div>
      }
      onLogout={onLogout}
      onProfileClick={() => navigate('/profile')}
    >
      {renderSection()}
    </DashboardShell>
  );
};
