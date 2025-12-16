import { Mail, MoreVertical, Maximize2, X } from "lucide-react";
import { Button } from '@/components/ui/button';

interface OrgHeaderProps {
  name: string;
  email: string;
  phone: string;
  website: string;
  avatarUrl?: string;
  workflow?: string;
}

export function OrgHeader({
  name,
  email,
  phone,
  website,
  avatarUrl,
  workflow,
}: OrgHeaderProps) {
  return (
    <div className="bg-white border-b border-design-border-light">
      <div className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6 justify-between">
        {/* Left Section - Avatar and Info */}
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div
            className="w-10 h-10 rounded-full bg-gray-300 flex-shrink-0"
            style={
              avatarUrl
                ? {
                    backgroundImage: `url(${avatarUrl})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }
                : undefined
            }
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-design-text-secondary truncate">{name}</h2>
            <div className="flex flex-wrap items-center gap-1 mt-0.5">
              <a href={`mailto:${email}`} className="text-xs font-medium text-design-blue truncate">
                {email}
              </a>
              <span className="text-gray-400 hidden sm:inline">•</span>
              <span className="text-xs font-medium text-design-text-light truncate">{phone}</span>
            </div>
          </div>
        </div>

        {/* Right Section - Action Buttons and Info */}
        <div className="flex flex-col gap-3 flex-shrink-0 ml-auto">
          {/* Action Buttons */}
          <div className="flex items-center gap-2 justify-end">
            <button className="flex items-center gap-2 px-3 h-9 bg-primary text-white rounded-lg hover:opacity-90 transition-opacity text-xs font-medium whitespace-nowrap">
              <Mail size={16} />
              <span className="hidden sm:inline">Send Email</span>
              <span className="sm:hidden">Email</span>
            </button>
            <button className="w-9 h-9 flex items-center justify-center border-l border-design-border-light hover:bg-gray-50">
              <svg
                className="w-5 h-5 text-design-purple"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M5 7.5L10 12.5L15 7.5" strokeWidth="1.5" stroke="currentColor" fill="none" />
              </svg>
            </button>
            <button className="hidden sm:flex w-6 h-6 items-center justify-center text-design-text-light hover:bg-gray-50">
              <MoreVertical size={20} />
            </button>
            <button className="hidden md:flex w-6 h-6 items-center justify-center text-design-text-muted hover:bg-gray-50">
              <Maximize2 size={20} />
            </button>
            <button className="hidden md:flex w-6 h-6 items-center justify-center text-design-text-light hover:bg-gray-50">
              <X size={20} />
            </button>
          </div>

          {/* Workflow and Website Info */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
            {workflow && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-normal text-design-text-light whitespace-nowrap">Workflow:</span>
                <div className="flex items-center gap-2">
                  <span className="inline-block px-2 py-1 text-xs font-medium text-design-text-secondary border border-design-border-dark rounded-md bg-white">
                    {workflow}
                  </span>
                  <span className="text-xs font-medium text-design-text-secondary">+2</span>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="text-xs font-normal text-design-text-light whitespace-nowrap">Website:</span>
              <span className="text-xs font-medium text-design-text-dark">{website}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
