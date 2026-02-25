import { useState, useEffect, useRef } from 'react';
import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Check,
    X,
    Trash2, // 1. Import Trash2 Icon
    Inbox
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { IconAssets } from '@/components/icon-assets';
import SearchableSelect from '@/components/ui/searchable-select';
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
        if (isAdding && bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
        <div className="flex flex-col border border-gray-100 rounded-lg shadow-sm bg-white overflow-visible relative z-0">
            <div className="w-full">
                <Table>
                    <TableHeader className="bg-white">
                        <TableRow className="border-b border-gray-100">
                            <TableHead className="w-[60px] pl-6 h-14" hideMenu>
                                <Checkbox
                                    className="border-gray-300 rounded-[4px]"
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
                                    <div className="flex flex-col items-center justify-center text-gray-400">
                                        <Inbox className="size-12 mb-3 text-gray-300" strokeWidth={1.5} />
                                        <p className="text-base font-medium text-gray-900">No items found</p>
                                        <p className="text-sm mt-1">
                                            Try adjusting your search or add a new item.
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
                                <TableRow key={item.id} className="hover:bg-gray-50/50 relative">
                                    <TableCell className="pl-6 align-top">
                                        <Checkbox
                                            className="border-gray-300 rounded-[4px] mt-2"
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
                                                className="group flex items-center justify-between cursor-pointer w-full h-9 px-2 border border-transparent rounded hover:bg-gray-100 transition-colors"
                                                onClick={() => setEditingCell({ id: item.id, field: 'category' })}
                                            >
                                                <span className="text-gray-700 text-[15px]">{item.category}</span>
                                                <ChevronDown className="size-4 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                                            </div>
                                        )}
                                    </TableCell>

                                    {/* COLUMN 2: TYPE */}
                                    <TableCell className="align-top relative">
                                        {isEditingType ? (
                                            <input
                                                autoFocus
                                                type="text"
                                                className="w-full h-9 px-2 text-[15px] text-gray-900 bg-transparent border-b-2 border-[#5c5c9a] focus:outline-none rounded-none transition-colors placeholder:text-gray-400"
                                                value={tempValue}
                                                onChange={(e) => setTempValue(e.target.value)}
                                                onBlur={() => {
                                                    if (tempValue.trim() !== item.type) onUpdateItem(item.id, 'type', tempValue);
                                                    setEditingCell(null);
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        if (tempValue.trim() !== item.type) onUpdateItem(item.id, 'type', tempValue);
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
                                                            className="flex items-center w-full h-9 cursor-text px-2 border border-transparent rounded hover:bg-gray-100 transition-colors"
                                                            onClick={() => setEditingCell({ id: item.id, field: 'type' })}
                                                        >
                                                            <span className="text-gray-700 text-[15px] w-full block truncate">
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
                                                    <Badge
                                                        variant="outline"
                                                        className={`px-3 py-0.5 rounded-full font-medium border flex items-center gap-2 w-fit shadow-sm
                                                            ${item.status === 'Active'
                                                                ? 'bg-green-50 border-green-200 text-green-700'
                                                                : 'bg-red-50 border-red-200 text-red-700'
                                                            }`}
                                                    >
                                                        <span className={`w-2 h-2 rounded-full ${item.status === 'Active' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                                                        {item.status}
                                                    </Badge>
                                                </div>
                                            </div>

                                            {/* UI DELETE (TRASH2) */}
                                            {/* Added left border to match Discontinue Reasons style */}
                                            <div className="pl-3 border-l border-gray-200 flex-shrink-0">
                                                <TooltipProvider>
                                                    <Tooltip delayDuration={300}>
                                                        <TooltipTrigger asChild>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation(); // Prevent status edit trigger when clicking delete
                                                                    onDeleteItem(item.id);
                                                                }}
                                                                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all"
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
                                    <div className="w-4 h-4 rounded border border-gray-300 bg-gray-50 mt-2" />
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
                                    <input
                                        ref={newTypeInputRef}
                                        type="text"
                                        className="w-full h-9 px-3 text-[15px] bg-transparent border-b border-gray-200 focus:border-[#5c5c9a] focus:bg-gray-50 focus:outline-none transition-colors rounded-t-sm"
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
                                            <Badge variant="outline" className="px-3 py-0.5 rounded-full font-medium border flex items-center gap-2 w-fit bg-green-50 border-green-200 text-green-700 shadow-sm cursor-default">
                                                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                                Active
                                            </Badge>
                                        </div>
                                        <div className="flex items-center gap-1 mt-1">
                                            <button onClick={onSaveNew} className="p-1.5 bg-green-500 text-white rounded-md hover:bg-green-600 shadow-sm transition-colors"><Check className="size-4" /></button>
                                            <button onClick={() => setIsAdding(false)} className="p-1.5 bg-white border border-gray-200 text-gray-400 rounded-md hover:bg-gray-50 hover:text-gray-600 transition-colors"><X className="size-4" /></button>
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