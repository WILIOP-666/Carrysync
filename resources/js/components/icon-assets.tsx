import { cn } from "@/lib/utils";

type IconAssetsProps = {
    name: string;
    className?: string;
};

export function IconAssets({ name, className }: IconAssetsProps) {
    return (
        <img
            src={`/assets/${name}.svg`}
            alt={name}
            className={cn("w-[18px] h-[18px] object-contain", className)}
        />
    );
}

export const KebabIcon = () => (
    <IconAssets name="Icon" className="w-[16px] h-[16px]" />
);
