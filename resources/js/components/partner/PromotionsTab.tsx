// components/partner/PromotionsTab.tsx
import { useState } from "react";
import { Plus, Calendar, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { router } from "@inertiajs/react";
import AddPromotionModal, { type Promotion } from "@/components/partner/AddPromotionModal";

export type { Promotion };

interface PromotionsTabProps {
    promotions?: Promotion[];
    partnerId: number;
    productOptions?: Array<{ value: string; label: string }>;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getStatus(start: string, expiry: string): "Active" | "Expired" | "Upcoming" {
    const now = new Date();
    const s = new Date(start);
    const e = new Date(expiry);
    if (now < s) return "Upcoming";
    if (now > e) return "Expired";
    return "Active";
}

const STATUS_STYLES = {
    Active: { bg: "bg-green-100", text: "text-green-700" },
    Expired: { bg: "bg-red-100", text: "text-red-500" },
    Upcoming: { bg: "bg-indigo-100", text: "text-indigo-600" },
};

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyState({ onAdd }: { onAdd: () => void }) {
    return (
        <div className="flex items-center justify-center py-8">
            <button
                onClick={onAdd}
                className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed border-gray-200 px-16 py-10 text-center transition hover:border-indigo-300 hover:bg-indigo-50/30"
            >
                <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                    <rect x="6" y="10" width="24" height="18" rx="2" stroke="#CBD5E1" strokeWidth="2" />
                    <path d="M12 10V8a2 2 0 012-2h8a2 2 0 012 2v2" stroke="#CBD5E1" strokeWidth="2" />
                    <path d="M12 18h12M12 22h7" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <p className="text-sm font-medium text-gray-500">No Promotion Found</p>
                <p className="text-xs font-medium text-indigo-600 underline underline-offset-2">
                    Click to add a new Promotion
                </p>
            </button>
        </div>
    );
}

// ── Promotion card ────────────────────────────────────────────────────────────

function PromotionCard({
    promotion,
    productOptions,
    onEdit,
    onDelete,
}: {
    promotion: Promotion;
    productOptions: Array<{ value: string; label: string }>;
    onEdit: (p: Promotion) => void;
    onDelete: (p: Promotion) => void;
}) {
    const status = getStatus(promotion.start_date, promotion.expiry_date);
    const styles = STATUS_STYLES[status];
    const [expanded, setExpanded] = useState(false);

    const productLabels = productOptions
        .filter(o => promotion.products.includes(o.value))
        .map(o => o.label);

    const SHOW_MAX = 2;
    const visibleProducts = expanded ? productLabels : productLabels.slice(0, SHOW_MAX);
    const extraCount = productLabels.length - SHOW_MAX;

    return (
        <div className="group flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md">
            {/* Title + status */}
            <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-gray-800 leading-snug">{promotion.title}</p>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${styles.bg} ${styles.text}`}>
                    {status}
                </span>
            </div>

            {/* Date range */}
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <Calendar className="h-3.5 w-3.5 shrink-0" />
                <span>{promotion.start_date} to {promotion.expiry_date}</span>
            </div>

            <div className="h-px bg-gray-100" />

            {/* Description */}
            <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">{promotion.description}</p>

            {/* Related Products */}
            {productLabels.length > 0 && (
                <div className="space-y-1.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Related Products</p>
                    <div className="flex flex-wrap gap-1">
                        {visibleProducts.map((label) => (
                            <span key={label} className="rounded px-2 py-0.5 text-[10px] font-medium border border-gray-200 bg-white text-gray-600">
                                {label}
                            </span>
                        ))}
                        {!expanded && extraCount > 0 && (
                            <button
                                onClick={() => setExpanded(true)}
                                className="rounded px-2 py-0.5 text-[10px] font-medium border border-gray-200 bg-white text-indigo-500 hover:bg-indigo-50"
                            >
                                +{extraCount}
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                <button className="text-xs font-medium text-indigo-600 hover:text-indigo-800 hover:underline underline-offset-2">
                    View Details
                </button>
                <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                        onClick={() => onEdit(promotion)}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-gray-400 shadow-sm ring-1 ring-gray-200 hover:bg-indigo-50 hover:text-indigo-500 hover:ring-indigo-200 transition-all"
                        title="Edit"
                    >
                        <Pencil className="h-3 w-3" />
                    </button>
                    <button
                        onClick={() => onDelete(promotion)}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-gray-300 shadow-sm ring-1 ring-gray-200 hover:bg-red-50 hover:text-red-500 hover:ring-red-200 transition-all"
                        title="Delete"
                    >
                        <Trash2 className="h-3 w-3" />
                    </button>
                </div>
            </div>
        </div>
    );
}

// ── Main component ────────────────────────────────────────────────────────────

export function PromotionsTab({ promotions = [], partnerId, productOptions = [] }: PromotionsTabProps) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);

    const openAdd = () => { setEditingPromotion(null); setModalOpen(true); };
    const openEdit = (p: Promotion) => { setEditingPromotion(p); setModalOpen(true); };

    const handleDelete = (p: Promotion) => {
        if (!confirm(`Delete "${p.title}"?`)) return;
        router.delete(`/partners/${partnerId}/promotions/${p.id}`, { preserveScroll: true });
    };

    const handleModalClose = (open: boolean) => {
        if (!open) setEditingPromotion(null);
        setModalOpen(open);
    };

    return (
        <div className="space-y-4">
            <div>
                <Button variant="default" size="sm" className="gap-1.5 text-xs" onClick={openAdd}>
                    <Plus className="h-3.5 w-3.5" />
                    Add New
                </Button>
            </div>

            {promotions.length === 0 ? (
                <EmptyState onAdd={openAdd} />
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {promotions.map(p => (
                        <PromotionCard
                            key={p.id}
                            promotion={p}
                            productOptions={productOptions}
                            onEdit={openEdit}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}

            <AddPromotionModal
                open={modalOpen}
                onOpenChange={handleModalClose}
                partnerId={partnerId}
                editing={editingPromotion}
                productOptions={productOptions}
            />
        </div>
    );
}