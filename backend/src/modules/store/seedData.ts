import type { OpportunityCategory, OpportunityDTO, QualificationLevel, UserMode } from '../../types/domain.js';
import type {
  StoredCareerPathway,
  StoredCourse,
  StoredOrganization,
  StoredReportedListing,
  StoredScheme,
  StoredSource,
  StoredVerificationItem,
} from './repository.js';
import { EXPANDED_COURSES, EXPANDED_EMPLOYERS, EXPANDED_OPPORTUNITIES, EXPANDED_SCHEMES } from './taxonomyEmployers.js';
import { INDIA_INDUSTRIES_CATALOG } from './taxonomyIndustries.js';
import { INDIA_JOB_ROLES_CATALOG } from './taxonomyRoles.js';

export { INDIA_INDUSTRIES_CATALOG, INDIA_JOB_ROLES_CATALOG };

export const CATEGORY_LABELS: Record<OpportunityCategory, string> = {
  full_time: 'Full-Time Job',
  part_time: 'Part-Time Job',
  internship: 'Internship',
  apprenticeship: 'Apprenticeship',
  govt_recruitment: 'Government Recruitment',
  psu: 'PSU Opportunity',
  freelance: 'Freelance Work',
  gig: 'Gig Opportunity',
  contract: 'Contract Work',
  remote: 'Remote Work',
  graduate_trainee: 'Graduate Trainee',
  returnship: 'Returnship',
};

export const USER_MODE_LABELS: Record<UserMode, string> = {
  student: 'Student',
  job_seeker: 'Job Seeker',
  employee: 'Employee',
  freelancer: 'Freelancer',
  skilled_worker: 'Skilled Worker',
  citizen: 'Citizen',
  entrepreneur: 'Entrepreneur',
  career_returner: 'Career Returner',
};

export const INDIA_STATES_CATALOG: Array<{
  name: string;
  code: string;
  isUt: boolean;
  districts: string[];
}> = [
  { name: 'Andhra Pradesh', code: 'AP', isUt: false, districts: ['Visakhapatnam', 'NTR (Vijayawada)', 'Guntur', 'Tirupati'] },
  { name: 'Arunachal Pradesh', code: 'AR', isUt: false, districts: ['Itanagar Capital Complex', 'Papum Pare', 'Tawang'] },
  { name: 'Assam', code: 'AS', isUt: false, districts: ['Kamrup Metropolitan', 'Dibrugarh', 'Jorhat', 'Cachar'] },
  { name: 'Bihar', code: 'BR', isUt: false, districts: ['Patna', 'Gaya', 'Muzaffarpur', 'Bhagalpur'] },
  { name: 'Chhattisgarh', code: 'CG', isUt: false, districts: ['Raipur', 'Bilaspur', 'Durg'] },
  { name: 'Goa', code: 'GA', isUt: false, districts: ['North Goa', 'South Goa'] },
  { name: 'Gujarat', code: 'GJ', isUt: false, districts: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'] },
  { name: 'Haryana', code: 'HR', isUt: false, districts: ['Gurugram', 'Faridabad', 'Panipat', 'Hisar'] },
  { name: 'Himachal Pradesh', code: 'HP', isUt: false, districts: ['Shimla', 'Kangra', 'Solan'] },
  { name: 'Jharkhand', code: 'JH', isUt: false, districts: ['Ranchi', 'East Singhbhum (Jamshedpur)', 'Dhanbad'] },
  { name: 'Karnataka', code: 'KA', isUt: false, districts: ['Bengaluru Urban', 'Mysuru', 'Dharwad', 'Dakshina Kannada'] },
  { name: 'Kerala', code: 'KL', isUt: false, districts: ['Ernakulam', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur'] },
  { name: 'Madhya Pradesh', code: 'MP', isUt: false, districts: ['Indore', 'Bhopal', 'Jabalpur', 'Gwalior'] },
  { name: 'Maharashtra', code: 'MH', isUt: false, districts: ['Mumbai Suburban', 'Pune', 'Nagpur', 'Nashik', 'Chhatrapati Sambhajinagar'] },
  { name: 'Manipur', code: 'MN', isUt: false, districts: ['Imphal West', 'Imphal East'] },
  { name: 'Meghalaya', code: 'ML', isUt: false, districts: ['East Khasi Hills (Shillong)', 'West Garo Hills'] },
  { name: 'Mizoram', code: 'MZ', isUt: false, districts: ['Aizawl', 'Lunglei'] },
  { name: 'Nagaland', code: 'NL', isUt: false, districts: ['Kohima', 'Dimapur'] },
  { name: 'Odisha', code: 'OD', isUt: false, districts: ['Khordha', 'Cuttack', 'Sundargarh', 'Sambalpur'] },
  { name: 'Punjab', code: 'PB', isUt: false, districts: ['Ludhiana', 'SAS Nagar (Mohali)', 'Amritsar', 'Jalandhar'] },
  { name: 'Rajasthan', code: 'RJ', isUt: false, districts: ['Jaipur', 'Udaipur', 'Jodhpur', 'Kota'] },
  { name: 'Sikkim', code: 'SK', isUt: false, districts: ['Gangtok', 'Namchi'] },
  { name: 'Tamil Nadu', code: 'TN', isUt: false, districts: ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli'] },
  { name: 'Telangana', code: 'TS', isUt: false, districts: ['Hyderabad', 'Hanumakonda (Warangal)', 'Rangareddy'] },
  { name: 'Tripura', code: 'TR', isUt: false, districts: ['West Tripura (Agartala)', 'Gomati'] },
  { name: 'Uttar Pradesh', code: 'UP', isUt: false, districts: ['Lucknow', 'Gautam Buddha Nagar', 'Varanasi', 'Kanpur Nagar'] },
  { name: 'Uttarakhand', code: 'UK', isUt: false, districts: ['Dehradun', 'Haridwar', 'Nainital'] },
  { name: 'West Bengal', code: 'WB', isUt: false, districts: ['Kolkata', 'Howrah', 'Darjeeling'] },
  { name: 'Andaman and Nicobar Islands', code: 'AN', isUt: true, districts: ['South Andaman'] },
  { name: 'Chandigarh', code: 'CH', isUt: true, districts: ['Chandigarh'] },
  { name: 'Dadra and Nagar Haveli and Daman and Diu', code: 'DN', isUt: true, districts: ['Dadra and Nagar Haveli', 'Daman'] },
  { name: 'Delhi', code: 'DL', isUt: true, districts: ['New Delhi', 'Central Delhi', 'South Delhi'] },
  { name: 'Jammu and Kashmir', code: 'JK', isUt: true, districts: ['Srinagar', 'Jammu'] },
  { name: 'Ladakh', code: 'LA', isUt: true, districts: ['Leh', 'Kargil'] },
  { name: 'Lakshadweep', code: 'LD', isUt: true, districts: ['Lakshadweep'] },
  { name: 'Puducherry', code: 'PY', isUt: true, districts: ['Puducherry', 'Karaikal'] },
];

export const INDIA_SECTORS: string[] = INDIA_INDUSTRIES_CATALOG.map((industry) => industry.name);

export const COMMON_SKILLS: string[] = [
  'Data Analysis',
  'Excel & MIS Reporting',
  'Electrical Maintenance',
  'Solar PV Installation',
  'CNC Operation',
  'Quality Control (QA/QC)',
  'Project Coordination',
  'Public Policy Research',
  'Financial Literacy',
  'GST & Bookkeeping',
  'Supply Chain Operations',
  'TypeScript & React',
  'Python',
  'Hindi Communication',
  'Regional Outreach',
  'Clinical Documentation',
  'CAD / AutoCAD',
  'Digital Marketing',
  'Customer Operations',
  'Technical Writing',
];

export const SEED_OPPORTUNITIES: OpportunityDTO[] = EXPANDED_OPPORTUNITIES;

export const SEED_PATHWAYS: StoredCareerPathway[] = [
  {
    id: 'path-001',
    title: 'Renewable Energy & Solar Microgrid Specialist',
    sector: 'Energy and Utilities',
    description:
      'Design, commission, and maintain decentralized solar PV and battery microgrids across industrial parks and rural feeders.',
    targetModes: ['skilled_worker', 'job_seeker', 'student', 'entrepreneur'],
    entryQualification: 'iti_diploma',
    typicalSalaryRangeINR: '₹2.8L – ₹7.5L / year (Indicative)',
    demandOutlook: 'High Growth',
    coreSkills: [
      'Solar PV Installation',
      'Electrical Maintenance',
      'Quality Control (QA/QC)',
      'CAD / AutoCAD',
      'Project Coordination',
    ],
    stages: [
      { stage: 'Stage 1: Field Technician', duration: '0–2 yrs', focus: 'Wiring, inverter checks, earthing & safety SOPs' },
      { stage: 'Stage 2: Site Commissioning Lead', duration: '2–5 yrs', focus: 'Load balancing, battery diagnostics, team QA' },
      { stage: 'Stage 3: Cluster O&M Manager / EPC Founder', duration: '5+ yrs', focus: 'Vendor bids, SLA compliance & micro-utility scale' },
    ],
    nextSteps: [
      'Complete an NSQF-aligned Solar PV Installer practical track',
      'Target apprenticeship or commissioning technician roles in RJ, GJ, or TN',
      'Build spreadsheet telemetry tracking skills for site reporting',
    ],
    isDemoData: true,
  },
  {
    id: 'path-002',
    title: 'Public Systems & Healthcare Data Analyst',
    sector: 'Healthcare and Medical Sciences',
    description:
      'Bridge district operations and policy decisions by auditing field health data, building MIS dashboards, and tracking program KPIs.',
    targetModes: ['job_seeker', 'employee', 'student', 'career_returner'],
    entryQualification: 'graduate',
    typicalSalaryRangeINR: '₹4.5L – ₹12.0L / year (Indicative)',
    demandOutlook: 'Steady Demand',
    coreSkills: [
      'Data Analysis',
      'Excel & MIS Reporting',
      'Public Policy Research',
      'Python',
      'Clinical Documentation',
    ],
    stages: [
      { stage: 'Stage 1: District MIS Coordinator', duration: '0–2 yrs', focus: 'Data cleaning, monthly HMIS reports, facility audits' },
      { stage: 'Stage 2: Program Data Analyst', duration: '2–5 yrs', focus: 'Cohort analytics, Python automation, state briefings' },
      { stage: 'Stage 3: Public Health Monitoring Lead', duration: '5+ yrs', focus: 'Evaluation design, multi-district governance advisory' },
    ],
    nextSteps: [
      'Master pivot-table QA checks and district indicator standardization',
      'Complete a healthcare MIS hygiene module and build one public dataset dashboard',
      'Apply to contractual public health analytics teams or NGO monitoring roles',
    ],
    isDemoData: true,
  },
  {
    id: 'path-003',
    title: 'Supply Chain & Cold-Chain Operations Lead',
    sector: 'Logistics and Supply Chain',
    description:
      'Manage regional warehousing, temperature-controlled agri/pharma transit, and vendor SLA compliance across India.',
    targetModes: ['career_returner', 'employee', 'job_seeker', 'entrepreneur'],
    entryQualification: 'graduate',
    typicalSalaryRangeINR: '₹4.0L – ₹11.5L / year (Indicative)',
    demandOutlook: 'High Growth',
    coreSkills: [
      'Supply Chain Operations',
      'Excel & MIS Reporting',
      'Project Coordination',
      'Quality Control (QA/QC)',
      'Customer Operations',
    ],
    stages: [
      { stage: 'Stage 1: Operations / Returnship Associate', duration: '0–2 yrs', focus: 'Dispatch scheduling, ERP logging, cold-room checks' },
      { stage: 'Stage 2: Hub Planner', duration: '2–5 yrs', focus: 'Route optimization, vendor SLA audits, shrinkage control' },
      { stage: 'Stage 3: Regional Logistics Head', duration: '5+ yrs', focus: 'Network design, fleet economics, compliance leadership' },
    ],
    nextSteps: [
      'Refresh ERP inventory & spreadsheet pivot workflows',
      'Target structured returnship cohorts or regional hub coordinator roles',
      'Earn a recognized Supply Chain & Cold-Chain QA credential',
    ],
    isDemoData: true,
  },
  {
    id: 'path-004',
    title: 'Independent MSME Compliance & Financial Advisor',
    sector: 'Banking, Financial Services and Insurance',
    description:
      'Help small manufacturers, traders, and startups manage GST filings, working capital hygiene, and formal credit readiness.',
    targetModes: ['freelancer', 'entrepreneur', 'career_returner', 'employee'],
    entryQualification: 'graduate',
    typicalSalaryRangeINR: '₹4.2L – ₹14.0L / year (Indicative)',
    demandOutlook: 'Steady Demand',
    coreSkills: [
      'GST & Bookkeeping',
      'Financial Literacy',
      'Excel & MIS Reporting',
      'Customer Operations',
      'Technical Writing',
    ],
    stages: [
      { stage: 'Stage 1: Compliance Associate', duration: '0–2 yrs', focus: 'Monthly GSTR filings, invoice reconciliation, Udyam setup' },
      { stage: 'Stage 2: Fractional MSME Advisor', duration: '2–5 yrs', focus: 'Retainer portfolio, cash-flow forecasting, bank DPRs' },
      { stage: 'Stage 3: Boutique Practice Founder', duration: '5+ yrs', focus: 'Multi-city advisory team & automated bookkeeping workflows' },
    ],
    nextSteps: [
      'Standardize a monthly MSME compliance & reconciliation checklist',
      'Explore freelance retainer listings and MSME credit support schemes',
      'Publish clear sample cash-flow templates for local business owners',
    ],
    isDemoData: true,
  },
];

export const SEED_SCHEMES: StoredScheme[] = EXPANDED_SCHEMES;

export const SEED_COURSES: StoredCourse[] = EXPANDED_COURSES;

export const SEED_ORGS: StoredOrganization[] = EXPANDED_EMPLOYERS;

export const SEED_SOURCES: StoredSource[] = [
  {
    id: 'src-01',
    name: 'PathPilot Demo Employer Feed (Sample)',
    domain: 'demo-employers.pathpilot.local',
    feedType: 'Partner Portal',
    cadence: 'Daily 06:00 IST',
    lastCheckedAt: '2026-12-11T06:00:00Z',
    trustScore: 94,
    status: 'active',
  },
  {
    id: 'src-02',
    name: 'PathPilot Civic Sample Registry',
    domain: 'demo-civic.pathpilot.local',
    feedType: 'Public Notice Index',
    cadence: 'Every 12 hours',
    lastCheckedAt: '2026-12-11T12:00:00Z',
    trustScore: 91,
    status: 'active',
  },
];

export const SEED_VERIFICATION_QUEUE: StoredVerificationItem[] = [
  {
    id: 'vq-01',
    opportunityId: 'opp-demo-001',
    title: 'Full-Stack Software Engineer — Enterprise Cloud Platform (Demo)',
    organization: 'ApexGlobal Tech India Pvt. Ltd. (Demo MNC)',
    category: 'full_time',
    submittedBy: 'employer-ops@apexglobal.demo',
    submittedAt: '2026-12-10',
    sourceName: 'PathPilot Demo Employer Feed (Sample)',
    status: 'pending_review',
    reviewerNote: 'Confirm office hybrid schedule disclosure and skill tags.',
  },
  {
    id: 'vq-02',
    opportunityId: 'opp-demo-006',
    title: 'PSU Management Trainee — Finance & Audit Sample (Demo)',
    organization: 'National Power Grid Infra Corp (Demo PSU)',
    category: 'psu',
    submittedBy: 'civic-curator@pathpilot.demo',
    submittedAt: '2026-12-09',
    sourceName: 'PathPilot PSU Format Demonstration',
    status: 'demo_sample',
    reviewerNote: 'Marked clearly as demonstration sample only.',
  },
];

export const SEED_REPORTS: StoredReportedListing[] = [
  {
    id: 'rep-01',
    opportunityId: 'opp-demo-013',
    opportunityTitle: 'On-Demand Retail Merchandising & Store Audit Gig (Demo)',
    reason: 'Misleading compensation',
    reportedBy: 'ananya.k@demo.in',
    reportedAt: '2026-12-10',
    details: 'Per-audit payout vs estimated monthly range needs clearer travel expense breakdown.',
    resolutionStatus: 'open',
  },
];

export const DEFAULT_QUALIFICATION_RANK: Record<QualificationLevel, number> = {
  '10th_pass': 1,
  '12th_pass': 2,
  vocational_certified: 2,
  iti_diploma: 3,
  graduate: 4,
  postgraduate: 5,
  doctorate: 6,
};
