import { ReactNode } from "react";

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: number | string;
  iconBgColor: string;
}

export function StatCard({ icon, label, value, iconBgColor }: StatCardProps) {
  return (
    <div className="bg-white border border-design-border-light rounded-lg p-6">
      <div className="flex items-start justify-between gap-4">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: iconBgColor }}
        >
          {icon}
        </div>
        <div className="flex-1">
          <p className="text-xs font-medium text-design-text-muted mb-1">{label}</p>
          <p className="text-2xl font-semibold text-design-text-dark">{value}</p>
        </div>
      </div>
    </div>
  );
}
