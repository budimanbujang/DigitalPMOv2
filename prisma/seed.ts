import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Clean existing data
  await prisma.chaseLog.deleteMany();
  await prisma.insight.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.budgetItem.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.projectStakeholder.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.stakeholder.deleteMany();

  // --- Stakeholders ---
  const stakeholders = await Promise.all([
    prisma.stakeholder.create({
      data: {
        name: 'Sarah Chen',
        email: 'sarah.chen@company.com',
        role: 'PMO_LEAD',
        department: 'PMO',
      },
    }),
    prisma.stakeholder.create({
      data: {
        name: 'James Rodriguez',
        email: 'james.r@company.com',
        role: 'PROJECT_MANAGER',
        department: 'Engineering',
      },
    }),
    prisma.stakeholder.create({
      data: {
        name: 'Emily Watson',
        email: 'emily.w@company.com',
        role: 'PROJECT_MANAGER',
        department: 'Product',
      },
    }),
    prisma.stakeholder.create({
      data: {
        name: 'Michael Park',
        email: 'michael.p@company.com',
        role: 'TEAM_MEMBER',
        department: 'Engineering',
      },
    }),
    prisma.stakeholder.create({
      data: {
        name: 'Lisa Thompson',
        email: 'lisa.t@company.com',
        role: 'TEAM_MEMBER',
        department: 'Design',
      },
    }),
    prisma.stakeholder.create({
      data: {
        name: 'David Kim',
        email: 'david.k@company.com',
        role: 'TEAM_MEMBER',
        department: 'Engineering',
      },
    }),
    prisma.stakeholder.create({
      data: {
        name: 'Rachel Green',
        email: 'rachel.g@company.com',
        role: 'SPONSOR',
        department: 'Executive',
      },
    }),
    prisma.stakeholder.create({
      data: {
        name: 'Robert Chang',
        email: 'robert.c@company.com',
        role: 'EXECUTIVE',
        department: 'C-Suite',
      },
    }),
    prisma.stakeholder.create({
      data: {
        name: 'Anna Martinez',
        email: 'anna.m@company.com',
        role: 'TEAM_MEMBER',
        department: 'QA',
      },
    }),
    prisma.stakeholder.create({
      data: {
        name: 'Tom Bradley',
        email: 'tom.b@company.com',
        role: 'PROJECT_MANAGER',
        department: 'Infrastructure',
      },
    }),
  ]);

  const [sarah, james, emily, michael, lisa, david, rachel, robert, anna, tom] = stakeholders;

  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000);
  const daysFromNow = (d: number) => new Date(now.getTime() + d * 86400000);

  // --- Project 1: Healthy, on track ---
  const p1 = await prisma.project.create({
    data: {
      name: 'Customer Portal Redesign',
      description: 'Complete redesign and modernization of the customer-facing portal with improved UX, new features, and mobile responsiveness.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      healthStatus: 'GREEN',
      startDate: daysAgo(60),
      endDate: daysFromNow(30),
      completionPercentage: 68,
      totalBudget: 250000,
    },
  });

  // --- Project 2: At risk, behind schedule ---
  const p2 = await prisma.project.create({
    data: {
      name: 'ERP System Migration',
      description: 'Migration from legacy ERP to cloud-based SAP S/4HANA including data migration, customization, and training.',
      status: 'IN_PROGRESS',
      priority: 'CRITICAL',
      healthStatus: 'RED',
      startDate: daysAgo(120),
      endDate: daysFromNow(15),
      completionPercentage: 42,
      totalBudget: 800000,
    },
  });

  // --- Project 3: Over budget ---
  const p3 = await prisma.project.create({
    data: {
      name: 'Data Analytics Platform',
      description: 'Build an enterprise data analytics platform with real-time dashboards, ML-powered predictions, and self-service reporting.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      healthStatus: 'AMBER',
      startDate: daysAgo(90),
      endDate: daysFromNow(45),
      completionPercentage: 55,
      totalBudget: 400000,
    },
  });

  // --- Project 4: Just starting ---
  const p4 = await prisma.project.create({
    data: {
      name: 'Mobile App Launch',
      description: 'Development and launch of native iOS and Android mobile applications for customer engagement.',
      status: 'NOT_STARTED',
      priority: 'MEDIUM',
      healthStatus: 'GREEN',
      startDate: daysFromNow(5),
      endDate: daysFromNow(120),
      completionPercentage: 0,
      totalBudget: 350000,
    },
  });

  // --- Project 5: Stagnant / On Hold ---
  const p5 = await prisma.project.create({
    data: {
      name: 'Security Compliance Audit',
      description: 'Comprehensive security audit and compliance remediation to achieve SOC 2 Type II and ISO 27001 certifications.',
      status: 'ON_HOLD',
      priority: 'HIGH',
      healthStatus: 'AMBER',
      startDate: daysAgo(45),
      endDate: daysFromNow(60),
      completionPercentage: 25,
      totalBudget: 150000,
    },
  });

  // --- Project 6: Completed ---
  const p6 = await prisma.project.create({
    data: {
      name: 'Website Performance Optimization',
      description: 'Optimize website load times, implement CDN, and improve Core Web Vitals scores.',
      status: 'COMPLETED',
      priority: 'MEDIUM',
      healthStatus: 'GREEN',
      startDate: daysAgo(90),
      endDate: daysAgo(5),
      completionPercentage: 100,
      totalBudget: 80000,
    },
  });

  // --- Project Stakeholders ---
  const psData = [
    { projectId: p1.id, stakeholderId: james.id, roleInProject: 'Lead' },
    { projectId: p1.id, stakeholderId: lisa.id, roleInProject: 'Contributor' },
    { projectId: p1.id, stakeholderId: michael.id, roleInProject: 'Contributor' },
    { projectId: p1.id, stakeholderId: rachel.id, roleInProject: 'Sponsor' },
    { projectId: p2.id, stakeholderId: emily.id, roleInProject: 'Lead' },
    { projectId: p2.id, stakeholderId: david.id, roleInProject: 'Contributor' },
    { projectId: p2.id, stakeholderId: anna.id, roleInProject: 'Contributor' },
    { projectId: p2.id, stakeholderId: robert.id, roleInProject: 'Sponsor' },
    { projectId: p3.id, stakeholderId: james.id, roleInProject: 'Lead' },
    { projectId: p3.id, stakeholderId: david.id, roleInProject: 'Contributor' },
    { projectId: p3.id, stakeholderId: sarah.id, roleInProject: 'Reviewer' },
    { projectId: p4.id, stakeholderId: tom.id, roleInProject: 'Lead' },
    { projectId: p4.id, stakeholderId: lisa.id, roleInProject: 'Contributor' },
    { projectId: p5.id, stakeholderId: tom.id, roleInProject: 'Lead' },
    { projectId: p5.id, stakeholderId: anna.id, roleInProject: 'Contributor' },
    { projectId: p6.id, stakeholderId: emily.id, roleInProject: 'Lead' },
    { projectId: p6.id, stakeholderId: michael.id, roleInProject: 'Contributor' },
  ];
  for (const ps of psData) {
    await prisma.projectStakeholder.create({ data: ps });
  }

  // --- Tasks for Project 1 (Customer Portal - healthy) ---
  const p1Tasks = [
    { title: 'Design system components library', status: 'DONE', priority: 'HIGH', assigneeId: lisa.id, dueDate: daysAgo(20), completedAt: daysAgo(22), lastActivityAt: daysAgo(22) },
    { title: 'Implement user authentication flow', status: 'DONE', priority: 'CRITICAL', assigneeId: michael.id, dueDate: daysAgo(15), completedAt: daysAgo(16), lastActivityAt: daysAgo(16) },
    { title: 'Build dashboard components', status: 'DONE', priority: 'HIGH', assigneeId: lisa.id, dueDate: daysAgo(10), completedAt: daysAgo(11), lastActivityAt: daysAgo(11) },
    { title: 'API integration layer', status: 'IN_PROGRESS', priority: 'HIGH', assigneeId: michael.id, dueDate: daysFromNow(5), lastActivityAt: daysAgo(1) },
    { title: 'Payment gateway integration', status: 'IN_PROGRESS', priority: 'CRITICAL', assigneeId: james.id, dueDate: daysFromNow(10), lastActivityAt: daysAgo(2) },
    { title: 'User acceptance testing', status: 'TODO', priority: 'HIGH', assigneeId: anna.id, dueDate: daysFromNow(20), lastActivityAt: daysAgo(5) },
    { title: 'Performance optimization', status: 'TODO', priority: 'MEDIUM', assigneeId: michael.id, dueDate: daysFromNow(25), lastActivityAt: daysAgo(5) },
    { title: 'Documentation and training materials', status: 'TODO', priority: 'LOW', assigneeId: lisa.id, dueDate: daysFromNow(28), lastActivityAt: daysAgo(5) },
  ];

  // --- Tasks for Project 2 (ERP Migration - at risk) ---
  const p2Tasks = [
    { title: 'Data mapping and analysis', status: 'DONE', priority: 'CRITICAL', assigneeId: david.id, dueDate: daysAgo(60), completedAt: daysAgo(55), lastActivityAt: daysAgo(55) },
    { title: 'Legacy system data extraction', status: 'DONE', priority: 'HIGH', assigneeId: david.id, dueDate: daysAgo(40), completedAt: daysAgo(38), lastActivityAt: daysAgo(38) },
    { title: 'SAP configuration and customization', status: 'IN_PROGRESS', priority: 'CRITICAL', assigneeId: emily.id, dueDate: daysAgo(10), lastActivityAt: daysAgo(3) },
    { title: 'Data migration scripts', status: 'BLOCKED', priority: 'CRITICAL', assigneeId: david.id, dueDate: daysAgo(5), lastActivityAt: daysAgo(18) },
    { title: 'Integration testing', status: 'BLOCKED', priority: 'HIGH', assigneeId: anna.id, dueDate: daysAgo(2), lastActivityAt: daysAgo(20) },
    { title: 'User training program', status: 'TODO', priority: 'HIGH', assigneeId: emily.id, dueDate: daysFromNow(5), lastActivityAt: daysAgo(30) },
    { title: 'Go-live preparation', status: 'TODO', priority: 'CRITICAL', assigneeId: emily.id, dueDate: daysFromNow(10), lastActivityAt: daysAgo(30) },
    { title: 'Post-migration validation', status: 'TODO', priority: 'HIGH', assigneeId: anna.id, dueDate: daysFromNow(14), lastActivityAt: daysAgo(30) },
    { title: 'Rollback plan documentation', status: 'TODO', priority: 'MEDIUM', assigneeId: david.id, dueDate: daysFromNow(3), lastActivityAt: daysAgo(25) },
    { title: 'Vendor coordination for plugins', status: 'BLOCKED', priority: 'HIGH', assigneeId: emily.id, dueDate: daysAgo(7), lastActivityAt: daysAgo(15) },
  ];

  // --- Tasks for Project 3 (Analytics Platform - over budget) ---
  const p3Tasks = [
    { title: 'Data warehouse schema design', status: 'DONE', priority: 'HIGH', assigneeId: david.id, dueDate: daysAgo(50), completedAt: daysAgo(48), lastActivityAt: daysAgo(48) },
    { title: 'ETL pipeline development', status: 'DONE', priority: 'HIGH', assigneeId: david.id, dueDate: daysAgo(30), completedAt: daysAgo(28), lastActivityAt: daysAgo(28) },
    { title: 'Dashboard framework setup', status: 'DONE', priority: 'MEDIUM', assigneeId: james.id, dueDate: daysAgo(20), completedAt: daysAgo(19), lastActivityAt: daysAgo(19) },
    { title: 'Real-time streaming integration', status: 'IN_PROGRESS', priority: 'HIGH', assigneeId: david.id, dueDate: daysFromNow(10), lastActivityAt: daysAgo(2) },
    { title: 'ML model training pipeline', status: 'IN_PROGRESS', priority: 'HIGH', assigneeId: james.id, dueDate: daysFromNow(15), lastActivityAt: daysAgo(1) },
    { title: 'Self-service reporting module', status: 'TODO', priority: 'MEDIUM', assigneeId: null, dueDate: daysFromNow(25), lastActivityAt: daysAgo(10) },
    { title: 'Data governance policies', status: 'TODO', priority: 'LOW', assigneeId: null, dueDate: daysFromNow(35), lastActivityAt: daysAgo(15) },
    { title: 'Performance benchmarking', status: 'TODO', priority: 'MEDIUM', assigneeId: anna.id, dueDate: daysFromNow(40), lastActivityAt: daysAgo(10) },
  ];

  // --- Tasks for Project 5 (Security Audit - stagnant) ---
  const p5Tasks = [
    { title: 'Initial security assessment', status: 'DONE', priority: 'HIGH', assigneeId: tom.id, dueDate: daysAgo(30), completedAt: daysAgo(28), lastActivityAt: daysAgo(28) },
    { title: 'Vulnerability scanning', status: 'IN_PROGRESS', priority: 'CRITICAL', assigneeId: tom.id, dueDate: daysAgo(10), lastActivityAt: daysAgo(21) },
    { title: 'Penetration testing', status: 'TODO', priority: 'HIGH', assigneeId: anna.id, dueDate: daysAgo(3), lastActivityAt: daysAgo(30) },
    { title: 'Compliance gap analysis', status: 'TODO', priority: 'HIGH', assigneeId: tom.id, dueDate: daysFromNow(10), lastActivityAt: daysAgo(25) },
    { title: 'Remediation plan development', status: 'TODO', priority: 'MEDIUM', assigneeId: null, dueDate: daysFromNow(30), lastActivityAt: daysAgo(25) },
    { title: 'Policy documentation', status: 'TODO', priority: 'MEDIUM', assigneeId: null, dueDate: daysFromNow(45), lastActivityAt: daysAgo(25) },
  ];

  // --- Tasks for Project 6 (Completed) ---
  const p6Tasks = [
    { title: 'CDN implementation', status: 'DONE', priority: 'HIGH', assigneeId: michael.id, dueDate: daysAgo(30), completedAt: daysAgo(32), lastActivityAt: daysAgo(32) },
    { title: 'Image optimization pipeline', status: 'DONE', priority: 'MEDIUM', assigneeId: michael.id, dueDate: daysAgo(20), completedAt: daysAgo(21), lastActivityAt: daysAgo(21) },
    { title: 'Core Web Vitals fixes', status: 'DONE', priority: 'HIGH', assigneeId: emily.id, dueDate: daysAgo(15), completedAt: daysAgo(14), lastActivityAt: daysAgo(14) },
    { title: 'Load testing and validation', status: 'DONE', priority: 'MEDIUM', assigneeId: anna.id, dueDate: daysAgo(8), completedAt: daysAgo(7), lastActivityAt: daysAgo(7) },
  ];

  const allTasks = [
    ...p1Tasks.map((t) => ({ ...t, projectId: p1.id })),
    ...p2Tasks.map((t) => ({ ...t, projectId: p2.id })),
    ...p3Tasks.map((t) => ({ ...t, projectId: p3.id })),
    ...p5Tasks.map((t) => ({ ...t, projectId: p5.id })),
    ...p6Tasks.map((t) => ({ ...t, projectId: p6.id })),
  ];

  for (const t of allTasks) {
    await prisma.task.create({ data: t });
  }

  // --- Milestones ---
  const milestones = [
    { projectId: p1.id, title: 'Design Phase Complete', dueDate: daysAgo(25), completedAt: daysAgo(26), status: 'ACHIEVED' },
    { projectId: p1.id, title: 'Beta Release', dueDate: daysFromNow(10), status: 'PENDING' },
    { projectId: p1.id, title: 'Production Launch', dueDate: daysFromNow(28), status: 'PENDING' },
    { projectId: p2.id, title: 'Data Mapping Complete', dueDate: daysAgo(50), completedAt: daysAgo(48), status: 'ACHIEVED' },
    { projectId: p2.id, title: 'SAP Configuration Complete', dueDate: daysAgo(5), status: 'MISSED' },
    { projectId: p2.id, title: 'Data Migration Complete', dueDate: daysFromNow(5), status: 'AT_RISK' },
    { projectId: p2.id, title: 'Go-Live', dueDate: daysFromNow(14), status: 'AT_RISK' },
    { projectId: p3.id, title: 'Data Warehouse Live', dueDate: daysAgo(25), completedAt: daysAgo(24), status: 'ACHIEVED' },
    { projectId: p3.id, title: 'MVP Dashboard Release', dueDate: daysFromNow(12), status: 'PENDING' },
    { projectId: p3.id, title: 'ML Models in Production', dueDate: daysFromNow(35), status: 'PENDING' },
    { projectId: p4.id, title: 'Project Kickoff', dueDate: daysFromNow(7), status: 'PENDING' },
    { projectId: p4.id, title: 'Design Mockups Approved', dueDate: daysFromNow(30), status: 'PENDING' },
    { projectId: p5.id, title: 'Initial Assessment Report', dueDate: daysAgo(20), completedAt: daysAgo(18), status: 'ACHIEVED' },
    { projectId: p5.id, title: 'Vulnerability Report', dueDate: daysAgo(5), status: 'MISSED' },
    { projectId: p6.id, title: 'CDN Deployed', dueDate: daysAgo(30), completedAt: daysAgo(32), status: 'ACHIEVED' },
    { projectId: p6.id, title: 'Performance Targets Met', dueDate: daysAgo(10), completedAt: daysAgo(8), status: 'ACHIEVED' },
  ];

  for (const m of milestones) {
    await prisma.milestone.create({ data: m });
  }

  // --- Budget Items ---
  const budgetItems = [
    // Project 1 - On budget
    { projectId: p1.id, category: 'DEVELOPMENT', description: 'Frontend development team', plannedAmount: 100000, actualAmount: 65000, forecastAmount: 95000, date: daysAgo(60) },
    { projectId: p1.id, category: 'DEVELOPMENT', description: 'Backend development team', plannedAmount: 80000, actualAmount: 52000, forecastAmount: 78000, date: daysAgo(60) },
    { projectId: p1.id, category: 'INFRASTRUCTURE', description: 'Cloud hosting and services', plannedAmount: 30000, actualAmount: 18000, forecastAmount: 28000, date: daysAgo(30) },
    { projectId: p1.id, category: 'LICENSES', description: 'Design tools and software', plannedAmount: 15000, actualAmount: 14500, forecastAmount: 15000, date: daysAgo(55) },
    { projectId: p1.id, category: 'CONSULTING', description: 'UX consulting', plannedAmount: 25000, actualAmount: 20000, forecastAmount: 25000, date: daysAgo(45) },

    // Project 2 - Over budget
    { projectId: p2.id, category: 'CONSULTING', description: 'SAP implementation partner', plannedAmount: 350000, actualAmount: 380000, forecastAmount: 420000, date: daysAgo(120) },
    { projectId: p2.id, category: 'LICENSES', description: 'SAP licenses', plannedAmount: 200000, actualAmount: 200000, forecastAmount: 200000, date: daysAgo(100) },
    { projectId: p2.id, category: 'DEVELOPMENT', description: 'Custom development', plannedAmount: 150000, actualAmount: 130000, forecastAmount: 180000, date: daysAgo(90) },
    { projectId: p2.id, category: 'OPERATIONS', description: 'Training and change management', plannedAmount: 50000, actualAmount: 15000, forecastAmount: 55000, date: daysAgo(60) },
    { projectId: p2.id, category: 'INFRASTRUCTURE', description: 'Cloud infrastructure', plannedAmount: 50000, actualAmount: 42000, forecastAmount: 52000, date: daysAgo(80) },

    // Project 3 - Over budget (scope creep)
    { projectId: p3.id, category: 'DEVELOPMENT', description: 'Data engineering team', plannedAmount: 150000, actualAmount: 140000, forecastAmount: 190000, date: daysAgo(90) },
    { projectId: p3.id, category: 'INFRASTRUCTURE', description: 'Data warehouse infrastructure', plannedAmount: 80000, actualAmount: 75000, forecastAmount: 95000, date: daysAgo(80) },
    { projectId: p3.id, category: 'LICENSES', description: 'Analytics platform licenses', plannedAmount: 60000, actualAmount: 60000, forecastAmount: 60000, date: daysAgo(85) },
    { projectId: p3.id, category: 'DEVELOPMENT', description: 'ML engineering', plannedAmount: 80000, actualAmount: 55000, forecastAmount: 90000, date: daysAgo(60) },
    { projectId: p3.id, category: 'CONSULTING', description: 'Data strategy consulting', plannedAmount: 30000, actualAmount: 28000, forecastAmount: 32000, date: daysAgo(70) },

    // Project 4 - Not started yet
    { projectId: p4.id, category: 'DEVELOPMENT', description: 'iOS development', plannedAmount: 120000, actualAmount: 0, forecastAmount: 120000, date: daysFromNow(5) },
    { projectId: p4.id, category: 'DEVELOPMENT', description: 'Android development', plannedAmount: 120000, actualAmount: 0, forecastAmount: 120000, date: daysFromNow(5) },
    { projectId: p4.id, category: 'INFRASTRUCTURE', description: 'Mobile backend services', plannedAmount: 60000, actualAmount: 0, forecastAmount: 60000, date: daysFromNow(10) },
    { projectId: p4.id, category: 'LICENSES', description: 'App store accounts and tools', plannedAmount: 50000, actualAmount: 0, forecastAmount: 50000, date: daysFromNow(5) },

    // Project 5 - Partially spent
    { projectId: p5.id, category: 'CONSULTING', description: 'Security audit firm', plannedAmount: 80000, actualAmount: 35000, forecastAmount: 85000, date: daysAgo(45) },
    { projectId: p5.id, category: 'DEVELOPMENT', description: 'Remediation development', plannedAmount: 40000, actualAmount: 5000, forecastAmount: 45000, date: daysAgo(30) },
    { projectId: p5.id, category: 'LICENSES', description: 'Security tools', plannedAmount: 30000, actualAmount: 28000, forecastAmount: 30000, date: daysAgo(40) },

    // Project 6 - Completed, under budget
    { projectId: p6.id, category: 'DEVELOPMENT', description: 'Performance engineering', plannedAmount: 40000, actualAmount: 35000, forecastAmount: 35000, date: daysAgo(90) },
    { projectId: p6.id, category: 'INFRASTRUCTURE', description: 'CDN and hosting upgrades', plannedAmount: 25000, actualAmount: 22000, forecastAmount: 22000, date: daysAgo(70) },
    { projectId: p6.id, category: 'LICENSES', description: 'Monitoring tools', plannedAmount: 15000, actualAmount: 12000, forecastAmount: 12000, date: daysAgo(80) },
  ];

  for (const b of budgetItems) {
    await prisma.budgetItem.create({ data: b });
  }

  // --- Alerts ---
  const alerts = [
    { projectId: p2.id, type: 'DEADLINE_RISK', severity: 'CRITICAL', title: 'ERP Migration severely behind schedule', message: 'The ERP System Migration project is only 42% complete with 15 days remaining. Multiple tasks are blocked and key milestones have been missed. Immediate intervention required.', recipientId: emily.id },
    { projectId: p2.id, type: 'BUDGET_OVERRUN', severity: 'CRITICAL', title: 'ERP Migration budget overrun detected', message: 'The SAP implementation partner costs have exceeded the planned budget by $30,000. Forecast at completion shows $907,000 against a planned budget of $800,000 (13.4% overrun).', recipientId: robert.id },
    { projectId: p2.id, type: 'STAGNANT_TASK', severity: 'WARNING', title: 'Data migration scripts stagnant for 18 days', message: 'The "Data migration scripts" task assigned to David Kim has had no activity for 18 days and is blocked. This is on the critical path for the go-live milestone.', recipientId: emily.id },
    { projectId: p2.id, type: 'MILESTONE_AT_RISK', severity: 'CRITICAL', title: 'Go-Live milestone at risk', message: 'The Go-Live milestone scheduled for 14 days from now is at risk. Only 42% of project tasks are complete and 3 tasks are currently blocked.', recipientId: robert.id },
    { projectId: p3.id, type: 'BUDGET_OVERRUN', severity: 'WARNING', title: 'Analytics Platform approaching budget limit', message: 'The Data Analytics Platform project forecast ($467,000) exceeds the planned budget ($400,000) by 16.7%. Primary driver is increased data engineering costs.', recipientId: sarah.id },
    { projectId: p5.id, type: 'STAGNANT_TASK', severity: 'WARNING', title: 'Vulnerability scanning stagnant for 21 days', message: 'The "Vulnerability scanning" task has had no activity for 21 days. The Security Compliance Audit project is on hold but this task was marked as in-progress.', recipientId: tom.id },
    { projectId: p5.id, type: 'DEADLINE_RISK', severity: 'WARNING', title: 'Penetration testing overdue', message: 'The "Penetration testing" task is 3 days overdue with no progress. This may impact the compliance certification timeline.', recipientId: tom.id },
    { projectId: p1.id, type: 'MILESTONE_AT_RISK', severity: 'INFO', title: 'Beta Release approaching', message: 'The Beta Release milestone for Customer Portal Redesign is due in 10 days. Current progress looks on track with 68% completion.', recipientId: james.id },
  ];

  for (const a of alerts) {
    await prisma.alert.create({ data: a });
  }

  // --- Insights ---
  const insights = [
    { projectId: p2.id, type: 'RISK_ASSESSMENT', title: 'Critical: ERP Migration at high risk of failure', content: 'The ERP System Migration project has a risk score of 87/100. With 42% completion and only 15 days remaining, the project is significantly behind schedule. Three tasks are currently blocked, and no activity has been recorded on critical path items for over two weeks. The blocked "Data migration scripts" task is preventing progress on integration testing and go-live preparation. Recommend immediate escalation to executive sponsors and consideration of timeline extension.', confidence: 0.92 },
    { projectId: p2.id, type: 'RECOMMENDATION', title: 'Recommend extending ERP Migration timeline by 6-8 weeks', content: 'Based on current velocity analysis, the ERP Migration project needs an additional 6-8 weeks to complete all remaining tasks. The current completion rate of 42% over 120 days suggests a daily velocity of 0.35%, which projects completion at day 286 (approximately 166 more days at current pace). Even with acceleration, a minimum 6-week extension is recommended to avoid quality compromises.', confidence: 0.85 },
    { type: 'GAP_ANALYSIS', title: '4 tasks across 2 projects have no assignee', content: 'The following tasks lack assigned owners: "Self-service reporting module" and "Data governance policies" in Data Analytics Platform; "Remediation plan development" and "Policy documentation" in Security Compliance Audit. Unassigned tasks are 3x more likely to become stagnant. Recommend immediate assignment to available team members.', confidence: 0.95 },
    { projectId: p3.id, type: 'FORECAST', title: 'Analytics Platform budget forecast: 17% over budget at completion', content: 'At the current burn rate, the Data Analytics Platform will exceed its $400,000 budget by approximately $67,000. The primary cost driver is the data engineering team, which is trending 27% above planned costs due to scope expansion of the real-time streaming integration. Consider scope reduction or budget reallocation from the completed Website Performance Optimization project ($11,000 surplus).', confidence: 0.88 },
    { type: 'TREND', title: 'Task completion velocity declining across portfolio', content: 'Over the past 14 days, the portfolio-wide task completion rate has decreased by 23% compared to the previous 14-day period. The ERP Migration and Security Compliance Audit projects show the steepest declines. This correlates with 3 blocked tasks and 2 stagnant resources. Recommend a portfolio-wide standup to identify and resolve blockers.', confidence: 0.78 },
    { projectId: p1.id, type: 'TREND', title: 'Customer Portal Redesign on track for early delivery', content: 'The Customer Portal Redesign project is progressing well with a completion rate 12% ahead of the planned schedule. At the current velocity of 1.13% per day, the project may complete 3-5 days ahead of the deadline. The team has maintained consistent activity with no blocked tasks.', confidence: 0.82 },
    { type: 'RECOMMENDATION', title: 'Consider reallocating resources from completed project', content: 'The Website Performance Optimization project completed under budget with $11,000 surplus. Team members Michael Park and Anna Martinez are now available. Recommend redirecting their capacity to the ERP Migration project (critical risk) or the Security Compliance Audit (stagnant) to accelerate progress.', confidence: 0.90 },
    { projectId: p5.id, type: 'RISK_ASSESSMENT', title: 'Security Audit stagnation threatens compliance timeline', content: 'The Security Compliance Audit has been on hold for 21 days with no task activity. Two milestones have been missed, and the project is only 25% complete. If not resumed within the next 2 weeks, the SOC 2 Type II certification target date will be missed by an estimated 3 months.', confidence: 0.87 },
  ];

  for (const i of insights) {
    await prisma.insight.create({ data: i });
  }

  // --- Chase Logs ---
  const tasks = await prisma.task.findMany({ where: { status: { in: ['BLOCKED', 'IN_PROGRESS'] }, lastActivityAt: { lt: daysAgo(7) } }, include: { assignee: true, project: true } });

  for (const task of tasks) {
    if (!task.assignee) continue;
    await prisma.chaseLog.create({
      data: {
        taskId: task.id,
        stakeholderId: task.assignee.id,
        message: `Hi ${task.assignee.name}, the task "${task.title}" in project "${task.project.name}" needs your attention. Could you please provide an update on the current status?`,
        channel: 'IN_APP',
        sentAt: daysAgo(2),
      },
    });
  }

  console.log('Seed data created successfully!');
  console.log(`  - ${stakeholders.length} stakeholders`);
  console.log(`  - 6 projects`);
  console.log(`  - ${allTasks.length} tasks`);
  console.log(`  - ${milestones.length} milestones`);
  console.log(`  - ${budgetItems.length} budget items`);
  console.log(`  - ${alerts.length} alerts`);
  console.log(`  - ${insights.length} insights`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
