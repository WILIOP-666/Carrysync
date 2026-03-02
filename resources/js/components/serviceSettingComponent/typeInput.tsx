import { X } from 'lucide-react';

const TypeInput = ({ value, onChange, autoFocus = false, onBlur }: any) => {
    return (
        <div className="relative w-full group">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-crm-primary-normal rounded-r-sm hidden group-focus-within:block" />
            <input autoFocus={autoFocus} type="text" placeholder="Product Name" className="w-full h-10 px-3 pl-4 bg-transparent border-b border-transparent focus:border-crm-primary-normal focus:bg-crm-grey-backdrop outline-none text-lg text-crm-grey-h1 transition-all placeholder:text-crm-grey-h5 rounded-t-sm" value={value} onChange={e => onChange(e.target.value)} onBlur={() => setTimeout(() => { if (onBlur) onBlur(); }, 150)} />
            {value && <button onClick={(e) => { e.stopPropagation(); onChange(""); }} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-crm-main-fill-bg text-crm-grey-h5 z-10"><X className="size-3.5" /></button>}
        </div>
    );
};

export default TypeInput;
