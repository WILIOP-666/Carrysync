import { useCallback, useState } from "react";
import { useDropzone, FileRejection } from "react-dropzone";
import { X } from "lucide-react";

type DropzoneProps = {
  onChange: (files: File[]) => void;
};

type PreviewFile = File & {
  preview: string;
};

export default function Dropzone({ onChange }: { onChange: (files: File[]) => void }) {
  const [files, setFiles] = useState<PreviewFile[]>([]);

  const onDrop = useCallback(
    (acceptedFiles: File[], _rejected: FileRejection[]) => {
      const mapped = acceptedFiles.map((file) =>
        Object.assign(file, {
          preview: URL.createObjectURL(file),
        })
      ) as PreviewFile[];

      const newFiles = [...files, ...mapped];
      setFiles(newFiles);
      onChange(newFiles);
    },
    [files, onChange]
  );

  const removeFile = (name: string) => {
    const updated = files.filter((f) => f.name !== name);
    setFiles(updated);
    onChange(updated);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: true,
  });

  return (
    <div>
      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-6 cursor-pointer transition
          ${
            isDragActive
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 hover:bg-gray-100"
          }`}
      >
        <input {...getInputProps()} />

        <p className="text-center text-gray-600">
          {isDragActive ? "Drop the files…" : "Drag & drop or click to upload"}
        </p>
      </div>

      {/* Preview */}
      <div className="mt-4 grid grid-cols-3 gap-4">
        {files.map((file) => (
          <div
            key={file.name}
            className="relative rounded-lg overflow-hidden border shadow"
          >
            <img
              src={file.preview}
              className="w-full h-32 object-cover"
              alt={file.name}
            />

            <button
              type="button"
              onClick={() => removeFile(file.name)}
              className="absolute top-1 right-1 bg-white rounded-full p-1 shadow"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
