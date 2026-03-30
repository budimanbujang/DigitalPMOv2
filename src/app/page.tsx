import PortfolioSummary from '@/components/dashboard/PortfolioSummary';
import ProjectStatusChart from '@/components/dashboard/ProjectStatusChart';
import BudgetOverviewChart from '@/components/dashboard/BudgetOverviewChart';
import RecentAlerts from '@/components/dashboard/RecentAlerts';
import AIInsightsWidget from '@/components/dashboard/AIInsightsWidget';
import ProjectTimeline from '@/components/dashboard/ProjectTimeline';

export default function DashboardPage() {
  return (
    <div className="space-y-6 p-6 lg:p-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Portfolio Dashboard
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Real-time overview of all projects, budgets, and AI-powered insights.
        </p>
      </div>

      {/* Row 1: KPI Summary (full width) */}
      <PortfolioSummary />

      {/* Row 2: Status Chart + Budget Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <ProjectStatusChart />
        </div>
        <div className="lg:col-span-2">
          <BudgetOverviewChart />
        </div>
      </div>

      {/* Row 3: AI Insights + Project Timeline */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <AIInsightsWidget />
        </div>
        <div className="lg:col-span-2">
          <ProjectTimeline />
        </div>
      </div>

      {/* Row 4: Recent Alerts (full width) */}
      <RecentAlerts />
    </div>
  );
}
