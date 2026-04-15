import type { DataStore } from './types';

const D = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString();
};

export function getSeedData(): DataStore {
  const stakeholders = [
    { id: 'sh-1', name: 'Sarah Chen', email: 'sarah.chen@company.com', role: 'PMO_LEAD' as const, department: 'PMO' },
    { id: 'sh-2', name: 'James Rodriguez', email: 'james.r@company.com', role: 'PROJECT_MANAGER' as const, department: 'Engineering' },
    { id: 'sh-3', name: 'Emily Watson', email: 'emily.w@company.com', role: 'PROJECT_MANAGER' as const, department: 'Product' },
    { id: 'sh-4', name: 'Michael Park', email: 'michael.p@company.com', role: 'TEAM_MEMBER' as const, department: 'Engineering' },
    { id: 'sh-5', name: 'Lisa Thompson', email: 'lisa.t@company.com', role: 'TEAM_MEMBER' as const, department: 'Design' },
    { id: 'sh-6', name: 'David Kim', email: 'david.k@company.com', role: 'TEAM_MEMBER' as const, department: 'Engineering' },
    { id: 'sh-7', name: 'Rachel Green', email: 'rachel.g@company.com', role: 'SPONSOR' as const, department: 'Executive' },
    { id: 'sh-8', name: 'Robert Chang', email: 'robert.c@company.com', role: 'EXECUTIVE' as const, department: 'C-Suite' },
    { id: 'sh-9', name: 'Anna Martinez', email: 'anna.m@company.com', role: 'TEAM_MEMBER' as const, department: 'QA' },
    { id: 'sh-10', name: 'Tom Bradley', email: 'tom.b@company.com', role: 'PROJECT_MANAGER' as const, department: 'Infrastructure' },
  ];

  const projects = [
    { id: 'p-1', name: 'Customer Portal Redesign', description: 'Modernize customer-facing portal with new UX and mobile responsiveness.', status: 'IN_PROGRESS' as const, priority: 'HIGH' as const, healthStatus: 'GREEN' as const, startDate: D(-60), endDate: D(30), completionPercentage: 68, totalBudget: 250000, stakeholderIds: ['sh-2', 'sh-5', 'sh-4', 'sh-7'] },
    { id: 'p-2', name: 'ERP System Migration', description: 'Migrate from legacy ERP to cloud-based SAP S/4HANA with data migration and training.', status: 'IN_PROGRESS' as const, priority: 'CRITICAL' as const, healthStatus: 'RED' as const, startDate: D(-120), endDate: D(15), completionPercentage: 42, totalBudget: 800000, stakeholderIds: ['sh-3', 'sh-6', 'sh-9', 'sh-8'] },
    { id: 'p-3', name: 'Data Analytics Platform', description: 'Build enterprise analytics with real-time dashboards and ML predictions.', status: 'IN_PROGRESS' as const, priority: 'HIGH' as const, healthStatus: 'AMBER' as const, startDate: D(-90), endDate: D(45), completionPercentage: 55, totalBudget: 400000, stakeholderIds: ['sh-2', 'sh-6', 'sh-1'] },
    { id: 'p-4', name: 'Mobile App Launch', description: 'Native iOS and Android customer engagement apps.', status: 'NOT_STARTED' as const, priority: 'MEDIUM' as const, healthStatus: 'GREEN' as const, startDate: D(5), endDate: D(120), completionPercentage: 0, totalBudget: 350000, stakeholderIds: ['sh-10', 'sh-5'] },
    { id: 'p-5', name: 'Security Compliance Audit', description: 'SOC 2 Type II and ISO 27001 certification compliance.', status: 'ON_HOLD' as const, priority: 'HIGH' as const, healthStatus: 'AMBER' as const, startDate: D(-45), endDate: D(60), completionPercentage: 25, totalBudget: 150000, stakeholderIds: ['sh-10', 'sh-9'] },
    { id: 'p-6', name: 'Website Performance Optimization', description: 'CDN implementation and Core Web Vitals improvements.', status: 'COMPLETED' as const, priority: 'MEDIUM' as const, healthStatus: 'GREEN' as const, startDate: D(-90), endDate: D(-5), completionPercentage: 100, totalBudget: 80000, stakeholderIds: ['sh-3', 'sh-4'] },
  ];

  const tasks = [
    // Project 1 - healthy
    { id: 't-1', projectId: 'p-1', title: 'Design system components library', status: 'DONE' as const, priority: 'HIGH' as const, assigneeId: 'sh-5', dueDate: D(-20), lastActivityAt: D(-22) },
    { id: 't-2', projectId: 'p-1', title: 'Implement user authentication flow', status: 'DONE' as const, priority: 'CRITICAL' as const, assigneeId: 'sh-4', dueDate: D(-15), lastActivityAt: D(-16) },
    { id: 't-3', projectId: 'p-1', title: 'Build dashboard components', status: 'DONE' as const, priority: 'HIGH' as const, assigneeId: 'sh-5', dueDate: D(-10), lastActivityAt: D(-11) },
    { id: 't-4', projectId: 'p-1', title: 'API integration layer', status: 'IN_PROGRESS' as const, priority: 'HIGH' as const, assigneeId: 'sh-4', dueDate: D(5), lastActivityAt: D(-1) },
    { id: 't-5', projectId: 'p-1', title: 'Payment gateway integration', status: 'IN_PROGRESS' as const, priority: 'CRITICAL' as const, assigneeId: 'sh-2', dueDate: D(10), lastActivityAt: D(-2) },
    { id: 't-6', projectId: 'p-1', title: 'User acceptance testing', status: 'TODO' as const, priority: 'HIGH' as const, assigneeId: 'sh-9', dueDate: D(20), lastActivityAt: D(-5) },
    { id: 't-7', projectId: 'p-1', title: 'Performance optimization', status: 'TODO' as const, priority: 'MEDIUM' as const, assigneeId: 'sh-4', dueDate: D(25), lastActivityAt: D(-5) },
    // Project 2 - at risk, blocked
    { id: 't-8', projectId: 'p-2', title: 'SAP configuration and customization', status: 'IN_PROGRESS' as const, priority: 'CRITICAL' as const, assigneeId: 'sh-3', dueDate: D(-10), lastActivityAt: D(-3) },
    { id: 't-9', projectId: 'p-2', title: 'Data migration scripts', status: 'BLOCKED' as const, priority: 'CRITICAL' as const, assigneeId: 'sh-6', dueDate: D(-5), lastActivityAt: D(-18) },
    { id: 't-10', projectId: 'p-2', title: 'Integration testing', status: 'BLOCKED' as const, priority: 'HIGH' as const, assigneeId: 'sh-9', dueDate: D(-2), lastActivityAt: D(-20) },
    { id: 't-11', projectId: 'p-2', title: 'User training program', status: 'TODO' as const, priority: 'HIGH' as const, assigneeId: 'sh-3', dueDate: D(5), lastActivityAt: D(-30) },
    { id: 't-12', projectId: 'p-2', title: 'Go-live preparation', status: 'TODO' as const, priority: 'CRITICAL' as const, assigneeId: 'sh-3', dueDate: D(10), lastActivityAt: D(-30) },
    { id: 't-13', projectId: 'p-2', title: 'Vendor coordination for plugins', status: 'BLOCKED' as const, priority: 'HIGH' as const, assigneeId: 'sh-3', dueDate: D(-7), lastActivityAt: D(-15) },
    // Project 3 - over budget
    { id: 't-14', projectId: 'p-3', title: 'Real-time streaming integration', status: 'IN_PROGRESS' as const, priority: 'HIGH' as const, assigneeId: 'sh-6', dueDate: D(10), lastActivityAt: D(-2) },
    { id: 't-15', projectId: 'p-3', title: 'ML model training pipeline', status: 'IN_PROGRESS' as const, priority: 'HIGH' as const, assigneeId: 'sh-2', dueDate: D(15), lastActivityAt: D(-1) },
    { id: 't-16', projectId: 'p-3', title: 'Self-service reporting module', status: 'TODO' as const, priority: 'MEDIUM' as const, assigneeId: null, dueDate: D(25), lastActivityAt: D(-10) },
    { id: 't-17', projectId: 'p-3', title: 'Data governance policies', status: 'TODO' as const, priority: 'LOW' as const, assigneeId: null, dueDate: D(35), lastActivityAt: D(-15) },
    // Project 5 - stagnant
    { id: 't-18', projectId: 'p-5', title: 'Vulnerability scanning', status: 'IN_PROGRESS' as const, priority: 'CRITICAL' as const, assigneeId: 'sh-10', dueDate: D(-10), lastActivityAt: D(-21) },
    { id: 't-19', projectId: 'p-5', title: 'Penetration testing', status: 'TODO' as const, priority: 'HIGH' as const, assigneeId: 'sh-9', dueDate: D(-3), lastActivityAt: D(-30) },
    { id: 't-20', projectId: 'p-5', title: 'Compliance gap analysis', status: 'TODO' as const, priority: 'HIGH' as const, assigneeId: 'sh-10', dueDate: D(10), lastActivityAt: D(-25) },
    // Project 6 - completed
    { id: 't-21', projectId: 'p-6', title: 'CDN implementation', status: 'DONE' as const, priority: 'HIGH' as const, assigneeId: 'sh-4', dueDate: D(-30), lastActivityAt: D(-32) },
    { id: 't-22', projectId: 'p-6', title: 'Core Web Vitals fixes', status: 'DONE' as const, priority: 'HIGH' as const, assigneeId: 'sh-3', dueDate: D(-15), lastActivityAt: D(-14) },
  ];

  const milestones = [
    { id: 'm-1', projectId: 'p-1', title: 'Design Phase Complete', dueDate: D(-25), status: 'ACHIEVED' as const },
    { id: 'm-2', projectId: 'p-1', title: 'Beta Release', dueDate: D(10), status: 'PENDING' as const },
    { id: 'm-3', projectId: 'p-1', title: 'Production Launch', dueDate: D(28), status: 'PENDING' as const },
    { id: 'm-4', projectId: 'p-2', title: 'SAP Configuration Complete', dueDate: D(-5), status: 'MISSED' as const },
    { id: 'm-5', projectId: 'p-2', title: 'Data Migration Complete', dueDate: D(5), status: 'AT_RISK' as const },
    { id: 'm-6', projectId: 'p-2', title: 'Go-Live', dueDate: D(14), status: 'AT_RISK' as const },
    { id: 'm-7', projectId: 'p-3', title: 'MVP Dashboard Release', dueDate: D(12), status: 'PENDING' as const },
    { id: 'm-8', projectId: 'p-3', title: 'ML Models in Production', dueDate: D(35), status: 'PENDING' as const },
    { id: 'm-9', projectId: 'p-5', title: 'Vulnerability Report', dueDate: D(-5), status: 'MISSED' as const },
    { id: 'm-10', projectId: 'p-6', title: 'Performance Targets Met', dueDate: D(-10), status: 'ACHIEVED' as const },
  ];

  const budgetItems = [
    { id: 'b-1', projectId: 'p-1', category: 'Development', description: 'Frontend team', plannedAmount: 100000, actualAmount: 65000, forecastAmount: 95000 },
    { id: 'b-2', projectId: 'p-1', category: 'Development', description: 'Backend team', plannedAmount: 80000, actualAmount: 52000, forecastAmount: 78000 },
    { id: 'b-3', projectId: 'p-1', category: 'Infrastructure', description: 'Cloud hosting', plannedAmount: 30000, actualAmount: 18000, forecastAmount: 28000 },
    { id: 'b-4', projectId: 'p-1', category: 'Consulting', description: 'UX consulting', plannedAmount: 25000, actualAmount: 20000, forecastAmount: 25000 },
    { id: 'b-5', projectId: 'p-2', category: 'Consulting', description: 'SAP partner', plannedAmount: 350000, actualAmount: 380000, forecastAmount: 420000 },
    { id: 'b-6', projectId: 'p-2', category: 'Licenses', description: 'SAP licenses', plannedAmount: 200000, actualAmount: 200000, forecastAmount: 200000 },
    { id: 'b-7', projectId: 'p-2', category: 'Development', description: 'Custom development', plannedAmount: 150000, actualAmount: 130000, forecastAmount: 180000 },
    { id: 'b-8', projectId: 'p-2', category: 'Operations', description: 'Training', plannedAmount: 50000, actualAmount: 15000, forecastAmount: 55000 },
    { id: 'b-9', projectId: 'p-3', category: 'Development', description: 'Data engineering', plannedAmount: 150000, actualAmount: 140000, forecastAmount: 190000 },
    { id: 'b-10', projectId: 'p-3', category: 'Infrastructure', description: 'Data warehouse', plannedAmount: 80000, actualAmount: 75000, forecastAmount: 95000 },
    { id: 'b-11', projectId: 'p-3', category: 'Licenses', description: 'Analytics platform', plannedAmount: 60000, actualAmount: 60000, forecastAmount: 60000 },
    { id: 'b-12', projectId: 'p-3', category: 'Development', description: 'ML engineering', plannedAmount: 80000, actualAmount: 55000, forecastAmount: 90000 },
    { id: 'b-13', projectId: 'p-4', category: 'Development', description: 'iOS development', plannedAmount: 120000, actualAmount: 0, forecastAmount: 120000 },
    { id: 'b-14', projectId: 'p-4', category: 'Development', description: 'Android development', plannedAmount: 120000, actualAmount: 0, forecastAmount: 120000 },
    { id: 'b-15', projectId: 'p-5', category: 'Consulting', description: 'Security audit firm', plannedAmount: 80000, actualAmount: 35000, forecastAmount: 85000 },
    { id: 'b-16', projectId: 'p-5', category: 'Licenses', description: 'Security tools', plannedAmount: 30000, actualAmount: 28000, forecastAmount: 30000 },
    { id: 'b-17', projectId: 'p-6', category: 'Development', description: 'Performance engineering', plannedAmount: 40000, actualAmount: 35000, forecastAmount: 35000 },
    { id: 'b-18', projectId: 'p-6', category: 'Infrastructure', description: 'CDN upgrades', plannedAmount: 25000, actualAmount: 22000, forecastAmount: 22000 },
  ];

  return {
    stakeholders, projects, tasks, milestones, budgetItems,
    alerts: [], insights: [], chaseLogs: [],
  };
}
