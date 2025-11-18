import React, { useMemo, useState } from 'react';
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
} from 'lucide-react';
import { MetricsLineChart, MetricsBarChart, PlatformPieChart, ChartDatum } from './Charts';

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

const HERO_IMAGE_URL = '/assets/hero-dashboard.jpg';

const StatCard: React.FC<StatConfig> = ({ label, value, helper }) => (
  <div className="bg-white rounded-2xl px-4 py-5 border border-gray-100 shadow-sm">
    <p className="text-xs font-semibold text-gray-500 uppercase tracking-[0.24em]">{label}</p>
    <p className="mt-2 text-3xl font-semibold text-gray-900">{value}</p>
    {helper && <p className="text-xs text-gray-500">{helper}</p>}
  </div>
);

const SectionTitle: React.FC<{ title: string; subtitle?: string; actions?: React.ReactNode }> = ({
  title,
  subtitle,
  actions,
}) => (
  <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
    <div>
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
    </div>
    {actions}
  </div>
);

const ZeroState: React.FC<{ message?: string }> = ({ message }) => (
  <div className="bg-gradient-to-br from-white to-orange-50 border border-dashed border-orange-200 rounded-3xl p-6 text-center">
    <p className="text-lg font-semibold text-gray-900">ยังไม่มีข้อมูล</p>
    <p className="text-sm text-gray-500 mt-2">{message || 'เชื่อมต่อ API และเริ่มซิงค์ข้อมูลเพื่อแสดงผลจริง'}</p>
  </div>
);

export const Dashboard: React.FC = () => {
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

  const menuItems = useMemo(
    () =>
      [
        { label: 'Overview Dashboard', icon: <LayoutDashboard />, key: 'overview' as SectionKey },
        { label: 'Campaign Performance', icon: <BarChart3 />, key: 'campaign' as SectionKey },
        { label: 'SEO & Web Analytics', icon: <Search />, key: 'seo' as SectionKey },
        { label: 'E-commerce Insights', icon: <ShoppingBag />, key: 'commerce' as SectionKey },
        { label: 'CRM & Leads', icon: <Users />, key: 'crm' as SectionKey },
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

  const campaignTable = (emptyMessage: string) =>
    campaigns.length ? (
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500">
              {['Campaign', 'Platform', 'Status', 'Spend', 'Revenue', 'Orders'].map((col) => (
                <th key={col} className="py-2 px-3 font-semibold uppercase tracking-wide text-xs">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {campaigns.map((campaign) => {
              const summary = (campaign.metrics || []).reduce(
                (acc, metric) => ({
                  spend: acc.spend + Number(metric.spend || 0),
                  revenue: acc.revenue + Number(metric.revenue || 0),
                  orders: acc.orders + Number(metric.orders || 0),
                }),
                { spend: 0, revenue: 0, orders: 0 }
              );
              return (
                <tr key={campaign.id} className="text-gray-800">
                  <td className="py-3 px-3 font-semibold">{campaign.name}</td>
                  <td className="py-3 px-3 text-gray-500">{campaign.platform}</td>
                  <td className="py-3 px-3">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                      {campaign.status}
                    </span>
                  </td>
                  <td className="py-3 px-3">฿{summary.spend.toLocaleString('th-TH')}</td>
                  <td className="py-3 px-3">฿{summary.revenue.toLocaleString('th-TH')}</td>
                  <td className="py-3 px-3">{summary.orders.toLocaleString('th-TH')}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    ) : (
      <ZeroState message={emptyMessage} />
    );

  const handleRefresh = () => {
    refetchMetrics();
    refetchCampaigns();
  };

  const renderOverview = () => (
    <div className="space-y-8">
      <section className="bg-white rounded-3xl shadow p-6 overflow-hidden">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <img src={HERO_IMAGE_URL} alt="Dashboard hero" className="w-full rounded-2xl object-cover" loading="lazy" />
          </div>
          <div className="flex-1 space-y-4">
            <SectionTitle
              title="ภาพรวมปัจจุบัน"
              subtitle={chartSeries.length ? 'ข้อมูลจากฐานจริง (30 วันล่าสุด)' : 'รอการซิงค์ข้อมูลจาก API'}
              actions={
                <button className="inline-flex items-center gap-2 text-sm text-gray-700" onClick={handleRefresh}>
                  <RefreshCw className="h-4 w-4" /> Refresh
                </button>
              }
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StatCard label="Impressions" value={aggregated.totals.impressions.toLocaleString('th-TH')} />
              <StatCard label="Clicks" value={aggregated.totals.clicks.toLocaleString('th-TH')} />
              <StatCard label="Conversions" value={aggregated.totals.conversions.toLocaleString('th-TH')} />
              <StatCard label="Revenue" value={`฿${aggregated.totals.revenue.toLocaleString('th-TH')}`} />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-3xl shadow p-6">
        <SectionTitle title="Revenue by Platform" subtitle="รวมรายได้ทุกช่องทาง" />
        {aggregated.platformBreakdown.length ? (
          <PlatformPieChart data={aggregated.platformBreakdown} title="Revenue Share" />
        ) : (
          <ZeroState message="ยังไม่มีรายได้จากแคมเปญ" />
        )}
      </section>

      <section className="bg-white rounded-3xl shadow p-6">
        <SectionTitle title="Daily Metrics" subtitle="เปรียบเทียบคลิก & รายได้" />
        {chartSeries.length ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <MetricsLineChart metrics={chartSeries} metric="revenue" title="Revenue" color="#f97316" />
            <MetricsBarChart metrics={chartSeries} metric="clicks" title="Clicks" color="#8b5cf6" />
          </div>
        ) : (
          <ZeroState message="ยังไม่มี metric" />
        )}
      </section>
    </div>
  );

  const renderCommerce = () => (
    <div className="space-y-8">
      <section className="bg-white rounded-3xl shadow-lg p-6 space-y-4">
        <SectionTitle title="E-commerce Insights" subtitle="สรุปยอดขายจาก Metrics API" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="Revenue" value={`฿${aggregated.totals.revenue.toLocaleString('th-TH')}`} />
          <StatCard label="Spend" value={`฿${aggregated.totals.spend.toLocaleString('th-TH')}`} />
          <StatCard label="Clicks" value={aggregated.totals.clicks.toLocaleString('th-TH')} />
          <StatCard label="Conversions" value={aggregated.totals.conversions.toLocaleString('th-TH')} />
        </div>
      </section>

      <section className="bg-white rounded-3xl shadow-lg p-6 space-y-4">
        <SectionTitle title="Campaign Performance" />
        {campaignTable('ยังไม่มี campaign ในระบบ')}
      </section>
    </div>
  );

  const renderCampaign = () => (
    <div className="space-y-8">
      <section className="bg-gradient-to-br from-[#fff5ec] to-white rounded-3xl p-6 shadow-lg space-y-6">
        <SectionTitle
          title="Campaign Performance"
          subtitle="ข้อมูลสรุปจาก Campaign API"
          actions={
            <button className="inline-flex items-center px-4 py-2 rounded-full bg-white shadow text-sm font-medium text-gray-800" onClick={handleRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" /> Refresh data
            </button>
          }
        />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="Active Campaigns" value={campaigns.length.toLocaleString('th-TH')} />
          <StatCard label="Spend" value={`฿${campaignTotals.spend.toLocaleString('th-TH')}`} />
          <StatCard label="Revenue" value={`฿${campaignTotals.revenue.toLocaleString('th-TH')}`} />
          <StatCard label="Orders" value={campaignTotals.orders.toLocaleString('th-TH')} />
        </div>
      </section>

      <section className="bg-white rounded-3xl shadow-lg p-6 space-y-4">
        <SectionTitle title="Detailed Performance" />
        {campaignTable('ยังไม่มีแคมเปญที่บันทึกไว้')}
      </section>
    </div>
  );

  const renderTrend = () => (
    <div className="space-y-8">
      <section className="bg-white rounded-3xl shadow-lg p-6 space-y-4">
        <SectionTitle title="Trend Analysis" subtitle="ดูแนวโน้มคลิก & รายได้" />
        {chartSeries.length ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <MetricsLineChart metrics={chartSeries} metric="revenue" title="Revenue Trend" color="#f97316" />
            <MetricsBarChart metrics={chartSeries} metric="clicks" title="Clicks Trend" color="#8b5cf6" />
          </div>
        ) : (
          <ZeroState message="ยังไม่มี metric สำหรับเทียบเทรนด์" />
        )}
      </section>
    </div>
  );

  const renderCRM = () => (
    <div className="space-y-8">
      <section className="bg-white rounded-3xl shadow-lg p-6 space-y-4">
        <SectionTitle title="CRM & Leads" subtitle="ผูก CRM เพื่อดู pipeline" />
        <ZeroState message="เชื่อม CRM integrations เพื่อดึงข้อมูลลูกค้า" />
      </section>
    </div>
  );

  const renderSEO = () => (
    <div className="space-y-8">
      <section className="bg-white rounded-3xl shadow-lg p-6 space-y-4">
        <SectionTitle title="SEO & Web Analytics" subtitle="ภาพรวม Organic + Paid" />
        <ZeroState message="กำลังผูกข้อมูล SEO" />
      </section>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-8">
      <section className="bg-white rounded-3xl shadow-lg p-6 space-y-4">
        <SectionTitle title="Integration Status" />
        <p className="text-sm text-gray-500">เข้าจัดการการเชื่อมต่อได้ที่เมนู Integrations</p>
        <ZeroState message="ยังไม่มีข้อมูลการตั้งค่า" />
      </section>
    </div>
  );

  const renderReports = () => (
    <div className="space-y-8">
      <section className="bg-white rounded-3xl shadow-lg p-6 space-y-4">
        <SectionTitle title="Reports & Automation" subtitle="ส่งออกไฟล์และตั้ง schedule" />
        <ZeroState message="โมดูลรายงานจะพร้อมหลังผูกข้อมูลจริง" />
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
          <p className="font-semibold mb-1">เกิดข้อผิดพลาดในการโหลดข้อมูล</p>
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
      subtitle="ข้อมูลจากฐานจริง (ไม่มี mock data)"
      roleLabel="Admin Overview"
      menuItems={menuItems}
      actions={
        <button className="inline-flex items-center px-4 py-2 rounded-full bg-white shadow-md text-sm font-medium text-gray-800 hover:shadow-lg transition">
          <Filter className="h-4 w-4 mr-2" /> Filter
        </button>
      }
    >
      {renderSection()}
    </DashboardShell>
  );
};
