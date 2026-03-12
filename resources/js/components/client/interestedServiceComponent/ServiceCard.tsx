import { IconAssets } from '@/components/icon-assets';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Pencil } from 'lucide-react';


interface ServiceCardProps {
    service: any; // You might want to define a strict type here later
    onEdit: (service: any) => void;
}

const getStatusColors = (status: string) => {
    switch (status) {
        case 'In Draft': return 'bg-blue-50 text-blue-600 border-blue-200';
        case 'Active': return 'bg-green-50 text-green-600 border-green-200';
        case 'On Hold': return 'bg-orange-50 text-orange-600 border-orange-200';
        case 'Cancelled': return 'bg-red-50 text-red-600 border-red-200';
        default: return 'bg-gray-50 text-gray-600 border-gray-200';
    }
};

const formatToDDMMYYYY = (dateStr: string) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) {
        // Fallback for strict YYYY-MM-DD strings
        const parts = dateStr.split('T')[0].split('-');
        if (parts.length === 3) return `${parts[2]} - ${parts[1]} - ${parts[0]}`;
        return dateStr;
    }
    return `${String(d.getDate()).padStart(2, '0')} - ${String(d.getMonth() + 1).padStart(2, '0')} - ${d.getFullYear()}`;
};

export default function ServiceCard({ service, onEdit }: ServiceCardProps) {
    return (
        <Card className="p-4 hover:shadow-md transition-shadow">
            {/* Card Header */}
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-500">
                       <IconAssets name="Services-bold"/>
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-gray-900 line-clamp-1">{service.product || service.name}</h3>
                        <p className="text-xs text-gray-500">{service.serviceId}</p>
                    </div>
                </div>
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-gray-400 hover:text-gray-600"
                    onClick={() => onEdit(service)}
                >
                    <IconAssets name="edit-purple"/>
                </Button>
            </div>

            {/* Card Body */}
            <div className="space-y-2 mb-4">
                <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Partner</span>
                    <span className="font-medium text-gray-900 truncate max-w-40">{service.partner}</span>
                </div>
                <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Product</span>
                    <span className="font-medium text-gray-900 truncate max-w-40">{service.product}</span>
                </div>
                <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Exp. Win Date</span>
                    <span className="font-medium text-gray-900">
                        {(service.expected_win_date || service.winDate) 
                            ? formatToDDMMYYYY(service.expected_win_date || service.winDate)
                            : '-'}
                    </span>
                </div>
            </div>

            {/* Card Footer */}
            <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-500">Status</span>
                <Badge variant="outline" className={`font-medium text-[10px] px-2 py-0.5 ${getStatusColors(service.status)}`}>
                    {service.status}
                </Badge>
            </div>
        </Card>
    );
}
