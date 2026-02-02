import { X } from 'lucide-react';

const TypeInput = ({ value, onChange, autoFocus = false, onBlur }: any) => {
    return (
        <div className="relative w-full group">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[#5c5c9a] rounded-r-sm hidden group-focus-within:block" />
            <input autoFocus={autoFocus} type="text" placeholder="Product Name" className="w-full h-10 px-3 pl-4 bg-transparent border-b border-transparent focus:border-[#5c5c9a] focus:bg-[#F8F8FA] outline-none text-[15px] text-gray-900 transition-all placeholder:text-gray-400 rounded-t-sm" value={value} onChange={e => onChange(e.target.value)} onBlur={() => setTimeout(() => { if (onBlur) onBlur(); }, 150)} />
            {value && <button onClick={(e) => { e.stopPropagation(); onChange(""); }} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-gray-200 text-gray-400 z-10"><X className="size-3.5" /></button>}
        </div>
    );
};

export default TypeInput;
