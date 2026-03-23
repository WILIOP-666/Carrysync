import * as React from 'react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

type NumberInputProps = React.ComponentProps<'input'>;

export function NumberInput({ className, type = 'number', ...props }: NumberInputProps) {
    const inputRef = React.useRef<HTMLInputElement>(null);

    const handleStepperClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        const input = inputRef.current;
        if (!input) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const isUpperHalf = e.clientY < rect.top + rect.height / 2;

        if (isUpperHalf) {
            input.stepUp();
        } else {
            input.stepDown();
        }

        // Trigger React onChange listeners on controlled inputs.
        input.dispatchEvent(new Event('input', { bubbles: true }));
    };

    return (
        <div className="relative">
            <Input
                ref={inputRef}
                type={type}
                className={cn('crm-number-input pr-8', className)}
                {...props}
            />
            <button
                type="button"
                onClick={handleStepperClick}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-crm-grey-h4 opacity-80 hover:opacity-100"
                aria-label="Adjust number"
            >
                <svg
                    width="11"
                    height="18"
                    viewBox="0 0 13 22"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                >
                    <path
                        d="M10.1184 7.57271L8.37964 5.83396L7.31798 4.76687C6.86839 4.31729 6.13714 4.31729 5.68756 4.76687L2.88173 7.57271C2.51339 7.94104 2.77881 8.56938 3.29339 8.56938H6.33214H9.70673C10.2267 8.56938 10.4867 7.94104 10.1184 7.57271Z"
                        fill="#CECED3"
                    />
                    <path
                        d="M9.70665 13.4297H6.33207H3.29332C2.77332 13.4297 2.51332 14.058 2.88165 14.4264L5.68749 17.2322C6.13707 17.6818 6.86832 17.6818 7.3179 17.2322L8.38499 16.1651L10.1237 14.4264C10.4867 14.058 10.2267 13.4297 9.70665 13.4297Z"
                        fill="#CECED3"
                    />
                </svg>
            </button>
        </div>
    );
}
