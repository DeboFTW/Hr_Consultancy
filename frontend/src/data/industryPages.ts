// Original copy for the 18 industry pages. No facts about the company or its clients.
export interface IndustryPage {
  overview: string
  challenges: string[]
  positions: string[]
  solutions: string[]
}

const page = (overview: string, challenges: string[], positions: string[], solutions: string[]): IndustryPage => ({
  overview, challenges, positions, solutions,
})

export const industryPages: Record<string, IndustryPage> = {
  manufacturing: page(
    'Plants run on people who keep output, quality and safety in step. Hiring has to match shift patterns, machinery and site location.',
    ['Skilled technicians are hard to find near plant locations', 'Vacancies on a line quickly affect output', 'Candidates must fit existing safety practice'],
    ['Plant Head', 'Production Engineer', 'Maintenance Engineer', 'Quality Inspector', 'CNC Operator', 'EHS Officer'],
    ['Local and regional sourcing around each plant', 'Screening against machine, process and shift requirements', 'Bulk intake plans for new lines and expansions'],
  ),
  epc: page(
    'Engineering, procurement and construction work is project based, so teams must be ready when each phase starts.',
    ['Manpower needs rise and fall with project phases', 'Remote sites make attraction and retention harder', 'Roles need proven project and code experience'],
    ['Project Manager', 'Design Engineer', 'Planning Engineer', 'Procurement Manager', 'Site Engineer', 'QA/QC Engineer'],
    ['Phase-wise workforce planning', 'Candidate pipelines by discipline', 'Checks on project type, scale and site readiness'],
  ),
  'oil-gas-petrochemical': page(
    'Process industries need people who understand hazardous operations and follow procedure without shortcuts.',
    ['A small pool with plant-specific experience', 'Certifications must be current and verified', 'Shutdown windows create sharp hiring peaks'],
    ['Process Engineer', 'Panel Operator', 'Instrumentation Technician', 'Rotating Equipment Engineer', 'HSE Manager', 'Shutdown Coordinator'],
    ['Targeted search by unit and process experience', 'Certificate and document checks before interview', 'Shortlists timed to turnaround schedules'],
  ),
  'power-utility': page(
    'Generation, transmission and distribution depend on reliable operations teams and engineers who can respond at any hour.',
    ['Experienced shift engineers are in steady demand', 'Renewables add new skill needs', 'Field roles cover wide territories'],
    ['Shift Charge Engineer', 'Substation Engineer', 'Protection Engineer', 'O&M Technician', 'Solar Site Manager', 'Energy Auditor'],
    ['Sourcing across conventional and renewable backgrounds', 'Screening for voltage class and equipment experience', 'Regional candidate lists for field postings'],
  ),
  'real-estate-construction': page(
    'Developers and contractors need site, commercial and sales talent who keep projects on time and customers informed.',
    ['High movement between projects', 'Site roles need immediate joiners', 'Sales hiring varies with launches'],
    ['Construction Manager', 'Civil Engineer', 'Quantity Surveyor', 'Safety Supervisor', 'Sales Manager', 'CRM Executive'],
    ['Ready pools of site staff by location', 'Practical screening on drawings, billing and scheduling', 'Launch-period sales hiring drives'],
  ),
  cement: page(
    'Cement plants combine mining, heavy process equipment and dispatch, often far from large cities.',
    ['Remote plant locations narrow the field', 'Kiln and mill expertise is specialised', 'Succession for senior operators needs planning'],
    ['Plant Manager', 'Kiln Operator', 'Process Engineer', 'Mines Manager', 'Mechanical Maintenance Engineer', 'Logistics Executive'],
    ['Search within comparable plants and capacities', 'Relocation and township expectations discussed early', 'Succession mapping for critical roles'],
  ),
  'shipping-logistics': page(
    'Ports, carriers and warehouses move goods against tight schedules, with documentation that must be exact.',
    ['Round-the-clock operations affect retention', 'Regulatory knowledge is essential', 'Seasonal volume changes'],
    ['Operations Manager', 'Marine Superintendent', 'Warehouse Manager', 'Fleet Coordinator', 'Documentation Executive', 'Supply Chain Analyst'],
    ['Screening for trade lanes, cargo types and systems', 'Seasonal and project hiring support', 'Shift-ready shortlists'],
  ),
  'freight-forwarding': page(
    'Forwarders win on customer service, carrier relationships and clean paperwork.',
    ['Experienced pricing and customs staff are scarce', 'Client relationships move with people', 'Errors in documents are costly'],
    ['Branch Manager', 'Air or Ocean Freight Executive', 'Customs Executive', 'Pricing Executive', 'Business Development Manager', 'Customer Service Executive'],
    ['Discreet approach for client-facing hires', 'Checks on mode, trade lane and customs experience', 'Branch start-up team building'],
  ),
  'information-technology': page(
    'Technology teams change quickly; good hiring looks past keywords to how people build and solve.',
    ['Skills evolve faster than job descriptions', 'Offers compete with many others', 'Remote and hybrid expectations vary'],
    ['Software Engineer', 'DevOps Engineer', 'Data Analyst', 'QA Engineer', 'Product Manager', 'IT Support Specialist'],
    ['Role definition with the hiring manager before search', 'Structured screening against real tasks', 'Prompt feedback to keep candidates engaged'],
  ),
  laboratories: page(
    'Testing and research laboratories need careful people who document work and protect accuracy.',
    ['Instrument-specific experience is limited', 'Accreditation requires qualified signatories', 'Integrity of results is critical'],
    ['Laboratory Manager', 'Analytical Chemist', 'Microbiologist', 'Quality Manager', 'Instrument Specialist', 'Lab Technician'],
    ['Screening by method and instrument', 'Qualification verification support', 'Search for accreditation-ready leads'],
  ),
  education: page(
    'Schools, colleges and training providers need teachers and leaders who suit their learners and values.',
    ['Hiring is tied to the academic calendar', 'Subject specialists can be hard to find', 'Background verification matters'],
    ['Principal', 'Professor or Lecturer', 'School Teacher', 'Academic Coordinator', 'Admissions Counsellor', 'Trainer'],
    ['Hiring plans that start before the term does', 'Demonstration lessons built into selection', 'Careful reference and document checks'],
  ),
  'retail-fmcg': page(
    'Brands and stores need field and store teams who can sell, serve and keep shelves stocked.',
    ['Frontline turnover is often high', 'Many locations hire at once', 'Festive peaks need extra staff'],
    ['Area Sales Manager', 'Store Manager', 'Sales Officer', 'Merchandiser', 'Category Manager', 'Retail Associate'],
    ['City-wise bulk hiring drives', 'Screening for territory and channel experience', 'Onboarding follow-up to reduce early exits'],
  ),
  'printing-packaging': page(
    'Print and packaging work joins design, materials and machines under short turnaround times.',
    ['Operators with specific press experience are few', 'Colour and quality standards are exacting', 'Deadlines leave little room for vacancies'],
    ['Production Manager', 'Printing Machine Operator', 'Pre-press Technician', 'Packaging Development Engineer', 'Quality Executive', 'Sales Executive'],
    ['Search by press, substrate and process', 'Practical skill checks', 'Backup shortlists for critical machines'],
  ),
  telecom: page(
    'Networks need planners, engineers and field crews who can roll out and keep services running.',
    ['New technology needs new skills', 'Rollouts require many field hires quickly', 'Coverage spans difficult geographies'],
    ['RF Engineer', 'Network Architect', 'NOC Engineer', 'Fibre Splicing Technician', 'Project Coordinator', 'Enterprise Sales Manager'],
    ['Rollout-based hiring plans', 'Screening for vendor equipment and certifications', 'Regional field staff pipelines'],
  ),
  'fertilizer-pesticides': page(
    'Agri-input companies combine chemical manufacturing with close work alongside dealers and farmers.',
    ['Field roles need local language and crop knowledge', 'Plant roles need chemical safety experience', 'Demand follows the crop seasons'],
    ['Plant Chemist', 'Formulation Scientist', 'Agronomist', 'Territory Sales Manager', 'Regulatory Affairs Executive', 'Safety Officer'],
    ['Hiring timed ahead of sowing seasons', 'Local candidate sourcing for territories', 'Checks on process safety and regulatory exposure'],
  ),
  'pr-media-advertising': page(
    'Agencies and media teams sell ideas, so craft, judgement and client handling all matter.',
    ['Portfolios say more than resumes', 'Client deadlines drive urgent hiring', 'Cultural fit affects creative output'],
    ['Account Director', 'Copywriter', 'Art Director', 'Media Planner', 'Digital Marketing Manager', 'PR Manager'],
    ['Portfolio review as part of screening', 'Search by client category', 'Project and permanent hiring support'],
  ),
  'pharma-healthcare': page(
    'Drug makers, hospitals and device firms work under strict rules where qualifications and care are essential.',
    ['Licences and qualifications must be checked', 'Regulated experience is in demand', 'Clinical roles need round-the-clock cover'],
    ['Quality Assurance Manager', 'Regulatory Affairs Specialist', 'Production Chemist', 'Medical Representative', 'Staff Nurse', 'Hospital Administrator'],
    ['Verification of registrations and qualifications', 'Screening for regulated-market exposure', 'Planned hiring for new units and wards'],
  ),
  'banking-finance': page(
    'Banks, lenders and finance teams need accurate, trustworthy people who understand risk and customers.',
    ['Compliance requirements limit the field', 'Sales targets affect retention', 'Senior moves need confidentiality'],
    ['Branch Manager', 'Relationship Manager', 'Credit Analyst', 'Risk Officer', 'Compliance Manager', 'Finance Controller'],
    ['Confidential search for senior roles', 'Screening for product and regulatory knowledge', 'Volume hiring for branch networks'],
  ),
}
