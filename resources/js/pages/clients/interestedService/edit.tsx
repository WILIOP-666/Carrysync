import {
    Sheet,
    SheetContent,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { X } from 'lucide-react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    serviceData: any;
}

export default function EditServiceSheet({ isOpen, onClose, serviceData }: Props) {
    // Override border & ring focus agar sesuai warna ungu desain Anda
    const inputClass = "h-[38px] text-sm border-gray-300 focus-visible:ring-[#6363AE]";

    return (
        <Sheet open={isOpen} onOpenChange={onClose}>
            <SheetContent side="right" className="w-full sm:max-w-xl p-0 gap-0 flex flex-col [&>button]:hidden">

                {/* === 1. HEADER === */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
                    <div className="flex items-center gap-3">
                        {/* Icon Box */}
                        <div className="flex items-center justify-center w-10 h-10 bg-gray-100 rounded-lg text-gray-500">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                <line x1="3" y1="9" x2="21" y2="9"></line>
                                <line x1="9" y1="21" x2="9" y2="9"></line>
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 leading-tight">
                                {serviceData?.name || 'Australia Education International'}
                            </h3>
                            <p className="text-xs text-gray-400 mt-0.5">Service ID: #SRV-2024-001</p>
                        </div>
                    </div>
                    {/* Tombol Close Manual */}
                    <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 rounded-full text-gray-400 hover:text-gray-600">
                        <X className="w-5 h-5" />
                    </Button>
                </div>

                {/* === 2. SCROLLABLE CONTENT === */}
                <div className="flex-1 overflow-y-auto">

                    {/* META INFO (Grid Layout agar sejajar) */}
                    <div className="px-6 py-5 border-b border-gray-100 bg-white">
                        <div className="grid grid-cols-2 gap-y-3 text-xs">
                            {/* Row 1 */}
                            <div className="text-gray-500 font-medium flex items-center">Added By</div>
                            <div className="flex items-center justify-end gap-2">
                                <span className="text-gray-900 font-semibold">Nisha Giri Puri</span>
                                <Avatar className="w-5 h-5">
                                    <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=Nisha" alt="avatar" />
                                    <AvatarFallback className="text-[9px]">NG</AvatarFallback>
                                </Avatar>
                            </div>
                            {/* Row 2 */}
                            <div className="text-gray-500 font-medium flex items-center">Added On</div>
                            <div className="text-right text-gray-900 font-semibold">12 Feb 2024</div>
                            {/* Row 3 */}
                            <div className="text-gray-500 font-medium flex items-center">Status</div>
                            <div className="text-right">
                                <Badge variant="outline" className="bg-gray-100 text-gray-600 border-gray-200 text-[10px] font-medium px-2.5 py-0.5 pointer-events-none">
                                    {serviceData?.status || 'In Draft'}
                                </Badge>
                            </div>
                        </div>
                    </div>

                    {/* FORM INPUTS */}
                    <div className="p-6 space-y-5">
                        {/* Status & Workflow */}
                        <div className="grid grid-cols-2 gap-5">
                            <div className="grid gap-1.5">
                                <Label className="text-xs font-semibold text-gray-700">Status</Label>
                                <Select defaultValue="In Draft">
                                    <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="In Draft">In Draft</SelectItem>
                                        <SelectItem value="Active">Active</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-1.5">
                                <Label className="text-xs font-semibold text-gray-700">Workflow</Label>
                                <Input className={inputClass} defaultValue="Follow Up" />
                            </div>
                        </div>

                        {/* Partner & Branch */}
                        <div className="grid grid-cols-2 gap-5">
                            <div className="grid gap-1.5">
                                <Label className="text-xs font-semibold text-gray-700">Partner</Label>
                                <Select defaultValue="abc">
                                    <SelectTrigger className={inputClass}><SelectValue placeholder="Select" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="abc">ABC Global Pty Ltd</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-1.5">
                                <Label className="text-xs font-semibold text-gray-700">Branch</Label>
                                <Select defaultValue="bali">
                                    <SelectTrigger className={inputClass}><SelectValue placeholder="Select" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="bali">Bali Branch</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Product */}
                        <div className="grid gap-1.5">
                            <Label className="text-xs font-semibold text-gray-700">Product</Label>
                            <Select defaultValue="visa">
                                <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="visa">Visa</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Dates */}
                        <div className="grid grid-cols-2 gap-5">
                            <div className="grid gap-1.5">
                                <Label className="text-xs font-semibold text-gray-700">Expected Start Date</Label>
                                <Input type="date" className={`${inputClass} text-gray-500`} defaultValue="2024-02-12" />
                                <p className="text-[10px] text-gray-400">YYYY-MM-DD format.</p>
                            </div>
                            <div className="grid gap-1.5">
                                <Label className="text-xs font-semibold text-gray-700">Expected Win Date</Label>
                                <Input type="date" className={`${inputClass} text-gray-500`} defaultValue="2024-02-12" />
                                <p className="text-[10px] text-gray-400">YYYY-MM-DD format.</p>
                            </div>
                        </div>

                        {/* Comment */}
                        <div className="grid gap-1.5">
                            <Label className="text-xs font-semibold text-gray-700">Comment</Label>
                            <Textarea
                                className="min-h-[100px] resize-none text-sm border-gray-300 focus-visible:ring-[#6363AE]"
                                placeholder="Enter comment here."
                            />
                            <p className="text-[10px] text-gray-400">This is a hint text to help user.</p>
                        </div>
                    </div>
                </div>

                {/* === 3. FOOTER === */}
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 shrink-0 flex items-center justify-between">
                    <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 h-9">
                        Delete Task
                    </Button>
                    <div className="flex gap-3">
                        <Button variant="outline" onClick={onClose} className="h-9 text-gray-700">
                            Cancel
                        </Button>
                        <Button className="bg-[#6363AE] hover:bg-[#525296] text-white h-9 px-6">
                            Update
                        </Button>
                    </div>
                </div>

            </SheetContent>
        </Sheet>
    );
}