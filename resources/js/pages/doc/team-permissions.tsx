import DocLayout, { type TocItem } from '@/layouts/doc/layout';
import { Head } from '@inertiajs/react';
import {
    Users, Shield, Lock, UserCheck, Mail, Code2,
    Route, Database, CheckCircle2, Info, Key, AlertTriangle,
} from 'lucide-react';

const toc: TocItem[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'key-features', label: 'Key Features' },
    { id: 'user-management', label: 'User Management' },
    { id: 'roles-permissions', label: 'Roles & Permissions' },
    { id: 'screenshots', label: 'Screenshots' },
    { id: 'routes', label: 'Routes & API' },
    { id: 'data-models', label: 'Data Models' },
    { id: 'dependencies', label: 'Dependencies' },
];

const userStatuses = [
    { label: 'Active', color: 'bg-green-100 text-green-700', desc: 'User has accepted the invitation and is fully operational.' },
    { label: 'Pending', color: 'bg-yellow-100 text-yellow-700', desc: 'Invitation sent but not yet accepted by the user.' },
    { label: 'Expired', color: 'bg-red-100 text-red-700', desc: 'Invitation link has expired. Admin can resend the invitation.' },
    { label: 'Inactive', color: 'bg-gray-100 text-gray-600', desc: 'Account deactivated by an admin. Cannot log in.' },
];

const permissionActions = [
    { action: 'create', color: 'text-green-600', desc: 'Permission to add new records.' },
    { action: 'read', color: 'text-blue-600', desc: 'Permission to view records.' },
    { action: 'update', color: 'text-amber-600', desc: 'Permission to edit existing records.' },
    { action: 'delete', color: 'text-red-600', desc: 'Permission to remove records.' },
];

const userRoutes = [
    { m: 'GET', p: '/users', a: 'index', d: 'List all users (registered, pending, expired)' },
    { m: 'POST', p: '/users', a: 'store', d: 'Invite new user via email' },
    { m: 'PUT', p: '/users/{id}', a: 'update', d: 'Update role, branch, or status' },
    { m: 'DELETE', p: '/users/{id}', a: 'destroy', d: 'Remove user account' },
    { m: 'POST', p: '/users/{id}/resend', a: 'resendInvitation', d: 'Resend invitation email' },
    { m: 'GET', p: '/users/export', a: 'export', d: 'Export users list to CSV' },
];

const roleRoutes = [
    { m: 'GET', p: '/roles', a: 'index', d: 'List all roles with permission count' },
    { m: 'POST', p: '/roles', a: 'store', d: 'Create new role with permissions' },
    { m: 'GET', p: '/roles/{id}', a: 'show', d: 'Get role details and assigned permissions' },
    { m: 'PUT', p: '/roles/{id}', a: 'update', d: 'Update role name and permissions' },
    { m: 'DELETE', p: '/roles/{id}', a: 'destroy', d: 'Delete role' },
    { m: 'POST', p: '/roles/bulk-delete', a: 'bulkDestroy', d: 'Delete multiple roles at once' },
];

const permRoutes = [
    { m: 'GET', p: '/permissions', a: 'index', d: 'List all permissions grouped by resource' },
    { m: 'POST', p: '/permissions', a: 'store', d: 'Create a new permission' },
    { m: 'PUT', p: '/permissions/{id}', a: 'update', d: 'Update permission details' },
    { m: 'DELETE', p: '/permissions/{id}', a: 'destroy', d: 'Delete a permission' },
    { m: 'POST', p: '/permissions/delete-resource', a: 'destroyByResource', d: 'Delete all permissions for a resource' },
];

const models = [
    {
        name: 'User',
        path: 'app/Models/User.php',
        key: 'id',
        fields: 'name, email, title, password, avatar, status (Active/Pending/Inactive/Expired), office_branch_id',
        relations: 'belongsTo(OfficeBranch), belongsToMany(Role) via user_teams, hasMany(Client), hasMany(Task)',
    },
    {
        name: 'Role',
        path: 'app/Models/Role.php',
        key: 'role_id',
        fields: 'role_name, description',
        relations: 'belongsToMany(Permission) via role_permission, hasMany(User)',
    },
    {
        name: 'Permission',
        path: 'app/Models/Permission.php',
        key: 'id',
        fields: 'permission_name, resource, action (create/read/update/delete), display_name, description',
        relations: 'belongsToMany(Role) via role_permission',
    },
];

const components = [
    { name: 'InviteUserModal', path: 'components/team/InviteUserModal.tsx', use: 'Modal form to invite a new user by email and assign role/branch.' },
    { name: 'UserTable', path: 'components/team/UserTable.tsx', use: 'Sortable table with status badges, role, and branch info.' },
    { name: 'UserFilterDropdown', path: 'components/team/UserFilterDropdown.tsx', use: 'Multi-select filter for role, branch, status, and date range.' },
    { name: 'MakeUserInactiveModal', path: 'components/team/MakeUserInactiveModal.tsx', use: 'Deactivation dialog with reassignment of existing records.' },
    { name: 'AddRoleModal', path: 'components/roles/AddRoleModal.tsx', use: 'Create role with inline permission selection by resource.' },
    { name: 'EditRoleModal', path: 'components/roles/EditRoleModal.tsx', use: 'Edit role name and update assigned permissions.' },
    { name: 'ManagePermissionsModal', path: 'components/roles/ManagePermissionsModal.tsx', use: 'CRUD operations for managing the permission registry.' },
    { name: 'RoleTable', path: 'components/roles/RoleTable.tsx', use: 'Roles listing table with permission count and actions.' },
    { name: 'HeaderContent', path: 'components/team/HeaderContent.tsx', use: 'Page header with branch filter, date range, and search.' },
    { name: 'BannerNotification', path: 'components/ui/BannerNotification.tsx', use: 'Top-of-page success/error banner for async operations.' },
];

export default function TeamPermissionsDoc() {
    return (
        <>
            <Head title="Team & Permissions | Docs" />
            <DocLayout toc={toc}>
                <div className="space-y-12 pb-10">

                    {/* Header */}
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Team & Permissions</h1>
                        <p className="mt-2 text-sm text-gray-500 max-w-2xl leading-relaxed">
                            Manage team members, define custom roles, and configure granular permissions
                            to control who can access and modify each part of the CRM.
                        </p>
                    </div>

                    {/* Overview */}
                    <section id="overview" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Overview</h2>
                        <p className="text-sm text-gray-600 leading-relaxed mb-4">
                            The <strong>Team & Permissions</strong> module provides two primary workspaces:
                            <strong> User Management</strong> for inviting and managing team members, and
                            <strong> Roles & Permissions</strong> for defining what each role can do across the CRM.
                        </p>
                        <p className="text-sm text-gray-600 leading-relaxed mb-4">
                            The system uses a standard <strong>Role-Based Access Control (RBAC)</strong> model.
                            Each user is assigned one or more roles, and each role carries a set of permissions
                            grouped by resource (e.g., <code className="text-gray-700">clients</code>,
                            <code className="text-gray-700 ml-1">applications</code>,
                            <code className="text-gray-700 ml-1">partners</code>) and action (create, read, update, delete).
                        </p>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="rounded-xl border border-blue-100 bg-blue-50/30 p-4 text-center">
                                <Users className="h-6 w-6 text-blue-500 mx-auto mb-2" />
                                <h3 className="text-xs font-bold text-blue-700 mb-1">User Management</h3>
                                <p className="text-[11px] text-blue-600 leading-relaxed">Invite, activate, deactivate, and manage all team members.</p>
                            </div>
                            <div className="rounded-xl border border-violet-100 bg-violet-50/30 p-4 text-center">
                                <Shield className="h-6 w-6 text-violet-500 mx-auto mb-2" />
                                <h3 className="text-xs font-bold text-violet-700 mb-1">Roles</h3>
                                <p className="text-[11px] text-violet-600 leading-relaxed">Define named roles (e.g., Admin, Consultant, Branch Manager).</p>
                            </div>
                            <div className="rounded-xl border border-emerald-100 bg-emerald-50/30 p-4 text-center">
                                <Lock className="h-6 w-6 text-emerald-500 mx-auto mb-2" />
                                <h3 className="text-xs font-bold text-emerald-700 mb-1">Permissions</h3>
                                <p className="text-[11px] text-emerald-600 leading-relaxed">Granular CRUD controls per resource, assigned to roles.</p>
                            </div>
                        </div>
                    </section>

                    {/* Key Features */}
                    <section id="key-features" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Key Features</h2>
                        <ul className="space-y-2">
                            {[
                                'Split panel view: Pending/Expired users | Registered users.',
                                'Email invitation system with configurable expiry.',
                                'Resend invitation for expired or pending users.',
                                'User deactivation with record reassignment to another team member.',
                                'Role-based filtering and multi-criteria search on the user list.',
                                'Export full user list to CSV.',
                                'Create and manage custom roles with descriptive names.',
                                'Permission assignment grouped by resource with CRUD checkboxes.',
                                'Bulk delete roles to clean up outdated access configurations.',
                                'Two-factor authentication (2FA) support per user account.',
                            ].map((item) => (
                                <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-green-500" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* User Management */}
                    <section id="user-management" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">User Management</h2>
                        <p className="text-sm text-gray-600 leading-relaxed mb-4">
                            New users are onboarded via email invitation. Admins specify the user's role and branch
                            at invitation time. The invited user receives an email with a time-limited link to set
                            their password and activate their account.
                        </p>

                        <h3 className="text-sm font-semibold text-gray-700 mb-3">User Status Lifecycle</h3>
                        <div className="space-y-2 mb-6">
                            {userStatuses.map((s) => (
                                <div key={s.label} className="flex items-start gap-3 rounded-lg border border-gray-100 p-3">
                                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold shrink-0 ${s.color}`}>
                                        {s.label}
                                    </span>
                                    <p className="text-xs text-gray-500">{s.desc}</p>
                                </div>
                            ))}
                        </div>

                        <div className="rounded-lg border border-amber-200/60 bg-amber-50/50 p-3">
                            <p className="text-xs text-amber-700 flex gap-2">
                                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                                <span>
                                    <strong>Deactivation Warning:</strong> When deactivating a user, the system prompts
                                    the admin to reassign the user's clients, tasks, and appointments to another
                                    active team member to prevent data orphaning.
                                </span>
                            </p>
                        </div>
                    </section>

                    {/* Roles & Permissions */}
                    <section id="roles-permissions" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Roles & Permissions</h2>
                        <p className="text-sm text-gray-600 leading-relaxed mb-4">
                            Roles group together a set of permissions. When a user is assigned a role, they inherit
                            all permissions defined for that role. Permissions are structured by
                            <strong className="mx-1">resource</strong> (the module or data entity) and
                            <strong className="ml-1">action</strong> (what can be done with it).
                        </p>

                        <h3 className="text-sm font-semibold text-gray-700 mb-3">Permission Actions</h3>
                        <div className="grid gap-3 sm:grid-cols-4 mb-6">
                            {permissionActions.map((p) => (
                                <div key={p.action} className="rounded-lg border border-gray-200 p-3 text-center">
                                    <Key className={`h-5 w-5 mx-auto mb-1.5 ${p.color}`} />
                                    <code className={`text-sm font-bold ${p.color}`}>{p.action}</code>
                                    <p className="text-[10px] text-gray-400 mt-1">{p.desc}</p>
                                </div>
                            ))}
                        </div>

                        <div className="rounded-lg border border-gray-200/80 overflow-hidden">
                            <div className="px-4 py-2.5 bg-gray-50/80 border-b border-gray-100">
                                <h3 className="text-xs font-bold text-gray-700">Example: Permission Matrix for "Consultant" Role</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-[11px]">
                                    <thead>
                                        <tr className="border-b border-gray-100 bg-gray-50/50 text-gray-500">
                                            <th className="px-4 py-2 text-left font-semibold">Resource</th>
                                            <th className="px-4 py-2 text-center font-semibold">Create</th>
                                            <th className="px-4 py-2 text-center font-semibold">Read</th>
                                            <th className="px-4 py-2 text-center font-semibold">Update</th>
                                            <th className="px-4 py-2 text-center font-semibold">Delete</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {[
                                            { res: 'clients', c: true, r: true, u: true, d: false },
                                            { res: 'applications', c: true, r: true, u: true, d: false },
                                            { res: 'partners', c: false, r: true, u: false, d: false },
                                            { res: 'team', c: false, r: false, u: false, d: false },
                                            { res: 'roles', c: false, r: false, u: false, d: false },
                                        ].map((row) => (
                                            <tr key={row.res} className="hover:bg-gray-50/50">
                                                <td className="px-4 py-2 font-medium text-gray-700">{row.res}</td>
                                                {[row.c, row.r, row.u, row.d].map((v, i) => (
                                                    <td key={i} className="px-4 py-2 text-center">
                                                        {v
                                                            ? <span className="text-green-500">✓</span>
                                                            : <span className="text-gray-300">—</span>
                                                        }
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>

                    {/* Screenshots */}
                    {/* <section id="screenshots" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Screenshots</h2>
                        <div className="space-y-4">
                            <div>
                                <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wider">Team — User Management</p>
                                <div className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm">
                                    <img src="/Assets/img/features/team-users.png" alt="Team Users" className="w-full" />
                                </div>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wider">Roles & Permissions</p>
                                <div className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm">
                                    <img src="/Assets/img/features/team-roles.png" alt="Roles" className="w-full" />
                                </div>
                            </div>
                        </div>
                    </section> */}

                    {/* Routes */}
                    <section id="routes" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Routes & API</h2>
                        <div className="space-y-6">
                            {[
                                { label: 'User Routes — Controller: UserTeamController', color: 'text-blue-600', data: userRoutes },
                                { label: 'Role Routes — Controller: RolesController', color: 'text-violet-600', data: roleRoutes },
                                { label: 'Permission Routes — Controller: PermissionController', color: 'text-emerald-600', data: permRoutes },
                            ].map((group) => (
                                <div key={group.label}>
                                    <h3 className={`text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2 ${group.color}`}>
                                        <Route className="h-3 w-3" /> {group.label}
                                    </h3>
                                    <div className="overflow-hidden rounded-lg border border-gray-200/80 bg-white">
                                        <table className="w-full text-[11px]">
                                            <thead>
                                                <tr className="border-b border-gray-100 bg-gray-50/50 text-gray-500">
                                                    <th className="px-4 py-2 text-left font-semibold">Method</th>
                                                    <th className="px-4 py-2 text-left font-semibold">Endpoint</th>
                                                    <th className="px-4 py-2 text-left font-semibold">Action</th>
                                                    <th className="px-4 py-2 text-left font-semibold hidden sm:table-cell">Description</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50">
                                                {group.data.map((row) => (
                                                    <tr key={row.p + row.m} className="hover:bg-gray-50/50 transition-colors">
                                                        <td className="px-4 py-2 font-bold text-gray-400">{row.m}</td>
                                                        <td className="px-4 py-2"><code className="text-[#6363AE]">{row.p}</code></td>
                                                        <td className="px-4 py-2 text-gray-500 italic">{row.a}</td>
                                                        <td className="px-4 py-2 text-gray-400 hidden sm:table-cell">{row.d}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Data Models */}
                    <section id="data-models" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Data Models</h2>
                        <div className="space-y-4">
                            {models.map((model) => (
                                <div key={model.name} className="rounded-lg border border-gray-200/80 bg-white overflow-hidden">
                                    <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50/80 border-b border-gray-100">
                                        <Database className="h-3.5 w-3.5 text-[#6363AE]" />
                                        <h3 className="text-xs font-bold text-gray-800">{model.name}</h3>
                                        <span className="ml-auto text-[10px] text-gray-400 font-mono">{model.path}</span>
                                    </div>
                                    <div className="p-4 space-y-2">
                                        <div className="flex gap-2 text-[11px]">
                                            <span className="font-semibold text-gray-500 shrink-0">Primary Key:</span>
                                            <code className="text-[#6363AE]">{model.key}</code>
                                        </div>
                                        <div className="flex gap-2 text-[11px]">
                                            <span className="font-semibold text-gray-500 shrink-0">Key Fields:</span>
                                            <span className="text-gray-600">{model.fields}</span>
                                        </div>
                                        <div className="flex gap-2 text-[11px]">
                                            <span className="font-semibold text-gray-500 shrink-0">Relationships:</span>
                                            <span className="text-gray-600">{model.relations}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 rounded-lg border border-blue-200/60 bg-blue-50/50 p-3">
                            <p className="text-xs text-blue-700">
                                <strong>Pivot Tables:</strong>{' '}
                                <code className="text-blue-900">user_teams</code> links users to roles,
                                and <code className="text-blue-900">role_permission</code> links roles to permissions.
                                Both use composite foreign keys.
                            </p>
                        </div>
                    </section>

                    {/* Dependencies */}
                    <section id="dependencies" className="scroll-mt-20">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Dependencies</h2>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {components.map((comp) => (
                                <div key={comp.name} className="p-3 rounded-lg border border-gray-200 bg-white">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Code2 className="h-3.5 w-3.5 text-indigo-500" />
                                        <h4 className="text-xs font-bold text-gray-800">{comp.name}</h4>
                                    </div>
                                    <p className="text-[10px] text-gray-400 mb-1.5 font-mono truncate" title={comp.path}>{comp.path}</p>
                                    <p className="text-[11px] text-gray-600 leading-relaxed">{comp.use}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 p-4 rounded-xl border border-amber-200 bg-amber-50/50">
                            <p className="text-xs text-amber-800 leading-relaxed flex gap-2">
                                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                                <span>
                                    <strong>Authentication Backend:</strong> User authentication is handled by
                                    <code className="text-amber-900 mx-1">Laravel Fortify</code>. Invitation tokens,
                                    password reset, and two-factor authentication flows are all managed by Fortify
                                    with custom views rendered via Inertia.js.
                                </span>
                            </p>
                        </div>
                    </section>

                </div>
            </DocLayout>
        </>
    );
}
