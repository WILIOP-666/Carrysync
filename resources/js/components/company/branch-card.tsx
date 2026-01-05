import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PencilIcon } from '@/components/icons/pencil-icon';

interface Branch {
    id: number;
    name: string;
    location: string;
    email: string;
    phone: string;
    logo?: string;
    tags: { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'warning' | 'info' }[];
}

interface BranchCardProps {
    branch: Branch;
    onEdit: (branch: Branch) => void;
}

export function BranchCard({ branch, onEdit }: BranchCardProps) {
    return (
        <Card className="relative overflow-hidden ">
            <CardContent className="px-7 py-1">
                <div className="space-y-4">
                    {/* Logo and Edit Button */}
                    <div className="flex items-start justify-between">
                        <div className="flex size-16 items-center justify-center rounded-lg overflow-hidden bg-linear-to-br from-blue-500 to-purple-600">
                            {branch.logo ? (
                                <img 
                                    src={branch.logo} 
                                    alt={branch.name}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <span className="text-2xl font-bold text-white">
                                    {branch.name.charAt(0)}
                                </span>
                            )}
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 "
                            onClick={() => onEdit(branch)}
                        >
                            <PencilIcon className="size-4 border-gray-300 rounded" />
                        </Button>
                    </div>

                    {/* Branch Info */}
                    <div className="space-y-1">
                        <h3 className="font-semibold leading-tight">
                            {branch.name}
                        </h3>
                        <p className="text-xs">
                            {branch.location}
                        </p>
                        <p className="text-xs">
                             <span>{branch.email}</span> . <span>{branch.phone}</span>
                        </p>
                        <p className="text-xs">
                            
                        </p>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2">
                        {branch.tags.map((tag, index) => (
                            <Badge
                                key={index}
                                variant={tag.variant}
                                className="text-xs"
                            >
                                {tag.label}
                            </Badge>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export type { Branch };
