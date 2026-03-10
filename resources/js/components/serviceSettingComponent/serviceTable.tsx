import { useState, useEffect, useRef } from 'react';
import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Check,
    X,
    Trash2, // 1. Import Trash2 Icon
    Search
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { IconAssets } from '@/components/icon-assets';
import SearchableSelect from '@/components/ui/searchable-select';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import StatusSelect from './statusSelect';
import { ServiceItem, EditingCell, TabType } from './types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { SortDirection } from '@/components/ui/table';
import Pagination from '@/components/ui/pagination';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface ServiceTableProps {
    data: ServiceItem[];
    sortConfig: { key: keyof ServiceItem; direction: 'asc' | 'desc' } | null;
    onSort: (key: keyof ServiceItem) => void;
    editingCell: EditingCell;
    setEditingCell: (cell: EditingCell) => void;
    masterCategories: string[];
    onUpdateItem: (id: number, field: string, value: any) => void;
    isAdding: boolean;
    setIsAdding: (isAdding: boolean) => void;
    newEntry: { category: string; type: string; status: string };
    setNewEntry: (entry: { category: string; type: string; status: string }) => void;
    onSaveNew: () => void;
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    activeTab: TabType;
    onDeleteItem: (id: number) => void;
    selectedItems: number[];
    toggleSelection: (id: number) => void;
    toggleSelectAll: () => void;
    fullDataCount?: number;
}

const ServiceTable = ({
    data,
    sortConfig,
    onSort,
    editingCell,
    setEditingCell,
    onUpdateItem,
    isAdding,
    setIsAdding,
    newEntry,
    setNewEntry,
    onSaveNew,
    currentPage,
    totalPages,
    onPageChange,
    activeTab,
    masterCategories,
    onDeleteItem,
    selectedItems,
    toggleSelection,
    toggleSelectAll,
    fullDataCount
}: ServiceTableProps) => {

    // ... tempValue state and other logic remains the same ...
    const [tempValue, setTempValue] = useState("");
    const newTypeInputRef = useRef<HTMLInputElement>(null);
    const bottomRef = useRef<HTMLTableRowElement>(null); // Ref for auto-scroll

    // Auto-scroll to input row when adding new item
    useEffect(() => {
        if (isAdding) {
            setTimeout(() => {
                window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
            }, 100);
        }
    }, [isAdding]);

    useEffect(() => {
        if (editingCell && editingCell.field === 'type') {
            const item = data.find(d => d.id === editingCell.id);
            if (item) setTempValue(item.type);
        }
    }, [editingCell, data]);

    useEffect(() => {
        if (editingCell && editingCell.field === 'type') {
            const item = data.find(d => d.id === editingCell.id);
            if (item) setTempValue(item.type);
        }
    }, [editingCell, data]);

    return (
        <div className="flex flex-col border border-crm-stroke-light rounded-lg shadow-sm bg-white overflow-visible relative z-0">
            <div className="w-full">
                <Table>
                    <TableHeader className="bg-white">
                        <TableRow className="border-b border-crm-stroke-light">
                            <TableHead className="w-[60px] pl-6 h-14" hideMenu>
                                <Checkbox
                                    className="border-crm-stroke-hard rounded-[4px]"
                                    checked={selectedItems.length === fullDataCount && fullDataCount > 0}
                                    onCheckedChange={toggleSelectAll}
                                />
                            </TableHead>
                            <TableHead
                                className="w-[33%] h-14"
                                sortable
                                sortDirection={sortConfig?.key === 'category' ? sortConfig.direction as SortDirection : null}
                                onSort={() => onSort('category')}
                            >
                                Master Category
                            </TableHead>
                            <TableHead
                                className="w-[33%] h-14"
                                sortable
                                sortDirection={sortConfig?.key === 'type' ? sortConfig.direction as SortDirection : null}
                                onSort={() => onSort('type')}
                            >
                                {activeTab === 'Partners' ? 'Partner Type' : 'Product Type'}
                            </TableHead>
                            <TableHead
                                className="h-14"
                                sortable
                                sortDirection={sortConfig?.key === 'status' ? sortConfig.direction as SortDirection : null}
                                onSort={() => onSort('status')}
                            >
                                Status
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {/* EMPTY STATE LOGIC */}
                        {data.length === 0 && !isAdding && (
                            <TableRow>
                                <TableCell colSpan={4} className="h-64 text-center border-none">
                                    <div className="flex flex-col items-center justify-center text-crm-grey-muted-text">
                                        <div className="flex items-center justify-center w-[48px] h-[48px] border border-crm-stroke-hard rounded-xl mb-4 bg-white shadow-sm">
                                            <Search className="size-6 text-crm-grey-muted-text" strokeWidth={1.5} />
                                        </div>
                                        <p className="text-base font-semibold text-crm-grey-h1">No Result Found</p>
                                        <p className="text-lg mt-1 text-crm-grey-muted-text">
                                            Please try a different keyword.
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                        {data.map((item, index) => {
                            const isEditingCategory = editingCell?.id === item.id && editingCell.field === 'category';
                            const isEditingType = editingCell?.id === item.id && editingCell.field === 'type';
                            const shouldDropUp = index >= data.length - 3;

                            return (
                                <TableRow key={item.id} className="hover:bg-crm-selected-table/50 relative">
                                    <TableCell className="pl-6 align-top">
                                        <Checkbox
                                            className="border-crm-stroke-hard rounded-[4px] mt-2"
                                            checked={selectedItems.includes(item.id)}
                                            onCheckedChange={() => toggleSelection(item.id)}
                                        />
                                    </TableCell>

                                    {/* COLUMN 1: CATEGORY */}
                                    <TableCell className="align-top relative">
                                        {isEditingCategory ? (
                                            <SearchableSelect
                                                dropUp={shouldDropUp}
                                                autoFocus
                                                value={item.category}
                                                onChange={(val: string) => onUpdateItem(item.id, 'category', val)}
                                                onClose={() => setEditingCell(null)}
                                                options={masterCategories}
                                                placeholder="Select Category"
                                                emptyMessage="Category not found"
                                            />
                                        ) : (
                                            <div
                                                className="group flex items-center justify-between cursor-pointer w-full h-9 px-2 border border-transparent rounded hover:bg-crm-grey-backdrop transition-colors"
                                                onClick={() => setEditingCell({ id: item.id, field: 'category' })}
                                            >
                                                <span className="text-crm-grey-h2">{item.category}</span>
                                                <ChevronDown className="size-4 text-crm-grey-muted-text opacity-0 group-hover:opacity-100 transition-opacity" />
                                            </div>
                                        )}
                                    </TableCell>

                                    {/* COLUMN 2: TYPE */}
                                    <TableCell className="align-top relative">
                                        {isEditingType ? (
                                            <Input
                                                autoFocus
                                                type="text"
                                                className="w-full h-9 px-2 text-crm-grey-h1 bg-transparent border-b-2 border-crm-primary-normal focus:outline-none rounded-none transition-colors placeholder:text-crm-grey-muted-text shadow-none"
                                                value={tempValue}
                                                onChange={(e) => setTempValue(e.target.value)}
                                                onBlur={() => {
                                                    const trimmedValue = tempValue.trim();
                                                    if (trimmedValue && trimmedValue !== item.type) {
                                                        onUpdateItem(item.id, 'type', trimmedValue);
                                                    }
                                                    setEditingCell(null);
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        const trimmedValue = tempValue.trim();
                                                        if (trimmedValue && trimmedValue !== item.type) {
                                                            onUpdateItem(item.id, 'type', trimmedValue);
                                                        }
                                                        setEditingCell(null);
                                                    }
                                                    if (e.key === 'Escape') setEditingCell(null);
                                                }}
                                            />
                                        ) : (
                                            <TooltipProvider>
                                                <Tooltip delayDuration={300}>
                                                    <TooltipTrigger asChild>
                                                        <div
                                                            className="flex items-center w-full h-9 cursor-text px-2 border border-transparent rounded hover:bg-crm-grey-backdrop transition-colors"
                                                            onClick={() => setEditingCell({ id: item.id, field: 'type' })}
                                                        >
                                                            <span className="text-crm-grey-h2 w-full block truncate">
                                                                {item.type}
                                                            </span>
                                                        </div>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        <p>Click to edit</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                        )}
                                    </TableCell>

                                    {/* COLUMN 3: STATUS & DELETE ACTION */}
                                    <TableCell className="align-top relative">
                                        <div className="flex items-center gap-3 w-full">
                                            {/* Container Status (Flex Grow) */}
                                            <div className="flex-1 min-w-[120px]">
                                                <div className="flex items-center h-9 px-2 w-full">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger className="outline-none">
                                                            <div
                                                                className={`px-3 py-0.5 rounded-full font-medium border flex items-center gap-2 w-fit shadow-sm text-xs cursor-pointer hover:opacity-80 transition-opacity
                                                                    ${item.status === 'Active'
                                                                        ? 'bg-crm-success-50 border-crm-success-200 text-crm-success-700'
                                                                        : 'bg-crm-danger-50 border-crm-danger-200 text-crm-danger-700'
                                                                    }`}
                                                            >
                                                                <span className={`w-2 h-2 rounded-full ${item.status === 'Active' ? 'bg-crm-success-500' : 'bg-crm-danger-500'}`}></span>
                                                                {item.status}
                                                                <ChevronDown className="w-3 h-3 opacity-50" />
                                                            </div>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="start" className="w-[120px]">
                                                            {['Active', 'Inactive'].map((status) => (
                                                                <DropdownMenuItem
                                                                    key={status}
                                                                    className="cursor-pointer"
                                                                    onClick={() => onUpdateItem?.(item.id, 'status', status)}
                                                                >
                                                                    <div className={`px-2 py-1 rounded-full text-xs w-full text-center border font-medium ${status === 'Active' ? 'bg-crm-success-50 border-crm-success-200 text-crm-success-700' : 'bg-crm-danger-50 border-crm-danger-200 text-crm-danger-700'}`}>
                                                                        {status}
                                                                    </div>
                                                                </DropdownMenuItem>
                                                            ))}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                            </div>

                                            {/* UI DELETE (TRASH2) */}
                                            {/* Added left border to match Discontinue Reasons style */}
                                            <div className="pl-3 border-l border-crm-stroke-hard flex-shrink-0">
                                                <TooltipProvider>
                                                    <Tooltip delayDuration={300}>
                                                        <TooltipTrigger asChild>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation(); // Prevent status edit trigger when clicking delete
                                                                    onDeleteItem(item.id);
                                                                }}
                                                                className="p-1.5 text-crm-grey-muted-text hover:text-crm-danger-500 hover:bg-crm-danger-50 rounded-md transition-all"
                                                            >
                                                                <Trash2 className="size-4" />
                                                            </button>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>Delete Item</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TooltipProvider>
                                            </div>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })}

                        {/* ADD NEW ROW */}
                        {isAdding && (
                            <TableRow ref={bottomRef} className="bg-white animate-in fade-in slide-in-from-top-2 duration-200">
                                <TableCell className="pl-6 align-top">
                                    <div className="w-4 h-4 rounded border border-crm-stroke-hard bg-crm-selected-table mt-2" />
                                </TableCell>
                                <TableCell className="align-top relative">
                                    <SearchableSelect
                                        dropUp
                                        autoFocus
                                        value={newEntry.category}
                                        onChange={(val: string) => setNewEntry({ ...newEntry, category: val })}
                                        options={masterCategories}
                                        onConfirm={() => newTypeInputRef.current?.focus()}
                                        placeholder="Select Category"
                                        emptyMessage="Category not found"
                                    />
                                </TableCell>
                                <TableCell className="align-top relative">
                                    <Input
                                        ref={newTypeInputRef}
                                        type="text"
                                        className="w-full h-9 px-3 text-sm bg-transparent border-b border-crm-stroke-hard focus:border-crm-primary-normal focus:bg-crm-selected-table focus:outline-none transition-colors rounded-t-sm shadow-none"
                                        placeholder="Enter Type..."
                                        value={newEntry.type}
                                        onChange={(e) => setNewEntry({ ...newEntry, type: e.target.value })}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') onSaveNew();
                                        }}
                                    />
                                </TableCell>
                                <TableCell className="align-top relative">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 px-2 mt-1.5">
                                            <Badge variant="outline" className="px-3 py-0.5 rounded-full font-medium border flex items-center gap-2 w-fit bg-crm-success-50 border-crm-success-200 text-crm-success-700 shadow-sm cursor-default">
                                                <span className="w-2 h-2 rounded-full bg-crm-success-500"></span>
                                                Active
                                            </Badge>
                                        </div>
                                        <div className="flex items-center gap-1 mt-1">
                                            <button onClick={onSaveNew} className="p-1.5 bg-crm-success-500 text-white rounded-md hover:bg-crm-success-600 shadow-sm transition-colors"><Check className="size-4" /></button>
                                            <button onClick={() => setIsAdding(false)} className="p-1.5 bg-white border border-crm-stroke-hard text-crm-grey-muted-text rounded-md hover:bg-crm-selected-table hover:text-crm-grey-muted-text transition-colors"><X className="size-4" /></button>
                                        </div>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Footer */}
            <div className="bg-white rounded-b-lg">
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={onPageChange}
                />
            </div>
        </div>
    );
};

export default ServiceTable;