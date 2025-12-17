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
    MessageSquare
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
    const [newApplication, setNewApplication] = React.useState({
        workflow: '',
        product: '',
        partner: '',
        salesForecast: '',
        status: 'In Progress' as Application['status'],
        startedDate: '',
    });
    
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Applications" />

            <div className="flex flex-col h-full bg-white p-6">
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
                <div className="flex items-center gap-4 mb-4">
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

                    <div className="relative ml-auto">
                        <Button 
                            className="gap-2"
                            onClick={() => setShowWorkflowDropdown(!showWorkflowDropdown)}
                        >
                            <Plus className="h-4 w-4" />
                            New Application
                        </Button>
                        
                        {showWorkflowDropdown && (
                            <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg border shadow-lg z-50">
                                <div className="p-2">
                                    <div className="relative mb-2">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                        <Input
                                            placeholder="Type name or username"
                                            className="pl-10"
                                        />
                                    </div>
                                    <div className="text-xs text-gray-500 mb-2 px-2">Showing 6 of 60 results</div>
                                    <div className="max-h-64 overflow-y-auto">
                                        {workflowOptions.map((workflow, index) => (
                                            <button
                                                key={index}
                                                className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded text-sm"
                                                onClick={() => {
                                                    // Handle workflow selection
                                                    setShowWorkflowDropdown(false);
                                                }}
                                            >
                                                {workflow}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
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
                                    <TableCell>
                                        <Badge variant={getStatusBadgeVariant(application.status)}>
                                            {application.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm">{application.startedDate}</div>
                                    </TableCell>
                                    <TableCell>
                                        <Button variant="ghost" size="icon">
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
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
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Add New Application</DialogTitle>
                        <DialogDescription>
                            Fill in the application details below.
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="workflow">Workflow</Label>
                                <Input
                                    id="workflow"
                                    placeholder="Enter workflow"
                                    value={newApplication.workflow}
                                    onChange={(e) => setNewApplication({ ...newApplication, workflow: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="product">Product</Label>
                                <Input
                                    id="product"
                                    placeholder="Enter product"
                                    value={newApplication.product}
                                    onChange={(e) => setNewApplication({ ...newApplication, product: e.target.value })}
                                />
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="partner">Partner</Label>
                                <Input
                                    id="partner"
                                    placeholder="Enter partner"
                                    value={newApplication.partner}
                                    onChange={(e) => setNewApplication({ ...newApplication, partner: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="salesForecast">Sales Forecast</Label>
                                <Input
                                    id="salesForecast"
                                    placeholder="Enter sales forecast"
                                    value={newApplication.salesForecast}
                                    onChange={(e) => setNewApplication({ ...newApplication, salesForecast: e.target.value })}
                                />
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="status">Status</Label>
                                <Select
                                    value={newApplication.status}
                                    onValueChange={(value) => setNewApplication({ ...newApplication, status: value as Application['status'] })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="In Progress">In Progress</SelectItem>
                                        <SelectItem value="At halt">At halt</SelectItem>
                                        <SelectItem value="Discontinued">Discontinued</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="startedDate">Started Date</Label>
                                <Input
                                    id="startedDate"
                                    placeholder="DD-MM-YYYY"
                                    value={newApplication.startedDate}
                                    onChange={(e) => setNewApplication({ ...newApplication, startedDate: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex justify-end gap-2">
                        <Button
                            variant="outline"
                            onClick={() => {
                                setShowModal(false);
                                setNewApplication({
                                    workflow: '',
                                    product: '',
                                    partner: '',
                                    salesForecast: '',
                                    status: 'In Progress',
                                    startedDate: '',
                                });
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={() => {
                                // Handle save
                                console.log('Save:', newApplication);
                                setShowModal(false);
                                setNewApplication({
                                    workflow: '',
                                    product: '',
                                    partner: '',
                                    salesForecast: '',
                                    status: 'In Progress',
                                    startedDate: '',
                                });
                            }}
                        >
                            Save Application
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
