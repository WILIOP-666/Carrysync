// Searchable content index for all documentation pages
// Each entry contains the page title, href, section anchors, and searchable keywords

export type DocSearchEntry = {
    title: string;
    href: string;
    section?: string;
    sectionId?: string;
    keywords: string;
    category: string;
};

export const docSearchIndex: DocSearchEntry[] = [
    // ── Introduction ──
    { title: 'Introduction', href: '/documentation', keywords: 'introduction welcome getting started home overview', category: 'Getting Started' },
    { title: 'Project Overview', href: '/documentation#overview', section: 'Project Overview', sectionId: 'overview', keywords: 'project overview CRM monolithic SPA Inertia education consultancy student application lifecycle', category: 'Getting Started' },
    { title: 'Interlace Studies Global', href: '/documentation#interlace-global', section: 'Interlace Studies Global', sectionId: 'interlace-global', keywords: 'Interlace Studies Global organization education consultancy international students universities multi-branch offices mission', category: 'Getting Started' },
    { title: 'Key Features', href: '/documentation#features', section: 'Key Features', sectionId: 'features', keywords: 'features client management workflow engine document tracking RBAC dashboard analytics multi-branch', category: 'Getting Started' },
    { title: 'Tech Stack Overview', href: '/documentation#tech-stack', section: 'Tech Stack', sectionId: 'tech-stack', keywords: 'tech stack Laravel React Inertia TypeScript Tailwind MySQL Vite shadcn Radix Pest', category: 'Getting Started' },
    { title: 'Contributing Guidelines', href: '/documentation#contributing', section: 'Contributing', sectionId: 'contributing', keywords: 'contributing guidelines documentation update component guide style guide tests', category: 'Getting Started' },

    // ── Guidelines ──
    { title: 'Branch Guideline', href: '/documentation/branch-guideline', keywords: 'branch guideline main dev feature bugfix hotfix production staging git checkout naming convention restricted protected', category: 'Overview' },
    { title: 'Branch Naming Convention', href: '/documentation/branch-guideline#naming', section: 'Naming Convention', sectionId: 'naming', keywords: 'branch naming convention feature bugfix hotfix chore docs git checkout', category: 'Overview' },
    { title: 'Branch Flow', href: '/documentation/branch-guideline#flow', section: 'Branch Flow', sectionId: 'flow', keywords: 'branch flow feature dev main QA production merge deploy', category: 'Overview' },
    { title: 'PR Guideline', href: '/documentation/pr-guideline', keywords: 'pull request PR guideline review checklist title prefix feature fix refactor style docs chore hotfix code review merge', category: 'Overview' },
    { title: 'PR Title Prefixes', href: '/documentation/pr-guideline#title-prefixes', section: 'Title Prefixes', sectionId: 'title-prefixes', keywords: 'PR prefix feature fix refactor style docs chore hotfix title format', category: 'Overview' },
    { title: 'PR Review Checklist', href: '/documentation/pr-guideline#review-checklist', section: 'Review Checklist', sectionId: 'review-checklist', keywords: 'PR review checklist code patterns console.log migrations backward-compatible TypeScript responsive', category: 'Overview' },
    { title: 'QA Guideline', href: '/documentation/qa-guideline', keywords: 'QA quality assurance testing guideline bug report functionality validation permissions responsive cross-browser regression sign-off approved rejected', category: 'Overview' },
    { title: 'QA Testing Checklist', href: '/documentation/qa-guideline#checklist', section: 'Testing Checklist', sectionId: 'checklist', keywords: 'QA testing checklist functionality validation permissions responsive cross-browser data integrity performance notifications regression', category: 'Overview' },
    { title: 'Bug Report Format', href: '/documentation/qa-guideline#bug-report', section: 'Bug Report Format', sectionId: 'bug-report', keywords: 'bug report format severity critical high medium low steps reproduce expected actual screenshots', category: 'Overview' },

    // ── Architecture ──
    { title: 'Architecture Overview', href: '/documentation/architecture', keywords: 'architecture tech stack monolithic SPA overview system design', category: 'Overview' },
    { title: 'Tech Stack', href: '/documentation/architecture#tech-stack', section: 'Tech Stack', sectionId: 'tech-stack', keywords: 'Laravel React Inertia TypeScript Tailwind MySQL Vite Pest PHPUnit PHP framework technology', category: 'Overview' },
    { title: 'Architecture Diagram', href: '/documentation/architecture#architecture-diagram', section: 'Architecture Diagram', sectionId: 'architecture-diagram', keywords: 'diagram architecture browser routes controllers services eloquent middleware requests', category: 'Overview' },
    { title: 'Request Lifecycle', href: '/documentation/architecture#request-lifecycle', section: 'Request Lifecycle', sectionId: 'request-lifecycle', keywords: 'request lifecycle URL route controller Inertia render response form submit redirect', category: 'Overview' },
    { title: 'Local Development Setup', href: '/documentation/architecture#local-dev', section: 'Local Development', sectionId: 'local-dev', keywords: 'setup local development install clone composer npm artisan serve vite', category: 'Overview' },
    { title: 'Configuration Files', href: '/documentation/architecture#config-files', section: 'Configuration Files', sectionId: 'config-files', keywords: 'config .env vite tsconfig tailwind composer package.json environment variables', category: 'Overview' },

    // ── Structure ──
    { title: 'Project Structure', href: '/documentation/structure', keywords: 'project structure folder directory files organization codebase', category: 'Overview' },
    { title: 'Backend Structure', href: '/documentation/structure#backend', section: 'Backend (app/)', sectionId: 'backend', keywords: 'backend app controllers models services providers middleware requests Http', category: 'Overview' },
    { title: 'Frontend Structure', href: '/documentation/structure#frontend', section: 'Frontend', sectionId: 'frontend', keywords: 'frontend resources js pages components contexts hooks layouts types ui', category: 'Overview' },
    { title: 'Routes Structure', href: '/documentation/structure#routes', section: 'Routes', sectionId: 'routes', keywords: 'routes web.php settings.php auth.php routing', category: 'Overview' },
    { title: 'Database Structure', href: '/documentation/structure#database', section: 'Database', sectionId: 'database', keywords: 'database migrations seeders factories schema', category: 'Overview' },
    { title: 'Quick Reference', href: '/documentation/structure#quick-reference', section: 'Quick Reference', sectionId: 'quick-reference', keywords: 'quick reference add page sidebar link model permissions design system', category: 'Overview' },

    // ── Data Models ──
    { title: 'Data Models & Database', href: '/documentation/data-models', keywords: 'data models database eloquent ORM entity relationship', category: 'Backend' },
    { title: 'Client Model', href: '/documentation/data-models#client', section: 'Client', sectionId: 'client', keywords: 'client model name email phone dob status priority rating assignee branch tags student prospect', category: 'Backend' },
    { title: 'Application Model', href: '/documentation/data-models#application', section: 'Application', sectionId: 'application', keywords: 'application model client workflow partner product status sales forecast stages', category: 'Backend' },
    { title: 'Workflow Model', href: '/documentation/data-models#workflow', section: 'Workflow', sectionId: 'workflow', keywords: 'workflow model template stages accessible offices active', category: 'Backend' },
    { title: 'WorkflowStages Model', href: '/documentation/data-models#workflow-stages', section: 'WorkflowStages', sectionId: 'workflow-stages', keywords: 'workflow stages model order active win stage required documents', category: 'Backend' },
    { title: 'ApplicationStage Model', href: '/documentation/data-models#application-stage', section: 'ApplicationStage', sectionId: 'application-stage', keywords: 'application stage tracking progress status pending in_progress completed', category: 'Backend' },
    { title: 'Activity Model', href: '/documentation/data-models#activity', section: 'Activity', sectionId: 'activity', keywords: 'activity model note email document appointment type content stage', category: 'Backend' },
    { title: 'Task Model', href: '/documentation/data-models#task', section: 'Task', sectionId: 'task', keywords: 'task model title description status due date priority assignee todo', category: 'Backend' },
    { title: 'User Model', href: '/documentation/data-models#user', section: 'User', sectionId: 'user', keywords: 'user model name email role office branch staff member', category: 'Backend' },
    { title: 'Entity Relationship Diagram', href: '/documentation/data-models#erd', section: 'ERD', sectionId: 'erd', keywords: 'ERD entity relationship diagram database schema tables foreign keys', category: 'Backend' },
    { title: 'Supporting Models', href: '/documentation/data-models#supporting', section: 'Supporting Models', sectionId: 'supporting', keywords: 'partner product office branch notes attachment email role permission tag education score', category: 'Backend' },

    // ── API Routes ──
    { title: 'API & Routes Reference', href: '/documentation/api-routes', keywords: 'API routes HTTP GET POST PUT DELETE endpoint', category: 'Backend' },
    { title: 'Authentication Routes', href: '/documentation/api-routes#auth', section: 'Authentication', sectionId: 'auth', keywords: 'login logout forgot password reset authentication', category: 'Backend' },
    { title: 'Client Routes', href: '/documentation/api-routes#clients', section: 'Clients', sectionId: 'clients', keywords: 'clients route CRUD list create show update delete', category: 'Backend' },
    { title: 'Application Routes', href: '/documentation/api-routes#applications', section: 'Client Applications', sectionId: 'applications', keywords: 'applications route stages next previous notes documents tasks emails activities', category: 'Backend' },
    { title: 'Partner Routes', href: '/documentation/api-routes#partners', section: 'Partners', sectionId: 'partners', keywords: 'partners route list create update delete', category: 'Backend' },
    { title: 'Workflow Routes', href: '/documentation/api-routes#workflows', section: 'Workflows', sectionId: 'workflows', keywords: 'workflows route create edit toggle status', category: 'Backend' },
    { title: 'Task Routes', href: '/documentation/api-routes#tasks', section: 'Tasks', sectionId: 'tasks', keywords: 'tasks route create update delete list detail', category: 'Backend' },
    { title: 'User Routes', href: '/documentation/api-routes#users', section: 'Users & Access', sectionId: 'users', keywords: 'users roles permissions access control team invite', category: 'Backend' },

    // ── Frontend Guide ──
    { title: 'Frontend Developer Guide', href: '/documentation/frontend', keywords: 'frontend developer guide React TypeScript Inertia', category: 'Frontend' },
    { title: 'Inertia.js Pages', href: '/documentation/frontend#inertia', section: 'Inertia.js Pages', sectionId: 'inertia', keywords: 'Inertia pages render controller props default export component', category: 'Frontend' },
    { title: 'Component Architecture', href: '/documentation/frontend#component-arch', section: 'Component Architecture', sectionId: 'component-arch', keywords: 'component architecture ui atomic shared module-specific page-scoped', category: 'Frontend' },
    { title: 'Global Contexts', href: '/documentation/frontend#contexts', section: 'Global Contexts', sectionId: 'contexts', keywords: 'context notification confirmation modal useNotification useConfirmation global state', category: 'Frontend' },
    { title: 'Custom Hooks', href: '/documentation/frontend#hooks', section: 'Custom Hooks', sectionId: 'hooks', keywords: 'hooks usePermission useIsMobile useInitials custom React hook', category: 'Frontend' },
    { title: 'API Call Patterns', href: '/documentation/frontend#api-patterns', section: 'API Call Patterns', sectionId: 'api-patterns', keywords: 'API call patterns useForm router.post axios fetch Inertia form', category: 'Frontend' },
    { title: 'Navigation Config', href: '/documentation/frontend#nav-config', section: 'Navigation Config', sectionId: 'nav-config', keywords: 'navigation config sidebar links nav-config dashboard menu', category: 'Frontend' },
    { title: 'TypeScript Path Aliases', href: '/documentation/frontend#ts-aliases', section: 'TypeScript Aliases', sectionId: 'ts-aliases', keywords: 'TypeScript path aliases @ components layouts pages contexts lib types', category: 'Frontend' },

    // ── Components ──
    { title: 'Component Guide', href: '/documentation/components', keywords: 'component guide shared reusable high-level', category: 'Frontend' },
    { title: 'Notifications', href: '/documentation/components#notifications', section: 'Notifications', sectionId: 'notifications', keywords: 'notification banner success error info warning notify toast alert', category: 'Frontend' },
    { title: 'Confirmation Modal', href: '/documentation/components#confirmation', section: 'Confirmation Modal', sectionId: 'confirmation', keywords: 'confirmation modal dialog confirm delete destructive action promise', category: 'Frontend' },
    { title: 'Rich Text Editor', href: '/documentation/components#rich-text', section: 'Rich Text Editor', sectionId: 'rich-text', keywords: 'rich text editor WYSIWYG bold italic links headings toolbar', category: 'Frontend' },
    { title: 'Dropzone / File Upload', href: '/documentation/components#dropzone', section: 'Dropzone', sectionId: 'dropzone', keywords: 'dropzone file upload drag drop preview accept maxSize multiple', category: 'Frontend' },
    { title: 'Data Table', href: '/documentation/components#data-table', section: 'Data Table', sectionId: 'data-table', keywords: 'data table sorting column actions bulk selection empty state loading skeleton', category: 'Frontend' },
    { title: 'Pagination', href: '/documentation/components#pagination', section: 'Pagination', sectionId: 'pagination', keywords: 'pagination page current last per total paginator Laravel', category: 'Frontend' },
    { title: 'Date Helpers', href: '/documentation/components#date-helpers', section: 'Date Helpers', sectionId: 'date-helpers', keywords: 'date helper formatUTCDate UTC local timezone parse format toLocaleString', category: 'Frontend' },
    { title: 'AppTooltip', href: '/documentation/components#app-tooltip', section: 'AppTooltip', sectionId: 'app-tooltip', keywords: 'tooltip AppTooltip hover message side align arrow delay Radix wrapper', category: 'Frontend' },
    { title: 'HeaderContent', href: '/documentation/components#header-content', section: 'HeaderContent', sectionId: 'header-content', keywords: 'header content page title icon branch filter date filter preset custom range sidebar trigger', category: 'Frontend' },
    { title: 'IconAssets', href: '/documentation/components#icon-assets', section: 'IconAssets', sectionId: 'icon-assets', keywords: 'icon assets SVG loader img public assets KebabIcon dynamic image', category: 'Frontend' },

    // ── UI Library ──
    { title: 'UI Component Library', href: '/documentation/ui-library', keywords: 'UI component library atomic shadcn primitives', category: 'Frontend' },
    { title: 'Inputs & Forms', href: '/documentation/ui-library#inputs', section: 'Inputs & Forms', sectionId: 'inputs', keywords: 'input textarea select checkbox switch form field', category: 'Frontend' },
    { title: 'Buttons & Actions', href: '/documentation/ui-library#buttons', section: 'Buttons & Actions', sectionId: 'buttons', keywords: 'button dropdown menu toggle variant default destructive outline ghost link size', category: 'Frontend' },
    { title: 'Navigation Components', href: '/documentation/ui-library#navigation', section: 'Navigation', sectionId: 'navigation', keywords: 'tabs breadcrumb sidebar collapsible navigation menu', category: 'Frontend' },
    { title: 'Containers & Layout', href: '/documentation/ui-library#containers', section: 'Containers & Layout', sectionId: 'containers', keywords: 'dialog modal sheet card separator table container layout', category: 'Frontend' },
    { title: 'Feedback Components', href: '/documentation/ui-library#feedback', section: 'Feedback', sectionId: 'feedback', keywords: 'badge tooltip avatar skeleton feedback indicator', category: 'Frontend' },
    { title: 'Form Helpers', href: '/documentation/ui-library#form-helpers', section: 'Form Helpers', sectionId: 'form-helpers', keywords: 'label input error form helper validation message', category: 'Frontend' },

    // ── Style Guide ──
    { title: 'Style & Design Guidelines', href: '/documentation/style-guide', keywords: 'style design guidelines theme tokens CSS color typography spacing', category: 'Design' },
    { title: 'Primary Colors', href: '/documentation/style-guide#primary', section: 'Primary Colors', sectionId: 'primary', keywords: 'primary brand color purple blue #6363AE #1570EF button link active hover', category: 'Design' },
    { title: 'Grey Scale', href: '/documentation/style-guide#greys', section: 'Grey Scale', sectionId: 'greys', keywords: 'grey gray scale heading text muted backdrop input background neutral', category: 'Design' },
    { title: 'Semantic Colors', href: '/documentation/style-guide#semantic', section: 'Semantic Colors', sectionId: 'semantic', keywords: 'semantic success danger warning green red amber error alert status', category: 'Design' },
    { title: 'Typography', href: '/documentation/style-guide#typography', section: 'Typography', sectionId: 'typography', keywords: 'typography font size text Instrument Sans heading body caption badge scale', category: 'Design' },
    { title: 'Spacing System', href: '/documentation/style-guide#spacing', section: 'Spacing', sectionId: 'spacing', keywords: 'spacing padding margin gap compact 3px base unit', category: 'Design' },
    { title: 'Shadows', href: '/documentation/style-guide#shadows', section: 'Shadows', sectionId: 'shadows', keywords: 'shadow elevation depth sm md lg box-shadow', category: 'Design' },
    { title: 'Border Radius', href: '/documentation/style-guide#radius', section: 'Border Radius', sectionId: 'radius', keywords: 'border radius rounded corner lg md sm xs', category: 'Design' },

    // ── Workflow System ──
    { title: 'Workflow & Stage System', href: '/documentation/workflow-system', keywords: 'workflow stage system lifecycle engine application', category: 'Core Features' },
    { title: 'Stage Statuses', href: '/documentation/workflow-system#statuses', section: 'Stage Statuses', sectionId: 'statuses', keywords: 'stage status pending in_progress completed current active', category: 'Core Features' },
    { title: 'Stage Navigation', href: '/documentation/workflow-system#navigation', section: 'Stage Navigation', sectionId: 'navigation', keywords: 'stage navigation next previous forward backward move advance', category: 'Core Features' },
    { title: 'Validation Before Stage Advance', href: '/documentation/workflow-system#validation', section: 'Validation', sectionId: 'validation', keywords: 'validation tasks documents required blocking modal check', category: 'Core Features' },
    { title: 'Progress Calculation', href: '/documentation/workflow-system#progress', section: 'Progress Calculation', sectionId: 'progress', keywords: 'progress percentage calculation completed total stages bar', category: 'Core Features' },
    { title: 'Data Flow Diagram', href: '/documentation/workflow-system#data-flow', section: 'Data Flow', sectionId: 'data-flow', keywords: 'data flow diagram transaction POST next stage controller', category: 'Core Features' },
    { title: 'Activities Timeline', href: '/documentation/workflow-system#activities', section: 'Activities', sectionId: 'activities', keywords: 'activities timeline note email calendar upload accordion', category: 'Core Features' },
    { title: 'Creating a Workflow', href: '/documentation/workflow-system#creating', section: 'Creating a Workflow', sectionId: 'creating', keywords: 'create workflow settings stages order win documents save', category: 'Core Features' },
    { title: 'Stage Properties', href: '/documentation/workflow-system#stage-props', section: 'Stage Properties', sectionId: 'stage-props', keywords: 'stage properties stages_name stage_order is_active is_win_stage is_required required_documents helper methods', category: 'Core Features' },
];
