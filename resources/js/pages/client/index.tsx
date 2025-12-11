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
import { ChevronDown, Filter, Plus, Search, Mail, MoreHorizontal, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';

interface Client {
    id: string;
    name: string;
    email: string;
    addedFrom: string;
    tags: string[];
    internalId: string;
    clientId: string;
    phoneNo: string;
    clientPortal: 'Deactivated' | 'Active';
    assignee: {
        name: string;
        company: string;
        avatar?: string;
    };
    followers: {
        count: number;
        avatars: string[];
    };
    status: {
        colors: string[];
        count: number;
    };
    application: number;
    lastUpdated: string;
    avatar?: string;
    applications?: Application[];
    isExpanded?: boolean;
}

interface Application {
    id: string;
    name: string;
    workflow: string;
    currentState: string;
    salesForecast: string;
    status: 'Completed' | 'In Progress' | 'Pending';
    date: string;
    lastUpdated: string;
}

const clients: Client[] = [
    {
        id: '1',
        name: 'Nisha Girl Puri',
        email: 'rajaswarnakar@gmail.com',
        addedFrom: 'System',
        tags: ['Label', 'Label'],
        internalId: 'ID296',
        clientId: '-',
        phoneNo: '+977 9746563063',
        clientPortal: 'Deactivated',
        assignee: {
            name: 'Terry Torff',
            company: 'Interlace Studies pty'
        },
        followers: {
            count: 5,
            avatars: ['/avatars/1.jpg', '/avatars/2.jpg', '/avatars/3.jpg']
        },
        status: {
            colors: ['green', 'orange', 'red', 'yellow'],
            count: 10
        },
        application: 2,
        lastUpdated: '24-09-023',
        applications: [
            {
                id: 'app1',
                name: 'Student Visa/Subclass 500) Depart. of home affairs(ional)',
                workflow: 'Visa Service',
                currentState: 'Visa decision',
                salesForecast: '0.00AUD',
                status: 'Completed',
                date: '24-09-023',
                lastUpdated: '24-09-0'
            },
            {
                id: 'app1b',
                name: 'Work Permit Application',
                workflow: 'Work Visa',
                currentState: 'Document Review',
                salesForecast: '2,500.00AUD',
                status: 'In Progress',
                date: '15-10-023',
                lastUpdated: '20-10-023'
            }
        ]
    },
    {
        id: '2',
        name: 'Fallyn Carder',
        email: 'tclarki@hotmail.com',
        addedFrom: 'System',
        tags: ['Label', 'Label'],
        internalId: 'ID296',
        clientId: '-',
        phoneNo: '+977 9746563063',
        clientPortal: 'Deactivated',
        assignee: {
            name: 'Pave Westover',
            company: 'Interlace Studies pty'
        },
        followers: {
            count: 5,
            avatars: ['/avatars/1.jpg', '/avatars/2.jpg', '/avatars/3.jpg']
        },
        status: {
            colors: ['green', 'orange', 'red'],
            count: 10
        },
        application: 2,
        lastUpdated: '24-09-023',
        applications: [
            {
                id: 'app2a',
                name: 'Tourist Visa Extension',
                workflow: 'Visa Extension',
                currentState: 'Processing',
                salesForecast: '1,200.00AUD',
                status: 'In Progress',
                date: '18-09-023',
                lastUpdated: '22-09-023'
            }
        ]
    },
    {
        id: '3',
        name: 'Leo Septimus',
        email: 'cgeorge@icloud.com',
        addedFrom: 'System',
        tags: ['Label', 'Label'],
        internalId: 'ID296',
        clientId: '-',
        phoneNo: '+977 9746563063',
        clientPortal: 'Deactivated',
        assignee: {
            name: 'Jaydon Mango',
            company: 'Interlace Studies pty'
        },
        followers: {
            count: 3,
            avatars: ['/avatars/1.jpg', '/avatars/2.jpg', '/avatars/3.jpg']
        },
        status: {
            colors: ['green', 'orange', 'red'],
            count: 10
        },
        application: 2,
        lastUpdated: '24-09-023',
        applications: [
            {
                id: 'app3a',
                name: 'Business Investment Visa',
                workflow: 'Investment Visa',
                currentState: 'Initial Assessment',
                salesForecast: '15,000.00AUD',
                status: 'Pending',
                date: '05-10-023',
                lastUpdated: '10-10-023'
            },
            {
                id: 'app3b',
                name: 'Family Reunion Visa',
                workflow: 'Family Visa',
                currentState: 'Documentation',
                salesForecast: '3,500.00AUD',
                status: 'In Progress',
                date: '12-10-023',
                lastUpdated: '18-10-023'
            }
        ]
    },
    {
        id: '4',
        name: 'Cooper Aminoff',
        email: 'khernandez@gmail.com',
        addedFrom: 'System',
        tags: ['Label'],
        internalId: 'ID296',
        clientId: '-',
        phoneNo: '+977 9746563063',
        clientPortal: 'Deactivated',
        assignee: {
            name: 'Maria Donin',
            company: 'Interlace Studies pty'
        },
        followers: {
            count: 5,
            avatars: ['/avatars/1.jpg', '/avatars/2.jpg', '/avatars/3.jpg']
        },
        status: {
            colors: ['green', 'orange', 'red', 'yellow'],
            count: 10
        },
        application: 2,
        lastUpdated: '24-09-023',
        applications: [
            {
                id: 'app4a',
                name: 'Skilled Migration Visa',
                workflow: 'Skilled Migration',
                currentState: 'Skills Assessment',
                salesForecast: '8,500.00AUD',
                status: 'In Progress',
                date: '28-09-023',
                lastUpdated: '02-10-023'
            }
        ]
    },
    {
        id: '5',
        name: 'Alena Press',
        email: 'crobinson@yahoo.com',
        addedFrom: 'System',
        tags: ['Label'],
        internalId: 'ID296',
        clientId: '-',
        phoneNo: '+977 9746563063',
        clientPortal: 'Deactivated',
        assignee: {
            name: 'Cheyenne Workman',
            company: 'Interlace Studies pty'
        },
        followers: {
            count: 5,
            avatars: ['/avatars/1.jpg', '/avatars/2.jpg', '/avatars/3.jpg']
        },
        status: {
            colors: ['green', 'orange', 'red'],
            count: 10
        },
        application: 2,
        lastUpdated: '24-09-023',
        applications: [
            {
                id: 'app5a',
                name: 'Partner Visa Application',
                workflow: 'Partner Visa',
                currentState: 'Relationship Evidence',
                salesForecast: '7,200.00AUD',
                status: 'In Progress',
                date: '14-09-023',
                lastUpdated: '20-09-023'
            },
            {
                id: 'app5b',
                name: 'Citizenship Application',
                workflow: 'Citizenship',
                currentState: 'Interview Preparation',
                salesForecast: '1,800.00AUD',
                status: 'Pending',
                date: '01-10-023',
                lastUpdated: '05-10-023'
            }
        ]
    },
    {
        id: '6',
        name: 'Anika Mango',
        email: 'nsencher@yahoo.com',
        addedFrom: 'System',
        tags: ['Label', 'Label'],
        internalId: 'ID296',
        clientId: '-',
        phoneNo: '+977 9746563063',
        clientPortal: 'Deactivated',
        assignee: {
            name: 'Makenna Vetrovs',
            company: 'Interlace Studies pty'
        },
        followers: {
            count: 5,
            avatars: ['/avatars/1.jpg', '/avatars/2.jpg', '/avatars/3.jpg']
        },
        status: {
            colors: ['green', 'orange', 'red', 'yellow'],
            count: 10
        },
        application: 2,
        lastUpdated: '24-09-023',
        applications: [
            {
                id: 'app1',
                name: 'Student Visa/Subclass 500) Depart. of home affairs(ional)',
                workflow: 'Visa Service',
                currentState: 'Visa decision',
                salesForecast: '0.00AUD',
                status: 'Completed',
                date: '24-09-023',
                lastUpdated: '24-09-0'
            },
            {
                id: 'app1b',
                name: 'Work Visa Application',
                workflow: 'Employment Service',
                currentState: 'Document Review',
                salesForecast: '2,500.00AUD',
                status: 'In Progress',
                date: '20-09-023',
                lastUpdated: '23-09-0'
            }
        ]
    },
];

export default function ClientIndexPage() {
    const [expandedClientId, setExpandedClientId] = React.useState<string | null>('6'); // Initialize with client 6 expanded

    const toggleClientExpansion = (clientId: string) => {
        // If clicking the already expanded client, close it. Otherwise, open the new one
        setExpandedClientId(expandedClientId === clientId ? null : clientId);
    };

    return (
        <AppLayout breadcrumbs={[]}>
            <Head title="Clients" />

            <div className="flex flex-col h-full  bg-gray-200 ">
                {/* Header */}
                <div className="flex items-center justify-between p-6 rounded-lg my-2 mt-8 bg-white">
                    <div className="flex items-center gap-2">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M13.5 4.50004C13.5 6.52508 11.8584 8.16671 9.83333 8.16671C7.80829 8.16671 6.16667 6.52508 6.16667 4.50004C6.16667 2.475 7.80829 0.833374 9.83333 0.833374C11.8584 0.833374 13.5 2.475 13.5 4.50004Z" fill="#6363AE"/>
                            <path d="M13.205 11.3776C12.7714 11.3828 12.3672 11.3987 12.0149 11.446C11.4256 11.5253 10.7806 11.7146 10.2476 12.2476C9.71461 12.7806 9.52524 13.4256 9.44601 14.0149C9.37481 14.5445 9.3749 15.1916 9.37501 15.8796V16.0372C9.3749 16.7252 9.37481 17.3722 9.44601 17.9018C9.5016 18.3153 9.61144 18.7563 9.85617 19.1667L9.83333 19.1667C2.5 19.1667 2.5 17.3199 2.5 15.0417C2.5 12.7635 5.78325 10.9167 9.83333 10.9167C11.049 10.9167 12.1956 11.0831 13.205 11.3776Z" fill="#6363AE"/>
                            <path fillRule="evenodd" clipRule="evenodd" d="M11.2199 18.6969C11.6897 19.1667 12.4459 19.1667 13.9583 19.1667C15.4708 19.1667 16.227 19.1667 16.6968 18.6969C17.1667 18.227 17.1667 17.4708 17.1667 15.9584C17.1667 14.446 17.1667 13.6897 16.6968 13.2199C16.227 12.75 15.4708 12.75 13.9583 12.75C12.4459 12.75 11.6897 12.75 11.2199 13.2199C10.75 13.6897 10.75 14.446 10.75 15.9584C10.75 17.4708 10.75 18.227 11.2199 18.6969ZM15.7624 14.5108C15.9712 14.7196 15.9712 15.0582 15.7624 15.267L13.6235 17.4059C13.4147 17.6147 13.0761 17.6147 12.8673 17.4059L12.1543 16.693C11.9455 16.4841 11.9455 16.1456 12.1543 15.9367C12.3631 15.7279 12.7017 15.7279 12.9105 15.9367L13.2454 16.2716L15.0062 14.5108C15.215 14.302 15.5535 14.302 15.7624 14.5108Z" fill="#6363AE"/>
                        </svg>
                        <h1 className="text-lg font-semibold text-gray-900">Clients</h1>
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
                            <SelectTrigger className="w-28">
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

                {/* Filters and Search */}
                <div className="bg-white rounded-lg p-3">
                    <div className="flex items-center gap-4 p-6 bg-gray-50 border-b rounded-t-lg">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <Input
                                placeholder="Search Particular"
                                className="pl-10 bg-white"
                            />
                        </div>
                        
                        <Button variant="outline" className="gap-2">
                            <Filter className="h-4 w-4" />
                            Saved Filters
                        </Button>
                        
                        <Button variant="outline" className="gap-2">
                            <Plus className="h-4 w-4" />
                            Add New Filters
                            <ChevronDown className="h-4 w-4" />
                        </Button>
                    </div>

                    {/* Prospects Button and Tabs */}
                    <div className="flex items-center justify-between px-6 py-4">
                        <Button className="bg-blue-600 hover:bg-blue-700">
                            <Plus className="h-4 w-4 mr-2" />
                            Prospects
                        </Button>
                        
                        <div className="flex items-center gap-6">
                            <span className="text-sm text-gray-600">Prospects(18)</span>
                            <span className="text-sm font-medium text-green-600 border-b-2 border-green-600 pb-1">Clients(10)</span>
                            <span className="text-sm text-gray-600">Archived(0)</span>
                        </div>
                    </div>

                    {/* Main Table */}
                    <div className="flex-1 mx-6 overflow-x-auto bg-white rounded-b-lg px-9" style={{scrollbarWidth: 'thin'}}>
                        <div className="inline-block min-w-fit">
                            <Table className="min-w-[3000px] w-[3000px] table-fixed">
                            <TableHeader>
                                <TableRow className="bg-gray-50 ">
                                    <TableHead className="w-12 px-4">
                                        <div className="flex items-center justify-center">
                                            <Checkbox />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-[280px] px-4">
                                        <div className="flex items-center gap-2">
                                            Name <ArrowUpDown className="h-4 w-4" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-[250px] px-4">
                                        <div className="flex items-center gap-2">
                                            Email <ArrowUpDown className="h-4 w-4" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-[200px] px-4">
                                        <div className="flex items-center gap-2">
                                            Added from <ArrowUpDown className="h-4 w-4" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-[180px] px-4">
                                        <div className="flex items-center gap-2">
                                            Tags <ArrowUpDown className="h-4 w-4" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-[150px] px-6">
                                        <div className="flex items-center gap-2">
                                            Internal ID <ArrowUpDown className="h-4 w-4" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-[150px] px-6">
                                        <div className="flex items-center gap-2">
                                            Client ID <ArrowUpDown className="h-4 w-4" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-40 px-4">
                                        <div className="flex items-center gap-2">
                                            Phone no <ArrowUpDown className="h-4 w-4" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-[150px] px-4">
                                        <div className="flex items-center gap-2">
                                            Client Portal <ArrowUpDown className="h-4 w-4" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-[200px] px-4">
                                        <div className="flex items-center gap-2">
                                            Assignee <ArrowUpDown className="h-4 w-4" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-[150px] px-4">
                                        <div className="flex items-center gap-2">
                                            Followers <ArrowUpDown className="h-4 w-4" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-[130px] px-4">
                                        <div className="flex items-center gap-2">
                                            Status <ArrowUpDown className="h-4 w-4" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-[130px] px-4">
                                        <div className="flex items-center gap-2">
                                            Application <ArrowUpDown className="h-4 w-4" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-[150px] px-4">
                                        <div className="flex items-center gap-2">
                                            Last Updated <ArrowUpDown className="h-4 w-4" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-[150px] px-4">
                                        <div className="flex items-center gap-2">
                                            Added from <ArrowUpDown className="h-4 w-4" />
                                        </div>
                                    </TableHead>
                                    <TableHead className="w-20 px-4"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {clients.map((client) => (
                                    <React.Fragment key={client.id}>
                                        <TableRow className="border-b hover:bg-gray-50 cursor-pointer" onClick={() => toggleClientExpansion(client.id)}>
                                            <TableCell className="w-12 px-6">
                                                <div className="flex items-center justify-center">
                                                    <Checkbox onClick={(e) => e.stopPropagation()} />
                                                </div>
                                            </TableCell>
                                            <TableCell className="w-[400px] px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    {client.applications && client.applications.length > 0 && (
                                                        <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${
                                                            expandedClientId === client.id ? 'rotate-180' : ''
                                                        }`} />
                                                    )}
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarImage src={client.avatar} />
                                                        <AvatarFallback className="bg-orange-100 text-orange-600">
                                                            {client.name.split(' ').map(n => n[0]).join('')}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <span className="font-medium">{client.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="w-[350px] px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <Mail className="h-4 w-4 text-gray-400" />
                                                    <span className="text-blue-600">{client.email}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-6 py-4">
                                                <span className="text-gray-900">{client.addedFrom}</span>
                                            </TableCell>
                                            <TableCell className="px-6 py-4">
                                                <div className="flex items-center gap-1">
                                                    {client.tags?.map((tag, index) => (
                                                        <Badge key={index} variant="secondary" className="bg-gray-100 text-gray-700 text-xs">
                                                            {tag} ×
                                                        </Badge>
                                                    ))}
                                                    <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                                                        +2 <ChevronDown className="h-3 w-3 ml-1" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-6 py-4">
                                                <span className="text-gray-900">{client.internalId}</span>
                                            </TableCell>
                                            <TableCell className="px-6 py-4">
                                                <span className="text-gray-900">{client.clientId}</span>
                                            </TableCell>
                                            <TableCell className="px-6 py-4">
                                                <span className="text-gray-900">{client.phoneNo}</span>
                                            </TableCell>
                                            <TableCell className="px-6 py-4">
                                                <Badge variant={client.clientPortal === 'Deactivated' ? 'secondary' : 'default'} 
                                                    className={client.clientPortal === 'Deactivated' ? 'bg-gray-100 text-gray-700' : 'bg-green-100 text-green-700'}>
                                                    {client.clientPortal}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarFallback className="bg-blue-100 text-blue-600 text-xs">
                                                            {client.assignee.name.split(' ').map(n => n[0]).join('')}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex flex-col">
                                                        <span className="font-medium text-sm">{client.assignee.name}</span>
                                                        <span className="text-xs text-gray-500">{client.assignee.company}</span>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-6 py-4">
                                                <div className="flex items-center gap-1">
                                                    <div className="flex -space-x-1">
                                                        {[...Array(Math.min(4, client.followers.count))].map((_, i) => (
                                                            <Avatar key={i} className="h-6 w-6 border-2 border-white">
                                                                <AvatarFallback className="bg-blue-100 text-blue-600 text-xs">
                                                                    {String.fromCharCode(65 + i)}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                        ))}
                                                    </div>
                                                    {client.followers.count > 4 && (
                                                        <span className="text-xs text-gray-500">+{client.followers.count - 4}</span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-6 py-4">
                                                <div className="flex items-center gap-1">
                                                    {client.status.colors.map((color, index) => (
                                                        <div key={index} className={`w-3 h-3 rounded-full ${
                                                            color === 'green' ? 'bg-green-500' :
                                                            color === 'orange' ? 'bg-orange-500' :
                                                            color === 'red' ? 'bg-red-500' :
                                                            color === 'yellow' ? 'bg-yellow-500' : 'bg-gray-500'
                                                        }`} />
                                                    ))}
                                                    <span className="text-sm text-gray-900 ml-1">{client.status.count}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-6 py-4">
                                                <span className="text-gray-900">{client.application}</span>
                                            </TableCell>
                                            <TableCell className="px-6 py-4">
                                                <span className="text-gray-900">{client.lastUpdated}</span>
                                            </TableCell>
                                            <TableCell className="px-6 py-4">
                                                <span className="text-gray-900">{client.addedFrom}</span>
                                            </TableCell>
                                            <TableCell className="w-20 px-6 py-4">
                                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                        
                                        {/* Expanded Application Row */}
                                        {expandedClientId === client.id && client.applications && (
                                            <TableRow className="bg-gray-50">
                                                <TableCell colSpan={16}>
                                                    <div className="px-6 py-4">
                                                        <div className="bg-white rounded-lg border">
                                                            {/* Application Header */}
                                                            <div className="grid grid-cols-8 gap-6 px-6 py-3 bg-gray-50 text-xs font-medium text-gray-600 border-b">
                                                                <div>Application Name</div>
                                                                <div>Workflow</div>
                                                                <div>Current State</div>
                                                                <div>Sales Forecast</div>
                                                                <div>Status</div>
                                                                <div>Date</div>
                                                                <div>Last Updated</div>
                                                                <div></div>
                                                            </div>
                                                            
                                                            {/* Application Rows */}
                                                            {client.applications.map((app) => (
                                                                <div key={app.id} className="grid grid-cols-8 gap-6 px-6 py-4  text-sm border-b last:border-b-0">
                                                                    <div className="text-gray-900 break-all whitespace-normal leading-relaxed min-w-0">{app.name}</div>
                                                                    <div className="text-gray-900">{app.workflow}</div>
                                                                    <div className="text-gray-900">{app.currentState}</div>
                                                                    <div className="text-gray-900">{app.salesForecast}</div>
                                                                    <div>
                                                                        <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                                                                            {app.status} <ChevronDown className="h-3 w-3 ml-1" />
                                                                        </Badge>
                                                                    </div>
                                                                    <div className="text-gray-900">{app.date}</div>
                                                                    <div className="text-gray-900">{app.lastUpdated}</div>
                                                                    <div>
                                                                        <Button variant="ghost" size="icon" className="h-6 w-6">
                                                                            <MoreHorizontal className="h-3 w-3" />
                                                                        </Button>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                            
                                                            {/* Add Application */}
                                                            <div className="px-6 py-4 text-sm text-gray-500">
                                                                Add application name
                                                            </div>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </React.Fragment>
                                ))}
                                
                                {/* Add Details Row */}
                                <TableRow>
                                    <TableCell colSpan={16}>
                                        <span className="text-sm text-gray-500">Add Details</span>
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                        </div>
                    </div>
                    
                    {/* Pagination */}
                    <div className="flex items-center justify-between px-6 py-4 border-t">
                        <Button variant="ghost" className="gap-2">
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                        </Button>
                        
                        <div className="flex items-center gap-2">
                            <Button variant="default" size="sm">1</Button>
                            <Button variant="ghost" size="sm">2</Button>
                            <Button variant="ghost" size="sm">3</Button>
                            <span className="text-gray-500">...</span>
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
        </AppLayout>
    );
}
