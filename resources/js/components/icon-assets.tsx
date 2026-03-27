import { cn } from "@/lib/utils";

type IconAssetsProps = {
    name: string;
    className?: string;
};

export function IconAssets({ name, className }: IconAssetsProps) {
    return (
        <img
            src={`/Assets/${name}.svg`}
            alt={name}
            aria-hidden="true"
            className={cn("w-5 h-5 object-contain", className)}
        />
    );
}

export const KebabIcon = () => (
    <IconAssets name="Icon" className="w-5 h-5" />
);
