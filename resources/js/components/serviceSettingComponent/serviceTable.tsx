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
    onDeleteItem: (id: number) => void; // 2. Add onDeleteItem Prop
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
    onDeleteItem, // 3. Receive Prop
}: ServiceTableProps) => {

    // ... state tempValue dan logic lainnya tetap sama ...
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

    const renderSortIcon = (columnKey: keyof ServiceItem) => { /* ... logic sama ... */
        const isActive = sortConfig?.key === columnKey;
        if (isActive && sortConfig.direction === 'asc') return <IconAssets name="sort-arrow-up" className="ml-1 w-3 h-3 text-[#5c5c9a]" />;
        if (isActive && sortConfig.direction === 'desc') return <IconAssets name="sort-arrow-down" className="ml-1 w-3 h-3 text-[#5c5c9a]" />;
        return <IconAssets name="sort-arrow-neutral" className="ml-1 w-3 h-3 text-gray-300" />;
    };

    const generatePagination = () => { /* ... logic sama ... */
        const delta = 1;
        const range = [];
        const rangeWithDots = [];
        let l;
        range.push(1);
        if (totalPages <= 1) return [1];
        for (let i = currentPage - delta; i <= currentPage + delta; i++) {
            if (i < totalPages && i > 1) range.push(i);
        }
        range.push(totalPages);
        for (let i of range) {
            if (l) {
                if (i - l === 2) rangeWithDots.push(l + 1);
                else if (i - l !== 1) rangeWithDots.push('...');
            }
            rangeWithDots.push(i);
            l = i;
        }
        return rangeWithDots;
    };

    return (
        <div className="flex flex-col justify-between border border-gray-100 rounded-lg shadow-sm bg-white min-h-[400px] overflow-visible relative z-0">
            <div className="w-full">
                <table className="w-full text-sm text-left">
                    <thead className="bg-white border-b border-gray-100">
                        {/* ... Header Columns tetap sama ... */}
                        <tr>
                            <th className="w-[60px] pl-6 border-r border-gray-50 h-14 align-middle font-medium text-gray-500">
                                <Checkbox className="border-gray-300 rounded-[4px]" />
                            </th>
                            <th className="w-[33%] border-r border-gray-50 h-14 align-middle font-medium text-gray-500">
                                <div className="flex items-center justify-between px-2 cursor-pointer select-none" onClick={() => onSort('category')}>
                                    Master Category {renderSortIcon('category')}
                                </div>
                            </th>
                            <th className="w-[33%] border-r border-gray-50 h-14 align-middle font-medium text-gray-500">
                                <div className="flex items-center justify-between px-2 cursor-pointer select-none" onClick={() => onSort('type')}>
                                    {activeTab === 'Partners' ? 'Partner Type' : 'Product Type'}
                                    {renderSortIcon('type')}
                                </div>
                            </th>
                            <th className="h-14 align-middle font-medium text-gray-500">
                                <div className="flex items-center justify-between px-2 cursor-pointer select-none" onClick={() => onSort('status')}>
                                    Status {renderSortIcon('status')}
                                </div>
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {/* EMPTY STATE LOGIC */}
                        {data.length === 0 && !isAdding && (
                            <tr>
                                <td colSpan={4} className="py-12 text-center">
                                    <div className="flex flex-col items-center justify-center text-gray-400">
                                        <Inbox className="size-12 mb-3 text-gray-300" strokeWidth={1.5} />
                                        <p className="text-base font-medium text-gray-900">No items found</p>
                                        <p className="text-sm mt-1">
                                            Try adjusting your search or add a new item.
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        )}
                        {data.map((item, index) => {
                            const isEditingCategory = editingCell?.id === item.id && editingCell.field === 'category';
                            const isEditingType = editingCell?.id === item.id && editingCell.field === 'type';
                            const isEditingStatus = editingCell?.id === item.id && editingCell.field === 'status';
                            const shouldDropUp = index >= data.length - 3;

                            return (
                                <tr key={item.id} className="hover:bg-gray-50/50 relative">
                                    <td className="pl-6 border-r border-gray-50 py-4 align-top">
                                        <Checkbox className="border-gray-300 rounded-[4px] mt-2" />
                                    </td>

                                    {/* COLUMN 1: CATEGORY (Remains Same) */}
                                    <td className="border-r border-gray-50 py-4 px-4 align-top relative">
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
                                    </td>

                                    {/* COLUMN 2: TYPE (Tetap Sama) */}
                                    <td className="border-r border-gray-50 py-4 px-4 align-top relative">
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
                                            <div
                                                className="flex items-center w-full h-9 cursor-text px-2 border border-transparent rounded hover:bg-gray-100 transition-colors"
                                                onClick={() => setEditingCell({ id: item.id, field: 'type' })}
                                                title="Click to edit"
                                            >
                                                <span className="text-gray-700 text-[15px] w-full block truncate">
                                                    {item.type}
                                                </span>
                                            </div>
                                        )}
                                    </td>

                                    {/* COLUMN 3: STATUS & DELETE ACTION (Diubah) */}
                                    <td className="py-4 px-4 align-top relative">
                                        <div className="flex items-center gap-3 w-full">
                                            {/* Container Status (Flex Grow) */}
                                            <div className="flex-1 min-w-[120px]">
                                                {isEditingStatus ? (
                                                    <StatusSelect
                                                        dropUp={shouldDropUp}
                                                        autoFocus
                                                        value={item.status}
                                                        onChange={(val: string) => onUpdateItem(item.id, 'status', val)}
                                                        onClose={() => setEditingCell(null)}
                                                    />
                                                ) : (
                                                    <div
                                                        className="group flex items-center justify-between cursor-pointer h-9 px-2 border border-transparent rounded hover:bg-gray-100 transition-colors w-full"
                                                        onClick={() => setEditingCell({ id: item.id, field: 'status' })}
                                                    >
                                                        <Badge
                                                            variant="outline"
                                                            className={`px-3 py-0.5 rounded-full font-medium border flex items-center gap-2 w-fit hover:bg-opacity-80 transition-opacity shadow-sm
                                                                ${item.status === 'Active'
                                                                    ? 'bg-green-50 border-green-200 text-green-700'
                                                                    : 'bg-red-50 border-red-200 text-red-700'
                                                                }`}
                                                        >
                                                            <span className={`w-2 h-2 rounded-full ${item.status === 'Active' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                                                            {item.status}
                                                        </Badge>
                                                        <ChevronDown className="size-4 text-gray-400 cursor-pointer ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* UI DELETE (TRASH2) */}
                                            {/* Added left border to match Discontinue Reasons style */}
                                            <div className="pl-3 border-l border-gray-200 flex-shrink-0">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation(); // Prevent status edit trigger when clicking delete
                                                        onDeleteItem(item.id);
                                                    }}
                                                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all"
                                                    title="Delete Item"
                                                >
                                                    <Trash2 className="size-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}

                        {/* ADD NEW ROW (Unchanged) */}
                        {isAdding && (
                            <tr ref={bottomRef} className="bg-white border-b border-gray-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                <td className="pl-6 border-r border-gray-50 py-4 align-top">
                                    <div className="w-4 h-4 rounded border border-gray-300 bg-gray-50 mt-2" />
                                </td>
                                <td className="border-r border-gray-50 py-3 px-3 align-top relative">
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
                                </td>
                                <td className="border-r border-gray-50 py-3 px-3 align-top relative">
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
                                </td>
                                <td className="py-3 px-3 align-top relative">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <StatusSelect dropUp value={newEntry.status} onChange={(val: string) => setNewEntry({ ...newEntry, status: val })} />
                                        </div>
                                        <div className="flex items-center gap-1 mt-1">
                                            <button onClick={onSaveNew} className="p-1.5 bg-green-500 text-white rounded-md hover:bg-green-600 shadow-sm transition-colors"><Check className="size-4" /></button>
                                            <button onClick={() => setIsAdding(false)} className="p-1.5 bg-white border border-gray-200 text-gray-400 rounded-md hover:bg-gray-50 hover:text-gray-600 transition-colors"><X className="size-4" /></button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Footer (Remains Same) */}
            <div className="px-6 py-4 flex items-center justify-between border-t border-gray-100 bg-white rounded-b-lg relative z-0">
                <Button variant="outline" onClick={() => onPageChange(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="text-gray-600 border-gray-300 rounded-lg px-4 hover:bg-gray-50 h-10 shadow-sm disabled:opacity-50"><ChevronLeft className="size-4 mr-2" /> Previous</Button>
                <div className="flex items-center gap-1">
                    {generatePagination().map((page, index) => {
                        if (page === '...') return <span key={`dots-${index}`} className="w-9 h-9 flex items-center justify-center text-gray-400 pb-2">...</span>;
                        return <button key={page} onClick={() => onPageChange(page as number)} className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${currentPage === page ? 'bg-gray-100 text-gray-900 font-bold' : 'text-gray-600 hover:bg-gray-50'}`}>{page}</button>;
                    })}
                </div>
                <Button variant="outline" onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} className="text-gray-600 border-gray-300 rounded-lg px-4 hover:bg-gray-50 h-10 shadow-sm disabled:opacity-50">Next <ChevronRight className="size-4 ml-2" /></Button>
            </div>
        </div>
    );
};

export default ServiceTable;