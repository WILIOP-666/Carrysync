import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Pencil } from 'lucide-react';

interface ServiceCardProps {
    service: any; // You might want to define a strict type here later
    onEdit: (service: any) => void;
}

export default function ServiceCard({ service, onEdit }: ServiceCardProps) {
    return (
        <Card className="p-4 hover:shadow-md transition-shadow">
            {/* Card Header */}
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <path d="M9 3v18" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-gray-900 line-clamp-1">{service.name}</h3>
                        <p className="text-xs text-gray-500">{service.serviceId}</p>
                    </div>
                </div>
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-gray-400 hover:text-gray-600"
                    onClick={() => onEdit(service)}
                >
                    <Pencil className="w-4 h-4" />
                </Button>
            </div>

            {/* Card Body */}
            <div className="space-y-2 mb-4">
                <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Partner</span>
                    <span className="font-medium text-gray-900 truncate max-w-[120px]">{service.partner}</span>
                </div>
                <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Product</span>
                    <span className="font-medium text-gray-900 truncate max-w-[120px]">{service.product}</span>
                </div>
                <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Exp. Win Date</span>
                    <span className="font-medium text-gray-900">{service.winDate}</span>
                </div>
            </div>

            {/* Card Footer */}
            <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-500">Status</span>
                <Badge variant="outline" className="bg-gray-50 text-gray-600 font-medium border-gray-200 text-[10px] px-2 py-0.5">
                    {service.status}
                </Badge>
            </div>
        </Card>
    );
}
