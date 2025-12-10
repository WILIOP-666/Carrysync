import { useState } from "react";
import { Navigation } from "@/components/partner/Navigation";
import { OrgHeader } from "@/components/partner/OrgHeader";
import { StatCard } from "@/components/partner/StatCard";
import { YearlyChart } from "@/components/partner/YearlyChart";
import { ClientTable } from "@/components/partner/ClientTable";
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import  clients  from '@/routes/clients';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import partners from '@/routes/partners';
import {
  ProgressIcon,
  CompletedIcon,
  DiscontinuedIcon,
  EnrolledIcon,
} from "@/components/partner/Icons";

interface Branch {
    partner_branch_id?: number;
    name: string;
    email: string;
    country: string;
    city: string;
}

interface Partner {
    partner_id: number;
    partner_name: string;
    master_category_id: string;
    partner_type_id: string;
    phone: string;
    currency: string;
    country: string;
    bussiness_registration_number: string;
    commission_report: boolean;
    street: string;
    city: string;
    state: string;
    zip: string;
    email: string;
    fax: string;
    website: string;
    url?: string;
    workflows: Array<{ workflow_id: string }>;
    partner_branches: Branch[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Partners',
        href: '#',
    },
];

export default function show() {
    const [activeTab, setActiveTab] = useState("Applications");
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Clients" />
            <div className="min-h-screen bg-white">
      {/* Organization Header */}
      <OrgHeader
        name="Murdoch Institute of Technology"
        email="mit.wa@murdochinstitute.com"
        phone="+977 1234567898"
        website="www.murdochinstitute.wa.edu.au"
        workflow="Education-Australia"
      />

      {/* Navigation Tabs */}
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={<ProgressIcon />}
            label="In Progress"
            value="450"
            iconBgColor="#FAB55B"
          />
          <StatCard
            icon={<CompletedIcon />}
            label="Completed"
            value="25"
            iconBgColor="#75E0A7"
          />
          <StatCard
            icon={<DiscontinuedIcon />}
            label="Discontinued"
            value="12"
            iconBgColor="#FF8372"
          />
          <StatCard
            icon={<EnrolledIcon />}
            label="Enrolled"
            value="45"
            iconBgColor="#E6DA3D"
          />
        </div>

        {/* Yearly Chart */}
        <div>
          <YearlyChart />
        </div>

        {/* Client Table */}
        <div className="max-h-[600px] overflow-y-auto">
          <ClientTable />
        </div>
      </div>
    </div>
        </AppLayout>
    );
}
