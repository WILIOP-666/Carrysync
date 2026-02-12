import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { MoreVertical, Paperclip, HelpCircle } from 'lucide-react'
import { IconAssets } from '@/components/icon-assets'

import EditEmailTemplateModal from './EditEmailTemplateModal'
import DeleteTemplateModal from './DeleteTemplateModal'

type EmailTemplate = {
  id: number
  title: string
  body: string
  active: boolean
  attachments: number
}

const templates: EmailTemplate[] = [
  {
    id: 1,
    title: 'Congratulation {client_first_name}, your visa has been granted',
    body: `Hi {client_first_name},

Congratulation !! We are so glad to inform you that your visa has been granted. Please contact your counselor – {client_assignee_name} for further details.

In the meantime, please feel free to contact us, if you need any further help.

Best Regards,
{company_name} Team`,
    active: true,
    attachments: 4,
  },
  {
    id: 2,
    title: 'Congratulation {client_first_name}, your visa has been granted',
    body: `Hi {client_first_name},

Congratulation !! We are so glad to inform you that your visa has been granted.`,
    active: false,
    attachments: 4,
  },
    {
    id: 3,
    title: 'Congratulation {client_first_name}, your visa has been granted',
    body: `Hi {client_first_name},

Congratulation !! We are so glad to inform you that your visa has been granted.`,
    active: false,
    attachments: 4,
  },
    {
    id: 4,
    title: 'Congratulation {client_first_name}, your visa has been granted',
    body: `Hi {client_first_name},

Congratulation !! We are so glad to inform you that your visa has been granted.`,
    active: false,
    attachments: 4,
  },
    {
    id: 5,
    title: 'Congratulation {client_first_name}, your visa has been granted',
    body: `Hi {client_first_name},

Congratulation !! We are so glad to inform you that your visa has been granted.`,
    active: false,
    attachments: 4,
  },
    {
    id: 6,
    title: 'Congratulation {client_first_name}, your visa has been granted',
    body: `Hi {client_first_name},

Congratulation !! We are so glad to inform you that your visa has been granted. Please contact your counselor – {client_assignee_name} for further details.

In the meantime, please feel free to contact us, if you need any further help.

Best Regards,
{company_name} Team`,
    active: false,
    attachments: 4,
  },

]

export default function EmailTemplateList() {
  const [openMenuId, setOpenMenuId] = useState<number | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] =
    useState<EmailTemplate | null>(null)

  const handleEdit = (tpl: EmailTemplate) => {
    setSelectedTemplate(tpl)
    setEditOpen(true)
    setOpenMenuId(null)
  }

  const handleDelete = (tpl: EmailTemplate) => {
    setSelectedTemplate(tpl)
    setDeleteOpen(true)
    setOpenMenuId(null)
  }

  return (
    <>
      <div className="grid items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            className={`flex h-full rounded-xl bg-slate-50 p-4 ${
              tpl.active ? 'border border-green-400' : 'border border-transparent'
            }`}
          >
            <div className="flex w-full flex-col">
              {/* ===== OUTER HEADER ===== */}
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">
                  Template Type
                </span>
                <IconAssets
                  name="Shape"
                  className="h-4 w-4 text-muted-foreground"
                />
              </div>

              <Card className="flex h-full flex-col overflow-hidden rounded-lg border border-gray-200 bg-white">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm font-medium text-gray-900">
                    Template Title
                  </span>

                  <div className="relative">
                    <MoreVertical
                      className="h-4 w-4 cursor-pointer text-muted-foreground"
                      onClick={() =>
                        setOpenMenuId(
                          openMenuId === tpl.id ? null : tpl.id
                        )
                      }
                    />

                    {openMenuId === tpl.id && (
                      <div className="absolute right-0 z-20 mt-2 w-32 rounded-md border bg-white shadow">
                        <button
                          onClick={() => handleEdit(tpl)}
                          className="block w-full px-3 py-2 text-left text-sm hover:bg-gray-100"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(tpl)}
                          className="block w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-gray-100"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t" />

                {/* BODY */}
                <div className="flex-1 space-y-4 px-4 py-4 text-sm leading-relaxed text-gray-700">
                  <p className="font-medium">{tpl.title}</p>

                  <div className="space-y-3 text-muted-foreground">
                    {tpl.body.split('\n\n').map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </div>

                {/* FOOTER */}
                <div className="mt-auto flex items-center justify-between border-t bg-gray-50 px-4 py-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div
                      className={`h-5 w-9 rounded-full p-0.5 ${
                        tpl.active ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                    >
                      <div
                        className={`h-4 w-4 rounded-full bg-white transition ${
                          tpl.active ? 'translate-x-4' : ''
                        }`}
                      />
                    </div>
                    <span>{tpl.active ? 'Active' : 'Inactive'}</span>
                    <HelpCircle className="h-3.5 w-3.5" />
                  </div>

                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Paperclip className="h-4 w-4" />
                    Attachments ({tpl.attachments})
                  </div>
                </div>
              </Card>
            </div>
          </div>
        ))}
      </div>

      <EditEmailTemplateModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
      />

      <DeleteTemplateModal
        open={deleteOpen}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          setDeleteOpen(false)
          console.log('Deleted:', selectedTemplate)
        }}
      />
    </>
  )
}
