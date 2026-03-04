// pages/partner/detail.tsx
import { useState } from "react";
import { Navigation } from "@/components/partner/Navigation";
import { OrgHeader } from "@/components/partner/OrgHeader";
import { StatCard } from "@/components/partner/StatCard";
import { YearlyChart } from "@/components/partner/YearlyChart";
import { ClientTable } from "@/components/partner/ClientTable";
import { ProductTable } from "@/components/partner/ProductTable";
import { ComingSoon } from "@/components/partner/ComingSoon";
import { BranchesTab } from "@/components/partner/BranchesTab";
import type { Branch } from "@/components/partner/BranchesTab";
import AppLayout from "@/layouts/app-layout";
import { type BreadcrumbItem } from "@/types";
import { Head, Link, usePage } from "@inertiajs/react";
import { ChevronLeft } from "lucide-react";
import {
  ProgressIcon,
  CompletedIcon,
  DiscontinuedIcon,
  EnrolledIcon,
} from "@/components/partner/Icons";
import type { ProductRow } from "@/components/partner/ProductTable";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ApplicationRow {
  id: string | number;
  name: string;
  assignee: string;
  assignee_avatar?: string | null;
  product: string;
  workflow: string[];
  currentStage: string;
  status: string[];
  addedOn: string;
  lastUpdate: string;
}

export interface PartnerStats {
  in_progress: number;
  completed: number;
  discontinued: number;
  enrolled: number;
}

export interface ProductStats {
  total: number;
  enrolled: number;
  in_progress: number;
  types: number;
}

export interface ChartPoint {
  month: string;
  inProgress: number;
  enrolled: number;
  completed: number;
  discontinued: number;
}

interface PartnerSummary {
  partner_id: number;
  partner_name: string;
  email: string;
  phone: string;
  website: string;
  url: string | null;
  workflows: string[];
  partner_branches?: Branch[];
}

interface PageProps {
  partner: PartnerSummary;
  applications: ApplicationRow[];
  stats: PartnerStats;
  chartData: ChartPoint[];
  products: ProductRow[];
  productStats: ProductStats;
  [key: string]: unknown;
}

// ── Breadcrumbs ───────────────────────────────────────────────────────────────

const breadcrumbs: BreadcrumbItem[] = [
  { title: "Partners", href: "/partners" },
];

// ── Tab content components ────────────────────────────────────────────────────

function ApplicationsTab({
  applications,
  stats,
  chartData,
}: {
  applications: ApplicationRow[];
  stats: PartnerStats;
  chartData: ChartPoint[];
}) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<ProgressIcon />} label="In Progress" value={String(stats.in_progress)} iconBgColor="#FAB55B" />
        <StatCard icon={<CompletedIcon />} label="Completed" value={String(stats.completed)} iconBgColor="#75E0A7" />
        <StatCard icon={<DiscontinuedIcon />} label="Discontinued" value={String(stats.discontinued)} iconBgColor="#FF8372" />
        {/* TODO : change the value of Enrolled when know what is the value of Enrolled */}
        <StatCard icon={<EnrolledIcon />} label="Enrolled" value={String(stats.in_progress)} iconBgColor="#E6DA3D" />
      </div>
      <YearlyChart data={chartData} />
      <div className="max-h-[600px] overflow-y-auto">
        <ClientTable applications={applications} />
      </div>
    </div>
  );
}

function ProductsTab({
  products,
  productStats,
}: {
  products: ProductRow[];
  productStats: ProductStats;
}) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 3H8a2 2 0 00-2 2v2h12V5a2 2 0 00-2-2z" />
            </svg>
          }
          label="Total Products"
          value={String(productStats.total)}
          iconBgColor="#818CF8"
        />
        <StatCard icon={<EnrolledIcon />} label="Total Enrolled" value={String(productStats.enrolled)} iconBgColor="#E6DA3D" />
        <StatCard icon={<ProgressIcon />} label="Total In Progress" value={String(productStats.in_progress)} iconBgColor="#FAB55B" />
        <StatCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h10M7 12h10M7 17h6" />
            </svg>
          }
          label="Product Types"
          value={String(productStats.types)}
          iconBgColor="#6EE7B7"
        />
      </div>
      <ProductTable products={products} />
    </div>
  );
}

function TabContent({
  activeTab,
  applications,
  stats,
  chartData,
  products,
  productStats,
  branches,
}: {
  activeTab: string;
  applications: ApplicationRow[];
  stats: PartnerStats;
  chartData: ChartPoint[];
  products: ProductRow[];
  productStats: ProductStats;
  branches: Branch[];
}) {
  if (activeTab === "Applications") {
    return <ApplicationsTab applications={applications} stats={stats} chartData={chartData} />;
  }
  if (activeTab === "Products") {
    return <ProductsTab products={products} productStats={productStats} />;
  }
  if (activeTab === "Branches") {
    return <BranchesTab branches={branches} />;
  }
  return <ComingSoon tabName={activeTab} />;
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function show() {
  const { partner, applications, stats, chartData, products, productStats } =
    usePage<PageProps>().props;
  const [activeTab, setActiveTab] = useState("Applications");

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={partner.partner_name} />
      <div className="min-h-screen bg-white">

        {/* Back button */}
        <div className="border-b border-gray-100 px-4 sm:px-6 lg:px-8 py-2">
          <Link
            href="/partners"
            className="inline-flex items-center gap-1.5 text-sm text-crm-grey-h3 hover:text-crm-primary-normal transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Partners
          </Link>
        </div>

        <OrgHeader
          name={partner.partner_name}
          email={partner.email}
          phone={partner.phone}
          website={partner.website}
          workflow={partner.workflows.join(", ")}
          avatarUrl={partner.url ?? undefined}
        />
        <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
          <TabContent
            activeTab={activeTab}
            applications={applications}
            stats={stats}
            chartData={chartData}
            products={products}
            productStats={productStats}
            branches={partner.partner_branches ?? []}
          />
        </div>
      </div>
    </AppLayout>
  );
}