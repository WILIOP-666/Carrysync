import { useCallback, useState } from "react";
import { useDropzone, FileRejection } from "react-dropzone";
import { X } from "lucide-react";

type DropzoneProps = {
  onChange: (files: File[]) => void;
  multiple?: boolean;
};

type PreviewFile = File & {
  preview: string;
};

export default function Dropzone({ onChange, multiple = true }: DropzoneProps) {
  const [files, setFiles] = useState<PreviewFile[]>([]);

  const onDrop = useCallback(
    (acceptedFiles: File[], _rejected: FileRejection[]) => {
      const mapped = acceptedFiles.map((file) =>
        Object.assign(file, {
          preview: URL.createObjectURL(file),
        })
      ) as PreviewFile[];

      const newFiles = multiple ? [...files, ...mapped] : mapped;
      setFiles(newFiles);
      onChange(newFiles);
    },
    [files, onChange, multiple]
  );

  const removeFile = (name: string) => {
    const updated = files.filter((f) => f.name !== name);
    setFiles(updated);
    onChange(updated);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple,
  });

  return (
    <div
      {...getRootProps()}
      className={`relative flex flex-col items-center justify-center rounded-[12px] border border-[#E5E7EB] bg-white px-6 py-8 text-center cursor-pointer transition-all hover:bg-gray-50
        ${isDragActive ? "border-crm-primary-normal bg-crm-primary-normal/5 ring-4 ring-crm-primary-normal/10" : ""}
      `}
    >
      <input {...getInputProps()} />

      {/* Icon Container bg-white border for the shadow look */}
      <div className="mb-4 flex size-12 items-center justify-center rounded-[10px] border border-[#E5E7EB] bg-white shadow-sm">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6 text-[#1F2937]">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z" />
        </svg>
      </div>

      <div className="flex items-center gap-1 text-[15px] font-medium leading-relaxed">
        <span className="text-crm-primary-normal">Click to upload</span>
        <span className="text-[#374151]">or drag and drop</span>
      </div>

      <p className="mt-1 text-[13px] text-[#6B7280]">
        PNG, JPG or pdf (max. 2mb)
      </p>
    </div>
  );
}
