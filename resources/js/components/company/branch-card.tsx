import { PencilIcon } from '@/components/icons/pencil-icon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { type Branch } from '@/types/branch';

interface BranchCardProps {
    branch: Branch;
    onEdit: (branch: Branch) => void;
}

export function BranchCard({ branch, onEdit }: BranchCardProps) {
    // Helper function to get branch tags
    const getBranchTags = () => {
        const tags: {
            label: string;
            variant:
            | 'default'
            | 'secondary'
            | 'destructive'
            | 'outline'
            | 'warning'
            | 'info';
        }[] = [];

        if (branch.branch_type === 'head_office') {
            tags.push({ label: 'Head Office', variant: 'warning' });
        }

        if (branch.city) {
            tags.push({ label: branch.city, variant: 'info' });
        }

        return tags;
    };

    return (
        <Card className="relative overflow-hidden border transition-[shadow,border-color] duration-200 ease-in hover:border-primary hover:shadow-md rounded-lg">

            <CardContent className="p-6">
                <div className="space-y-4">
                    {/* Logo and Edit Button */}
                    <div className="flex items-start justify-between">
                        <div className="relative flex size-16 items-center justify-center overflow-hidden rounded-lg bg-crm-stroke-hard">
                            <span className="text-2xl font-bold text-white">
                                {branch.office_name.charAt(0)}
                            </span>
                            {branch.profile_url ? (
                                <img
                                    key={branch.profile_url}
                                    src={branch.profile_url}
                                    alt={branch.office_name}
                                    className="absolute inset-0 h-full w-full object-cover"
                                    onError={(event) => {
                                        event.currentTarget.style.display = 'none';
                                    }}
                                />
                            ) : null}
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 border-1 [&_svg]:text-primary hover:border-primary transition-colors duration-200"
                            onClick={() => onEdit(branch)}
                        >
                            <PencilIcon className="size-4 rounded border-gray-300" />
                        </Button>
                    </div>

                    {/* Branch Info */}
                    <div className="space-y-1">
                        <h3 className="leading-tight font-semibold">
                            {branch.office_name}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            {branch.address}, {branch.city}, {branch.state} -{' '}
                            {branch.zipcode}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {branch.emails?.[0]?.email_address || branch.email_address}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {branch.phones?.[0]
                                ? `${branch.phones[0].phone_code} ${branch.phones[0].phone_number}`
                                : branch.phone_number}
                        </p>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2">
                        {getBranchTags().map((tag, index) => (
                            <Badge
                                key={index}
                                variant={tag.variant}
                                className="text-xs"
                            >
                                {tag.label}
                            </Badge>
                        ))}
                        {branch.is_active && (
                            <Badge variant="secondary" className="text-xs">
                                Active
                            </Badge>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
