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
import { AgreementsTab } from "@/components/partner/AgreementsTab";
import { ContactsTab } from "@/components/partner/ContactsTab";
import { DocumentsTab, type PartnerDocument } from "@/components/partner/DocumentTab";
import type { CloudDocument } from "@/components/partner/CloudPickerModal";
import type { Contact } from "@/components/partner/ContactsTab";
import { NotesTermsTab } from "@/components/partner/NotesTermsTab";
import type { Note } from "@/components/partner/NotesTermsTab";
import type { Branch } from "@/components/partner/BranchesTab";
import { AccountsTab } from "@/components/partner/AccountsTab";
import type { Invoice } from "@/components/partner/AccountsTab";
import { AppointmentsTab, type Appointment } from "@/components/partner/AppointmentsTab";
import { ConversationsTab } from "@/components/partner/ConversationsTab";
import type { Conversation } from "@/components/partner/ConversationsTab";
import { TasksTab } from "@/components/partner/TasksTab";
import type { Task } from "@/components/partner/TasksTab";
import { OtherInformationTab, type OtherInfo } from "@/components/partner/OtherInformationTab";
import { PromotionsTab, type Promotion } from "@/components/partner/PromotionsTab";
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
import { router } from "@inertiajs/react";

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

export interface AgreementInfo {
  contract_expiry_date?: string;
  representing_regions?: string[];
  commission_percentage?: string;
  default_super_agent?: string;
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

interface SuperAgentOption {
  value: string;
  label: string;
}

interface PageProps {
  partner: PartnerSummary;
  applications: ApplicationRow[];
  stats: PartnerStats;
  chartData: ChartPoint[];
  products: ProductRow[];
  productStats: ProductStats;
  agreement: AgreementInfo | null;
  superAgents?: SuperAgentOption[];
  contacts?: Contact[];
  branchOptions?: Array<{ value: string; label: string }>;
  notes?: Note[];
  documents?: PartnerDocument[];
  cloudDocuments?: CloudDocument[];
  appointments?: Appointment[];
  inviteeOptions?: Array<{ value: string; label: string }>;
  invoices?: Invoice[];
  conversations?: Conversation[];
  tasks?: Task[];
  assigneeOptions: Array<{ value: string; label: string; avatar?: string }>;
  otherInformation?: OtherInfo[];
  promotions?: Promotion[];
  productOptions?: Array<{ value: string; label: string }>;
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
        <StatCard icon={<EnrolledIcon />} label="Total Enrolled" value={String(productStats.in_progress)} iconBgColor="#E6DA3D" />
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
  agreement,
  superAgents,
  partnerId,
  contacts,
  branchOptions,
  notes,
  documents,
  cloudDocuments,
  appointments,
  inviteeOptions,
  partnerName,
  invoices,
  conversations,
  tasks,
  otherInformation,
  assigneeOptions,
  promotions,
  productOptions,
}: {
  activeTab: string;
  applications: ApplicationRow[];
  stats: PartnerStats;
  chartData: ChartPoint[];
  products: ProductRow[];
  productStats: ProductStats;
  branches: Branch[];
  agreement?: AgreementInfo;
  superAgents?: SuperAgentOption[];
  partnerId: number;
  contacts: Contact[];
  branchOptions: Array<{ value: string; label: string }>;
  notes: Note[];
  documents: PartnerDocument[];
  cloudDocuments: CloudDocument[];
  appointments: Appointment[];
  inviteeOptions: Array<{ value: string; label: string }>;
  partnerName: string;
  invoices: Invoice[];
  conversations: Conversation[];
  tasks: Task[];
  assigneeOptions: Array<{ value: string; label: string; avatar?: string }>;
  otherInformation?: OtherInfo[];
  promotions?: Promotion[];
  productOptions: Array<{ value: string; label: string }>;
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
  if (activeTab === "Agreements") {
    return (
      <AgreementsTab
        partnerId={partnerId}
        initialData={{
          contractExpiryDate: agreement?.contract_expiry_date ?? "",
          representingRegions: agreement?.representing_regions ?? [],
          commissionPercentage: agreement?.commission_percentage ?? "0.00",
          defaultSuperAgent: agreement?.default_super_agent ?? "",
        }}
        superAgentOptions={superAgents}
      />
    );
  }
  if (activeTab === "Contacts") {
    return (
      <ContactsTab
        contacts={contacts}
        partnerId={partnerId}
        branchOptions={branchOptions}
        onEmailContact={(c) => console.log("Email contact", c)}
      />
    );
  }
  if (activeTab === "Notes & Terms") {
    return (
      <NotesTermsTab
        notes={notes}
        partnerId={partnerId}
        onDelete={(id) => {
          if (!confirm("Delete this note?")) return;
          router.delete(`/partners/${partnerId}/notes/${id}`, {
            preserveScroll: true,
          });
        }}
        onEdit={(note) => console.log("Edit note", note)} // edit is handled inside AddNoteModal already
      />
    );
  }
  if (activeTab === "Documents") {
    return <DocumentsTab documents={documents} cloudDocuments={cloudDocuments} partnerId={partnerId} />;
  }
  if (activeTab === "Appointments") {
    return (
      <AppointmentsTab
        appointments={appointments}
        partnerId={partnerId}
        partnerName={partnerName}
        inviteeOptions={inviteeOptions}
      />
    );
  }
  if (activeTab === "Accounts") {
    return <AccountsTab invoices={invoices} partnerId={partnerId} />;
  }
  if (activeTab === "Conversations") {
    return <ConversationsTab conversations={conversations} partnerId={partnerId} />;
  }
  if (activeTab === "Tasks") {
    return <TasksTab tasks={tasks} partnerId={partnerId} assigneeOptions={assigneeOptions} />;
  }
  if (activeTab === "Other Information") {
    return <OtherInformationTab items={otherInformation} partnerId={partnerId} />;
  }
  if (activeTab === "Promotions") {
    return <PromotionsTab promotions={promotions} partnerId={partnerId} productOptions={productOptions} />;
  }
  return <ComingSoon tabName={activeTab} />;
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function show() {
  const props = usePage<PageProps>().props as PageProps;
  const { partner, applications, stats, chartData, products, productStats } = props;
  const agreement = props.agreement as AgreementInfo | null;
  const superAgents: SuperAgentOption[] = (props.superAgents as SuperAgentOption[]) ?? [];
  const contacts: Contact[] = (props.contacts as Contact[]) ?? [];
  const branchOptions: Array<{ value: string; label: string }> = (props.branchOptions as Array<{ value: string; label: string }>) ?? [];
  const notes: Note[] = (props.notes as Note[]) ?? [];
  const documents: PartnerDocument[] = (props.documents as PartnerDocument[]) ?? [];
  const cloudDocuments: CloudDocument[] = (props.cloudDocuments as CloudDocument[]) ?? [];
  const appointments: Appointment[] = (props.appointments as Appointment[]) ?? [];
  const inviteeOptions: Array<{ value: string; label: string }> = (props.inviteeOptions as Array<{ value: string; label: string }>) ?? [];
  const invoices: Invoice[] = (props.invoices as Invoice[]) ?? [];
  const conversations: Conversation[] = (props.conversations as Conversation[]) ?? [];
  const tasks: Task[] = (props.tasks as Task[]) ?? [];
  const assigneeOptions = (props.assigneeOptions as Array<{ value: string; label: string; avatar?: string }>) ?? [];
  const otherInformation: OtherInfo[] = (props.otherInformation as OtherInfo[]) ?? [];
  const promotions: Promotion[] = (props.promotions as Promotion[]) ?? [];
  const productOptions: Array<{ value: string; label: string }> =
    (props.productOptions as Array<{ value: string; label: string }>) ?? [];
  const [activeTab, setActiveTab] = useState("Applications");
  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={partner.partner_name} />
      <div className="min-h-screen bg-white">

        {/* Back button */}
        <div className="border-b border-gray-100 px-6 sm:px-6 py-2">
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
        <div className="w-full px-6 sm:px-6 py-6">
          <TabContent
            activeTab={activeTab}
            applications={applications}
            stats={stats}
            chartData={chartData}
            products={products}
            productStats={productStats}
            branches={partner.partner_branches ?? []}
            agreement={agreement ?? undefined}
            superAgents={superAgents}
            partnerId={partner.partner_id}
            contacts={contacts}
            branchOptions={branchOptions}
            notes={notes}
            documents={documents}
            cloudDocuments={cloudDocuments}
            appointments={appointments}
            inviteeOptions={inviteeOptions}
            partnerName={partner.partner_name}
            invoices={invoices}
            conversations={conversations}
            tasks={tasks}
            assigneeOptions={assigneeOptions}
            otherInformation={otherInformation}
            promotions={promotions}
            productOptions={productOptions}
          />
        </div>
      </div>
    </AppLayout>
  );
}