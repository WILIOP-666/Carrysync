import AppLayout from '@/layouts/app-layout'
import { Head } from '@inertiajs/react'
import { useState } from 'react'
import EmailTemplateList from '@/components/Templates/EmailTemplateList'
import SmsTemplateList from '@/components/Templates/SmsTemplateList'
import { BreadcrumbItem } from '@/types'
import { Button } from '@/components/ui/button'

export default function TemplatesIndex() {
  const [activeTab, setActiveTab] = useState<'email' | 'sms'>('email')

  const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Settings', href: '#' },
    { title: 'Templates', href: '/templates' },
  ]

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Templates" />

      <div className="space-y-6 p-6">
        {/*  HEADER  */}
        <div>
          <h1 className="text-xl font-semibold text-indigo-600">
            Templates Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your Custom Templates here.
          </p>
        </div>

        {/*  TAB SWITCH  */}
        <div className="flex gap-2">
          <Button
            variant={activeTab === 'email' ? 'default' : 'outline'}
            onClick={() => setActiveTab('email')}
          >
            Email
          </Button>

          <Button
            variant={activeTab === 'sms' ? 'default' : 'outline'}
            onClick={() => setActiveTab('sms')}
          >
            SMS
          </Button>
        </div>

        {/* CONTENT SWITCH */}
        <div>
          {activeTab === 'email' && <EmailTemplateList />}
          {activeTab === 'sms' && <SmsTemplateList />}
        </div>
      </div>
    </AppLayout>
  )
}
