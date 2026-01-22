import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label"; // Pastikan file label.tsx ada
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

export default function AddServiceModal({ isOpen, onClose }: Props) {
    const [formData, setFormData] = useState({
        workflow: "",
        partner: "",
        product: "",
        branch: "",
        startDate: "",
        winDate: "",
    });

    const handleSave = () => {
        console.log("Saving:", formData);
        onClose();
    };

    // Helper function untuk update state
    const updateField = (key: string, value: string) => {
        setFormData((prev) => ({ ...prev, [key]: value }));
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Add Interested Services</DialogTitle>
                </DialogHeader>

                <div className="grid gap-5 py-4">
                    {/* 1. Select Workflow */}
                    <div className="grid gap-2">
                        <Label className="after:content-['*'] after:ml-0.5 after:text-red-500">
                            Select Workflow
                        </Label>
                        <Select
                            value={formData.workflow}
                            onValueChange={(val) => updateField("workflow", val)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Please select a workflow" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Visa Service">Visa Service</SelectItem>
                                <SelectItem value="Migration">Migration</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* 2. Select Partner */}
                    <div className="grid gap-2">
                        <Label>Select Partner</Label>
                        <Select
                            value={formData.partner}
                            onValueChange={(val) => updateField("partner", val)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Please select a partner" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Partner A">Partner A</SelectItem>
                                <SelectItem value="Partner B">Partner B</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* 3. Select Product */}
                    <div className="grid gap-2">
                        <Label>Select Product</Label>
                        <Select
                            value={formData.product}
                            onValueChange={(val) => updateField("product", val)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Please select a product" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Product A">Product A</SelectItem>
                                <SelectItem value="Product B">Product B</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* 4. Select Branch */}
                    <div className="grid gap-2">
                        <Label>Select Branch</Label>
                        <Select
                            value={formData.branch}
                            onValueChange={(val) => updateField("branch", val)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Please select a branch" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Kathmandu">Kathmandu</SelectItem>
                                <SelectItem value="Pokhara">Pokhara</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* 5. Dates Row */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label>Expected Start Date</Label>
                            <Input
                                type="date"
                                value={formData.startDate}
                                onChange={(e) => updateField("startDate", e.target.value)}
                            />
                            <p className="text-[11px] text-muted-foreground">
                                Date must be in DD-MM-YYYY format.
                            </p>
                        </div>
                        <div className="grid gap-2">
                            <Label>Expected Win Date</Label>
                            <Input
                                type="date"
                                value={formData.winDate}
                                onChange={(e) => updateField("winDate", e.target.value)}
                            />
                            <p className="text-[11px] text-muted-foreground">
                                Date must be in DD-MM-YYYY format.
                            </p>
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} className="bg-[#4CABF5] hover:bg-blue-600">
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}