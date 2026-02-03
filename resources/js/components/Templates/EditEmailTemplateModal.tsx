import { useState } from 'react'
import { IconAssets } from '@/components/icon-assets'

export default function EditEmailTemplateModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const [sourceOpen, setSourceOpen] = useState(false)
  const [showUpload, setShowUpload] = useState(false)
  const [uploadSource, setUploadSource] =
    useState<'local' | 'cloud' | null>(null)

  if (!open) return null

  return (
    <>
      <div className="fixed inset-0 z-[9000] bg-black/50" />

      <div className="fixed inset-0 z-[9001] flex justify-center">
        <div className="relative mt-[6vh] w-full max-w-5xl rounded-xl bg-white shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b px-6 py-4">
            <h2 className="text-lg font-semibold">
              Edit Email Templates
            </h2>
            <button onClick={onClose}>
              <IconAssets
                name="Round close"
                className="h-5 w-5 text-gray-500"
              />
            </button>
          </div>

          <div className="space-y-4 px-6 py-6">
            <input
              className="w-full rounded-md border px-3 py-2"
              placeholder="Template Group *"
            />
            <input
              className="w-full rounded-md border px-3 py-2"
              placeholder="Template Title *"
            />
            <input
              className="w-full rounded-md border px-3 py-2"
              placeholder="Subject *"
            />

            <textarea
              rows={8}
              className="w-full rounded-md border px-3 py-2"
              placeholder="Email content..."
            />

            <div className="relative">
              <button
                onClick={() => setSourceOpen(!sourceOpen)}
                className="flex items-center gap-1.5 text-sm font-medium text-gray-900"
              >
                Upload Attachments
                <IconAssets
                  name="InfoCircle"
                  className="h-4 w-4 text-gray-400"
                />
              </button>

              {/* Dropdown */}
              {sourceOpen && (
                <div className="absolute z-20 mt-2 w-56 rounded-md border bg-white shadow">
                  <button
                    onClick={() => {
                      setUploadSource('local')
                      setShowUpload(true)
                      setSourceOpen(false)
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50"
                  >
                    <IconAssets
                      name="Local upload"
                      className="h-5 w-5 text-gray-600"
                    />
                    Local Device
                  </button>

                  <button
                    onClick={() => {
                      setUploadSource('cloud')
                      setShowUpload(true)
                      setSourceOpen(false)
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50"
                  >
                    <IconAssets
                      name="Cloud-upload"
                      className="h-5 w-5 text-gray-600"
                    />
                    NPS Cloud
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-4 border-t px-6 py-4">
            <button
              onClick={onClose}
              className="text-sm text-indigo-600"
            >
              Cancel
            </button>
            <button className="rounded-md bg-indigo-600 px-5 py-2 text-sm text-white">
              Save
            </button>
          </div>


          {showUpload && (
            <div className="absolute inset-y-0 right-0 z-30 w-1/2 border-l bg-gray-50 shadow-xl">
              {/* Upload Header */}
              <div className="flex items-center justify-between border-b px-5 py-4">
                <h3 className="text-sm font-semibold">
                  {uploadSource === 'cloud'
                    ? 'Upload from NPS Cloud'
                    : 'Upload from your device'}
                </h3>
                <button onClick={() => setShowUpload(false)}>
                  <IconAssets
                    name="round close"
                    className="h-4 w-4 text-gray-500"
                  />
                </button>
              </div>

              {/* Upload Content */}
              <div className="space-y-4 p-5">
                <div className="rounded-lg border-2 border-dashed bg-white p-6 text-center">
                  <IconAssets
                    name="cloud-upload"
                    className="mx-auto h-8 w-8 text-indigo-500"
                  />
                  <p className="mt-2 text-sm font-medium text-indigo-600">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PNG, JPG or PDF (max. 2mb)
                  </p>
                </div>

                <p className="text-xs text-gray-500">
                  Uploaded files will be attached to this email
                  template.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
