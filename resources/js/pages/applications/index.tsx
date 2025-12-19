import React from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { 
    ChevronDown, 
    Filter, 
    Plus, 
    Search, 
    MoreHorizontal, 
    ArrowUpDown, 
    ChevronLeft, 
    ChevronRight,
    FileText,
    MessageSquare,
    Edit,
    Trash2
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Applications',
        href: '/applications',
    },
];

interface Application {
    id: string;
    workflow: string;
    product: string;
    partner: string;
    salesForecast: string;
    status: 'In Progress' | 'At halt' | 'Discontinued';
    startedDate: string;
}

const applications: Application[] = [
    {
        id: '1',
        workflow: 'Visa Service',
        product: 'Student Visa(Subclass 500)',
        partner: 'Depart. of home affairs Doha',
        salesForecast: '0.00AUD',
        status: 'In Progress',
        startedDate: '24-09-023',
    },
    {
        id: '2',
        workflow: 'Visa Service',
        product: 'Student Visa(Subclass 500)',
        partner: 'Depart. of home affairs Branch',
        salesForecast: '0.00AUD',
        status: 'At halt',
        startedDate: '24-09-023',
    },
    {
        id: '3',
        workflow: 'Visa Service',
        product: 'Student Visa(Subclass 500)',
        partner: 'Depart. of home affairs Branch',
        salesForecast: '0.00AUD',
        status: 'Discontinued',
        startedDate: '24-09-023',
    },
    {
        id: '4',
        workflow: 'Visa Service',
        product: 'Student Visa(Subclass 500)',
        partner: 'Depart. of home affairs Branch',
        salesForecast: '0.00AUD',
        status: 'In Progress',
        startedDate: '24-09-023',
    },
];

const workflowOptions = [
    'Visa Service',
    'Australian Education',
    'US Service',
    'Accomodation',
    'Insurance Service',
    'Workflow name',
];

const getStatusBadgeVariant = (status: Application['status']) => {
    switch (status) {
        case 'In Progress':
            return 'success';
        case 'At halt':
            return 'warning';
        case 'Discontinued':
            return 'destructive';
        default:
            return 'default';
    }
};

export default function ApplicationsIndexPage() {
    const [showWorkflowDropdown, setShowWorkflowDropdown] = React.useState(false);
    const [searchQuery, setSearchQuery] = React.useState('');
    const [showModal, setShowModal] = React.useState(false);
    const [editingId, setEditingId] = React.useState<string | null>(null);
    const [newApplication, setNewApplication] = React.useState({
        workflow: '',
        product: '',
        partner: '',
        salesForecast: '',
        status: 'In Progress' as Application['status'],
        startedDate: '',
    });
    
    const handleEdit = (application: Application) => {
        setEditingId(application.id);
        setNewApplication({
            workflow: application.workflow,
            product: application.product,
            partner: application.partner,
            salesForecast: application.salesForecast,
            status: application.status,
            startedDate: application.startedDate,
        });
        setShowModal(true);
    };
    
    const handleCloseModal = () => {
        setShowModal(false);
        setEditingId(null);
        setNewApplication({
            workflow: '',
            product: '',
            partner: '',
            salesForecast: '',
            status: 'In Progress',
            startedDate: '',
        });
    };
    
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Applications" />

            <div className="flex flex-col h-full p-6 ">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <FileText className="h-5 w-5 text-primary" />
                        <h1 className="text-2xl font-semibold text-gray-900">Applications</h1>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <Select defaultValue="kathmandu">
                            <SelectTrigger className="w-40">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="kathmandu">Branch: Kathmandu</SelectItem>
                                <SelectItem value="pokhara">Branch: Pokhara</SelectItem>
                            </SelectContent>
                        </Select>
                        
                        <Select>
                            <SelectTrigger className="w-32">
                                <SelectValue placeholder="Date" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="today">Today</SelectItem>
                                <SelectItem value="week">This Week</SelectItem>
                                <SelectItem value="month">This Month</SelectItem>
                            </SelectContent>
                        </Select>
                        
                        <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {/* Filters and Actions */}
                <div className="py-4 border-b">
                    <div className="flex items-center gap-4 mb-4 ">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <Input
                                placeholder="Search Particular"
                                className="pl-10"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <Button variant="outline" className="gap-2">
                            <Filter className="h-4 w-4" />
                            Saved Filters
                        </Button>
                        
                        <Button variant="outline" className="gap-2">
                            <Filter className="h-4 w-4" />
                            Add New Filters
                            <ChevronDown className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                <div className="relative py-6 items-start">
                    <Button 
                        className="gap-2"
                        onClick={() => setShowModal(true)}
                    >
                        <Plus className="h-4 w-4" />
                        New Application
                    </Button>
                </div>

                {/* Table */}
                <div className="flex-1 overflow-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-50">
                                <TableHead className="w-12">
                                    <Checkbox />
                                </TableHead>
                                <TableHead>
                                    <div className="flex items-center gap-2">
                                        Workflow <ArrowUpDown className="h-4 w-4" />
                                    </div>
                                </TableHead>
                                <TableHead>
                                    <div className="flex items-center gap-2">
                                        Product <ArrowUpDown className="h-4 w-4" />
                                    </div>
                                </TableHead>
                                <TableHead>
                                    <div className="flex items-center gap-2">
                                        Partner <ArrowUpDown className="h-4 w-4" />
                                    </div>
                                </TableHead>
                                <TableHead>
                                    <div className="flex items-center gap-2">
                                        Sales Forecast <ArrowUpDown className="h-4 w-4" />
                                    </div>
                                </TableHead>
                                <TableHead>
                                    <div className="flex items-center gap-2">
                                        Status <ArrowUpDown className="h-4 w-4" />
                                    </div>
                                </TableHead>
                                <TableHead>
                                    <div className="flex items-center gap-2">
                                        Started Date <ArrowUpDown className="h-4 w-4" />
                                    </div>
                                </TableHead>
                                <TableHead className="w-12"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {applications.map((application) => (
                                <TableRow key={application.id} className="hover:bg-gray-50">
                                    <TableCell>
                                        <Checkbox />
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <MessageSquare className="h-4 w-4 text-gray-400" />
                                            <span className="text-sm">{application.workflow}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm">{application.product}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm">{application.partner}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm">{application.salesForecast}</div>
                                    </TableCell>
                                    <TableCell className={`
                                        ${application.status === 'In Progress' ? 'bg-green-300' : ''}
                                        ${application.status === 'At halt' ? 'bg-yellow-300' : ''}
                                        ${application.status === 'Discontinued' ? 'bg-red-300' : ''}
                                    `}>
                                        <Select
                                            value={application.status}
                                            onValueChange={(value) => {
                                                console.log('Update status:', application.id, value);
                                                // Handle status update here
                                            }}
                                        >
                                            <SelectTrigger className="h-8 w-full border-none shadow-none focus:ring-0 bg-transparent">
                                                {application.status}
                                            </SelectTrigger>
                                            <SelectContent className="rounded-none">
                                                <SelectItem value="In Progress" className="bg-green-300 rounded-none">
                                                    In Progress
                                                </SelectItem>
                                                <SelectItem value="At halt" className="bg-yellow-300 rounded-none">
                                                    At halt
                                                </SelectItem>
                                                <SelectItem value="Discontinued" className="bg-red-300 rounded-none">
                                                    Discontinued
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm">{application.startedDate}</div>
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => handleEdit(application)}>
                                                    <Edit className="h-4 w-4 mr-2" />
                                                    Edit
                                                </DropdownMenuItem>
                                                <DropdownMenuItem className="text-red-600">
                                                    <Trash2 className="h-4 w-4 mr-2" />
                                                    Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                            
                            
                        </TableBody>
                    </Table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-4 py-4 border-t mt-4">
                    <div className="text-sm text-gray-500">
                        Showing <span className="font-medium">1</span> to <span className="font-medium">{applications.length}</span> of{' '}
                        <span className="font-medium">60</span> applications
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" className="gap-2">
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                        </Button>
                        
                        <div className="flex items-center gap-1">
                            <Button variant="default" size="sm">1</Button>
                            <Button variant="ghost" size="sm">2</Button>
                            <Button variant="ghost" size="sm">3</Button>
                            <span className="px-2 text-gray-500">...</span>
                            <Button variant="ghost" size="sm">8</Button>
                            <Button variant="ghost" size="sm">9</Button>
                            <Button variant="ghost" size="sm">10</Button>
                        </div>
                        
                        <Button variant="ghost" className="gap-2">
                            Next
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>

            {/* Add Application Modal */}
            <Dialog open={showModal} onOpenChange={setShowModal}>
                <DialogContent className="max-w-7xl w-full max-h-[95vh] p-0 overflow-hidden from-slate-50 via-blue-50/30 to-purple-50/20 backdrop-blur-xl border-0 shadow-2xl">
                    <div className="h-full max-h-[95vh] overflow-y-auto px-8 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
                        <DialogHeader className="border-b border-gray-200/50 pb-6 mb-8 bg-white/60 backdrop-blur-sm -mx-8 mt-0 px-10 pt-8 rounded-t-2xl">
                            <div className="flex items-center gap-4">
                                <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-500/40">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-md">
                                        <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.89 22 5.99 22H18C19.1 22 20 21.1 20 20V8L14 2ZM16 18H8V16H16V18ZM16 14H8V12H16V14ZM13 9V3.5L18.5 9H13Z" fill="white"/>
                                    </svg>
                                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                        <Plus className="h-3.5 w-3.5 text-white" />
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent">
                                        {editingId ? 'Edit Application' : 'Add New Application'}
                                    </DialogTitle>
                                    <DialogDescription className="text-gray-600 mt-2 text-base font-medium">
                                        {editingId ? 'Update the application details below' : 'Create a comprehensive application with all essential details'}
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>
                        
                        <div className="grid grid-cols-1 gap-6 py-6">
                            {/* Workflow Information Section */}
                            <div className="space-y-5 bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border-2 border-blue-100/50 hover:shadow-2xl hover:border-blue-200/70 transition-all duration-300">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-1.5 h-8 bg-gradient-to-b from-blue-500 to-blue-700 rounded-full shadow-lg shadow-blue-500/50"></div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" fill="white"/>
                                                <path d="M22 6L12 13L2 6" fill="white" fillOpacity="0.7"/>
                                            </svg>
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900">Workflow Information</h3>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <Label htmlFor="workflow" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                            <span className="text-red-500">*</span> Workflow
                                        </Label>
                                        <Select
                                            value={newApplication.workflow}
                                            onValueChange={(value) => setNewApplication({ ...newApplication, workflow: value })}
                                        >
                                            <SelectTrigger id="workflow" className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl">
                                                <SelectValue placeholder="Select workflow" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {workflowOptions.map((workflow, index) => (
                                                    <SelectItem key={index} value={workflow}>{workflow}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-3">
                                        <Label htmlFor="product" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                            <span className="text-red-500">*</span> Product
                                        </Label>
                                        <Input 
                                            id="product" 
                                            placeholder="Enter product name" 
                                            value={newApplication.product}
                                            onChange={(e) => setNewApplication({ ...newApplication, product: e.target.value })}
                                            className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all rounded-xl" 
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Partner & Financial Section */}
                            <div className="space-y-5 bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border-2 border-purple-100/50 hover:shadow-2xl hover:border-purple-200/70 transition-all duration-300">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-1.5 h-8 bg-gradient-to-b from-purple-500 to-purple-700 rounded-full shadow-lg shadow-purple-500/50"></div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg">
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M16 11C17.66 11 18.99 9.66 18.99 8C18.99 6.34 17.66 5 16 5C14.34 5 13 6.34 13 8C13 9.66 14.34 11 16 11ZM8 11C9.66 11 10.99 9.66 10.99 8C10.99 6.34 9.66 5 8 5C6.34 5 5 6.34 5 8C5 9.66 6.34 11 8 11ZM8 13C5.67 13 1 14.17 1 16.5V19H15V16.5C15 14.17 10.33 13 8 13ZM16 13C15.71 13 15.38 13.02 15.03 13.05C16.19 13.89 17 15.02 17 16.5V19H23V16.5C23 14.17 18.33 13 16 13Z" fill="white"/>
                                            </svg>
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900">Partner & Financial</h3>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <Label htmlFor="partner" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                            <span className="text-red-500">*</span> Partner
                                        </Label>
                                        <Input 
                                            id="partner" 
                                            placeholder="Enter partner name" 
                                            value={newApplication.partner}
                                            onChange={(e) => setNewApplication({ ...newApplication, partner: e.target.value })}
                                            className="h-12 border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all rounded-xl" 
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <Label htmlFor="salesForecast" className="text-sm flex items-center font-semibold text-gray-700">Sales Forecast</Label>
                                        <Input 
                                            id="salesForecast" 
                                            placeholder="0.00AUD" 
                                            value={newApplication.salesForecast}
                                            onChange={(e) => setNewApplication({ ...newApplication, salesForecast: e.target.value })}
                                            className="h-12 border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all rounded-xl" 
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Status & Timeline Section */}
                            <div className="space-y-5 bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border-2 border-green-100/50 hover:shadow-2xl hover:border-green-200/70 transition-all duration-300">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-1.5 h-8 bg-gradient-to-b from-green-500 to-green-700 rounded-full shadow-lg shadow-green-500/50"></div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg">
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20ZM12.5 7H11V13L16.25 16.15L17 14.92L12.5 12.25V7Z" fill="white"/>
                                            </svg>
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900">Status & Timeline</h3>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <Label htmlFor="status" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                            <span className="text-red-500">*</span> Status
                                        </Label>
                                        <Select
                                            value={newApplication.status}
                                            onValueChange={(value) => setNewApplication({ ...newApplication, status: value as Application['status'] })}
                                        >
                                            <SelectTrigger id="status" className="h-12 border-2 border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-200 rounded-xl">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="In Progress">In Progress</SelectItem>
                                                <SelectItem value="At halt">At halt</SelectItem>
                                                <SelectItem value="Discontinued">Discontinued</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-3">
                                        <Label htmlFor="startedDate" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                            <span className="text-red-500">*</span> Started Date
                                        </Label>
                                        <Input 
                                            id="startedDate" 
                                            placeholder="DD-MM-YYYY" 
                                            value={newApplication.startedDate}
                                            onChange={(e) => setNewApplication({ ...newApplication, startedDate: e.target.value })}
                                            className="h-12 border-2 border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all rounded-xl" 
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-between items-center gap-4 pt-8 mt-8 border-t-2 border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50/30 -mx-8 px-10 py-6 rounded-b-2xl backdrop-blur-sm sticky bottom-0">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                <p className="text-sm font-medium text-gray-600">Fields marked with <span className="text-red-500 font-bold">*</span> are required</p>
                            </div>
                            <div className="flex gap-4">
                                <Button 
                                    variant="outline"
                                    onClick={handleCloseModal}
                                    className="px-8 h-12 border-2 border-gray-300 hover:border-gray-400 hover:bg-gray-100 rounded-xl font-semibold transition-all duration-200"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={() => {
                                        // Handle save/update
                                        if (editingId) {
                                            console.log('Update:', editingId, newApplication);
                                        } else {
                                            console.log('Save:', newApplication);
                                        }
                                        handleCloseModal();
                                    }}
                                    className="bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 hover:from-blue-700 hover:via-blue-800 hover:to-blue-900 px-10 h-12 shadow-xl shadow-blue-500/40 hover:shadow-2xl hover:shadow-blue-600/50 rounded-xl font-bold text-base transition-all duration-300 transform hover:scale-105"
                                >
                                    <Plus className="h-5 w-5 mr-2" />
                                    {editingId ? 'Update Application' : 'Save Application'}
                                </Button>
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
