import { useRef, useState } from 'react';

interface UploadedFile {
    id: string;
    name: string;
    size: number;
    type: 'pdf' | 'img';
    progress: number;
}

export default function FileUpload() {
    const [files, setFiles] = useState<UploadedFile[]>([
        {
            id: '1',
            name: 'Tech design requirements.pdf',
            size: 200,
            type: 'pdf',
            progress: 70,
        },
        {
            id: '2',
            name: 'Tech design requirements.img',
            size: 200,
            type: 'img',
            progress: 100,
        },
    ]);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFiles = Array.from(e.dataTransfer.files);
        handleFiles(droppedFiles);
    };

    const handleFileClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const selectedFiles = Array.from(e.target.files);
            handleFiles(selectedFiles);
        }
    };

    const handleFiles = (fileList: File[]) => {
        const newFiles: UploadedFile[] = fileList.map((file, index) => ({
            id: `${Date.now()}-${index}`,
            name: file.name,
            size: Math.round(file.size / 1024), // Convert to KB
            type: file.type.includes('pdf') ? 'pdf' : 'img',
            progress: 0,
        }));

        setFiles([...files, ...newFiles]);

        // Simulate upload progress
        newFiles.forEach((file) => {
            simulateUpload(file.id);
        });
    };

    const simulateUpload = (fileId: string) => {
        let progress = 0;
        const interval = setInterval(() => {
            progress += 10;
            setFiles((prevFiles) =>
                prevFiles.map((file) =>
                    file.id === fileId
                        ? { ...file, progress: Math.min(progress, 100) }
                        : file,
                ),
            );
            if (progress >= 100) {
                clearInterval(interval);
            }
        }, 200);
    };

    const removeFile = (id: string) => {
        setFiles(files.filter((file) => file.id !== id));
    };

    const formatFileSize = (kb: number) => `${kb} KB`;

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#EDEDF3] p-4 sm:p-6">
            <div className="flex w-full max-w-[572px] flex-col gap-4 rounded-lg border border-[#EAECF0] bg-[#EDEDF3] p-6">
                {/* Header */}
                <div className="flex items-center gap-2.5">
                    <h2 className="flex-1 text-sm leading-5 font-medium text-[#101828]">
                        Upload from your device
                    </h2>
                    <button
                        className="flex h-6 w-6 items-center justify-center rounded-full transition-opacity hover:opacity-70"
                        aria-label="Close"
                    >
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M12 21.999C17.5 21.999 22 17.499 22 11.999C22 6.49902 17.5 1.99902 12 1.99902C6.5 1.99902 2 6.49902 2 11.999C2 17.499 6.5 21.999 12 21.999Z"
                                stroke="#979797"
                                strokeWidth="1.33333"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M9.17188 14.8294L14.8319 9.16943"
                                stroke="#979797"
                                strokeWidth="1.38462"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M14.8319 14.8294L9.17188 9.16943"
                                stroke="#979797"
                                strokeWidth="1.33333"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </button>
                </div>

                {/* Upload Content Card */}
                <div className="flex flex-1 flex-col gap-6 overflow-hidden rounded-md bg-white">
                    <div className="flex flex-col gap-6 p-6">
                        {/* Upload Area */}
                        <div className="flex flex-col gap-3">
                            <div
                                className={`flex flex-col items-center gap-6 rounded border border-dashed px-6 py-12 transition-colors ${
                                    isDragging
                                        ? 'border-[#6363AE] bg-blue-50'
                                        : 'border-[#D6DAE1]'
                                }`}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                            >
                                <div className="flex w-full flex-col items-center gap-3">
                                    {/* Icon */}
                                    <div
                                        className="flex items-center justify-center rounded-lg border border-[#EAECF0] bg-white shadow-[0_5px_15px_0_rgba(0,0,0,0.04)]"
                                        style={{ padding: '11px 9px 9px 11px' }}
                                    >
                                        <svg
                                            width="20"
                                            height="20"
                                            viewBox="0 0 20 20"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <path
                                                d="M5.41634 2.0835C4.46459 2.2403 3.77806 2.5318 3.24237 3.07366C2.08301 4.2464 2.08301 6.1339 2.08301 9.90891C2.08301 13.6838 2.08301 15.5713 3.24237 16.7441C4.40175 17.9168 6.26772 17.9168 9.99967 17.9168C13.7316 17.9168 15.5976 17.9168 16.757 16.7441C17.9163 15.5713 17.9163 13.6838 17.9163 9.90891C17.9163 6.1339 17.9163 4.2464 16.757 3.07366C16.2213 2.5318 15.5348 2.2403 14.583 2.0835"
                                                stroke="#344054"
                                                strokeWidth="1.5"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                            <path
                                                d="M7.91699 4.16683C8.3266 3.74541 9.41683 2.0835 10.0003 2.0835M10.0003 2.0835C10.5838 2.0835 11.6741 3.74541 12.0837 4.16683M10.0003 2.0835V8.75016"
                                                stroke="#344054"
                                                strokeWidth="1.5"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                            <path
                                                d="M17.9163 11.25H13.8116C13.1098 11.25 12.5585 11.8363 12.2493 12.456C11.9133 13.1292 11.2404 13.75 9.99967 13.75C8.75892 13.75 8.08612 13.1292 7.75012 12.456C7.44086 11.8363 6.88948 11.25 6.18772 11.25H2.08301"
                                                stroke="#344054"
                                                strokeWidth="1.5"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    </div>

                                    {/* Text */}
                                    <div className="flex w-full flex-col items-center gap-1">
                                        <div className="flex flex-wrap items-start justify-center gap-1">
                                            <button
                                                onClick={handleFileClick}
                                                className="text-sm leading-5 font-medium text-[#6363AE] hover:underline"
                                            >
                                                Click to upload
                                            </button>
                                            <span className="text-sm leading-5 font-medium text-[#475467]">
                                                or drag and drop
                                            </span>
                                        </div>
                                        <p className="text-center text-xs leading-[18px] font-normal text-[#475467]">
                                            PNG, JPG or pdf (max. 2mb)
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Helper text */}
                            <p className="text-xs leading-[18px] font-normal text-[#979797]">
                                Lorem ipsum dolor sit amet consectetur. Volutpat
                                nunc id egestas pharetra orci. Dolor dignissim
                                pulvinar fermentum vel nisi dui.
                            </p>
                        </div>

                        {/* File List */}
                        <div className="flex flex-col gap-4">
                            {files.map((file) => (
                                <div
                                    key={file.id}
                                    className="flex items-center gap-2"
                                >
                                    {/* File Item */}
                                    <div className="relative h-[72px] flex-1 overflow-hidden rounded-xl border border-[#EAECF0] bg-white">
                                        {/* Progress fill */}
                                        {file.progress < 100 && (
                                            <div
                                                className="absolute top-0 left-0 h-full bg-[#FBFBFB] transition-all"
                                                style={{
                                                    width: `${file.progress}%`,
                                                }}
                                            />
                                        )}

                                        {/* Content */}
                                        <div className="relative flex h-full items-start gap-3 p-4">
                                            {/* File Icon */}
                                            <div className="relative h-10 w-10 flex-shrink-0">
                                                <svg
                                                    width="32"
                                                    height="40"
                                                    viewBox="0 0 32 40"
                                                    fill="none"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    className="absolute top-0 left-1"
                                                >
                                                    <path
                                                        d="M0 4C0 1.79086 1.79086 0 4 0H20L32 12V36C32 38.2091 30.2091 40 28 40H4C1.79086 40 0 38.2091 0 36V4Z"
                                                        fill={
                                                            file.type === 'pdf'
                                                                ? '#D53A25'
                                                                : '#6363AE'
                                                        }
                                                    />
                                                    <path
                                                        opacity="0.3"
                                                        d="M20 0L32 12H24C21.7909 12 20 10.2091 20 8V0Z"
                                                        fill="white"
                                                    />
                                                </svg>
                                                <div className="absolute top-[23px] left-1 h-[11px] w-8 text-center text-[9px] leading-normal font-bold text-white">
                                                    {file.type.toUpperCase()}
                                                </div>
                                            </div>

                                            {/* File Info */}
                                            <div className="flex min-w-0 flex-1 flex-col gap-1">
                                                <div className="truncate text-xs leading-[18px] font-medium text-[#101828]">
                                                    {file.name}
                                                </div>
                                                <div className="truncate text-xs leading-[18px] font-medium text-[#475467]">
                                                    {formatFileSize(file.size)}{' '}
                                                    –{' '}
                                                    {file.progress === 100
                                                        ? '100% uploaded'
                                                        : `${file.progress}% uploaded`}
                                                </div>
                                            </div>

                                            {/* Action Icon */}
                                            {file.progress === 100 ? (
                                                <button className="flex h-5 w-5 flex-shrink-0 items-center justify-center transition-opacity hover:opacity-70">
                                                    <svg
                                                        width="20"
                                                        height="20"
                                                        viewBox="0 0 20 20"
                                                        fill="none"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                    >
                                                        <path
                                                            fillRule="evenodd"
                                                            clipRule="evenodd"
                                                            d="M11.749 1.99241C13.0169 0.724534 15.0726 0.724534 16.3404 1.99241C17.6083 3.26029 17.6083 5.31594 16.3404 6.58382L10.0121 12.9122C9.65544 13.2689 9.43762 13.4867 9.19486 13.6761C8.90883 13.8992 8.59935 14.0904 8.2719 14.2465C7.99396 14.3789 7.70171 14.4763 7.22316 14.6358L4.99595 15.3782L4.46123 15.5565C3.9826 15.716 3.45492 15.5914 3.09817 15.2347C2.74142 14.8779 2.61686 14.3503 2.7764 13.8716L3.69704 11.1097C3.85653 10.6312 3.95393 10.3389 4.08638 10.061C4.24244 9.73351 4.43371 9.42403 4.6568 9.13801C4.84616 8.89524 5.064 8.67742 5.42071 8.32074L11.749 1.99241ZM4.96711 14.0702L4.26264 13.3657L4.86966 11.5447C5.04639 11.0145 5.11939 10.7989 5.21479 10.5987C5.33179 10.3532 5.47519 10.1212 5.64244 9.90678C5.77882 9.73194 5.93899 9.57024 6.33418 9.17504L11.2433 4.2659C11.446 4.77422 11.7888 5.38774 12.367 5.9659C12.9451 6.54405 13.5586 6.8869 14.067 7.08953L9.15782 11.9987C8.76263 12.3939 8.60093 12.554 8.42608 12.6904C8.21164 12.8577 7.97962 13.0011 7.73412 13.1181C7.53395 13.2135 7.31838 13.2865 6.78817 13.4632L4.96711 14.0702ZM15.063 6.09351C14.9598 6.07085 14.8308 6.03677 14.6841 5.98588C14.2807 5.84594 13.7502 5.58132 13.2508 5.08201C12.7515 4.5827 12.4869 4.05213 12.347 3.64878C12.2961 3.50209 12.262 3.37306 12.2394 3.26987L12.6329 2.8763C13.4127 2.09657 14.6768 2.09657 15.4566 2.8763C16.2363 3.65602 16.2363 4.92021 15.4566 5.69993L15.063 6.09351ZM2.70802 18.3332C2.70802 17.988 2.98785 17.7082 3.33302 17.7082H16.6664V18.9582H3.33302C2.98785 18.9582 2.70802 18.6783 2.70802 18.3332Z"
                                                            fill="#979797"
                                                        />
                                                    </svg>
                                                </button>
                                            ) : (
                                                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center">
                                                    <div className="relative h-8 w-8">
                                                        <svg
                                                            className="absolute inset-0 animate-spin"
                                                            width="32"
                                                            height="32"
                                                            viewBox="0 0 32 32"
                                                            fill="none"
                                                            xmlns="http://www.w3.org/2000/svg"
                                                        >
                                                            <path
                                                                d="M32 16C32 18.2091 31.5649 20.3955 30.7224 22.4372C29.8799 24.4789 28.6463 26.3348 27.0852 27.8959C25.5241 29.457 23.6682 30.6906 21.6264 31.5331C19.5847 32.3756 17.3983 32.8107 16.189 32.8107C13.9799 32.8107 11.7935 32.3756 9.75177 31.5331C7.71004 30.6906 5.85418 29.457 4.29307 27.8959C2.73197 26.3348 1.49839 24.4789 0.655898 22.4372C-0.186599 20.3955 -0.621666 18.2091 -0.621666 16C-0.621666 13.7909 -0.186599 11.6045 0.655898 9.56277C1.49839 7.52105 2.73197 5.66518 4.29307 4.10408C5.85418 2.54298 7.71005 1.3094 9.75178 0.46691C11.7935 -0.375588 13.9799 -0.810652 16.189 -0.810652C18.3981 -0.810652 20.5845 -0.375586 22.6262 0.466913C24.6679 1.30941 26.5238 2.54298 28.0849 4.10409C29.646 5.66519 30.8796 7.52106 31.7221 9.56278C32.5646 11.6045 32.9997 13.7909 32.9997 16L32 16Z"
                                                                stroke="#6363AE"
                                                                strokeWidth="4"
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeDasharray="0.1 8"
                                                            />
                                                        </svg>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Delete Button */}
                                    <button
                                        onClick={() => removeFile(file.id)}
                                        className="flex-shrink-0 p-2 transition-opacity hover:opacity-70"
                                        aria-label="Remove file"
                                    >
                                        <svg
                                            width="20"
                                            height="20"
                                            viewBox="0 0 20 20"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <path
                                                d="M5.99902 13.9999L13.9989 6"
                                                stroke="#979797"
                                                strokeWidth="1.66667"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                            <path
                                                d="M13.9989 13.9999L5.99902 6"
                                                stroke="#979797"
                                                strokeWidth="1.66667"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-4 border-t-[0.5px] border-[#EAECF0] bg-white px-6 py-3.5 shadow-[0_-2px_5px_0_rgba(0,0,0,0.01)]">
                        <button className="flex items-center rounded-lg shadow-[0_1px_2px_0_rgba(16,24,40,0.05)] transition-opacity hover:opacity-70">
                            <div className="flex items-center gap-2">
                                <span className="text-xs leading-[18px] font-medium text-[#1570EF]">
                                    Cancel
                                </span>
                            </div>
                        </button>
                        <button className="flex items-center rounded-lg bg-[#6363AE] shadow-[0_1px_2px_0_rgba(16,24,40,0.05)] transition-opacity hover:opacity-90">
                            <div className="flex items-center gap-2 px-3.5 py-2.5">
                                <span className="text-xs leading-[18px] font-medium text-white">
                                    Submit
                                </span>
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".png,.jpg,.jpeg,.pdf"
                multiple
                onChange={handleFileChange}
            />
        </div>
    );
}
