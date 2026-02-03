import { Button } from '@/components/ui/button'

interface DeleteTemplateModalProps {
  open: boolean
  onCancel: () => void
  onConfirm: () => void
}

export default function DeleteTemplateModal({
  open,
  onCancel,
  onConfirm,
}: {
  open: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[9999] flex justify-center bg-black/50">
      {/* wrapper posisi */}
      <div className="mt-[15vh]">
        <div className="w-full max-w-lg rounded-2xl bg-white px-8 py-6 shadow-2xl">
          <h2 className="text-xl font-semibold text-gray-900">
            Delete
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            Are you sure you want to delete this Template?
          </p>

          <div className="mt-8 flex justify-end gap-4">
            <button
              onClick={onCancel}
              className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              onClick={onConfirm}
              className="rounded-lg bg-red-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-red-600"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
