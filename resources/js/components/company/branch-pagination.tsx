import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function BranchPagination() {
    return (
        <div className="mb-16 flex items-center justify-between border-t px-6 py-6">
            <Button variant="ghost" className="gap-2">
                <ChevronLeft className="h-4 w-4" />
                Previous
            </Button>

            <div className="flex items-center gap-2">
                <Button variant="default" size="sm">
                    1
                </Button>
                <Button variant="ghost" size="sm">
                    2
                </Button>
                <Button variant="ghost" size="sm">
                    3
                </Button>
                <span className="text-gray-500">...</span>
                <Button variant="ghost" size="sm">
                    8
                </Button>
                <Button variant="ghost" size="sm">
                    9
                </Button>
                <Button variant="ghost" size="sm">
                    10
                </Button>
            </div>

            <Button variant="ghost" className="gap-2">
                Next
                <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
    );
}
