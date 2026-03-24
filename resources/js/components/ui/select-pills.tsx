import { useState, useRef, useEffect } from "react";
import { X, ChevronDown } from "lucide-react";

interface Option {
  value: string;
  label: string;
}

interface SelectPillsProps {
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export default function SelectPills({
  options,
  value,
  onChange,
  placeholder = "Search or select...",
  disabled = false,
  className = "",
}: SelectPillsProps) {
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter options based on search input
  const filtered = options.filter((opt) =>
    opt.label.toLowerCase().includes(input.toLowerCase())
  );

  // Handle option selection (TOGGLE BEHAVIOR)
  const handleSelect = (opt: Option) => {
    if (value.includes(opt.value)) {
      // Jika sudah terpilih, maka hapus (deselect)
      onChange(value.filter((v) => v !== opt.value));
    } else {
      // Jika belum terpilih, maka tambahkan
      onChange([...value, opt.value]);
    }
    setInput(""); // Kosongkan input pencarian setelah klik
  };

  // Remove selected item (dari tombol X di dalam pill)
  const removeItem = (val: string) => {
    onChange(value.filter((v) => v !== val));
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Container */}
      <div
        className={`flex items-center flex-wrap gap-2 border rounded-lg px-3 py-2 min-h-[42px] bg-white transition-colors ${
          disabled
            ? "bg-gray-100 cursor-not-allowed"
            : "cursor-text hover:border-gray-400"
        } ${open ? "ring-2 ring-blue-500 border-blue-500" : "border-gray-300"}`}
        onClick={() => !disabled && setOpen(true)}
      >
        {/* Pills */}
        {value.map((val) => {
          const item = options.find((o) => o.value === val);
          return (
            <span
              key={val}
              className="flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-sm whitespace-nowrap"
            >
              {item?.label || val}
              {!disabled && (
                <X
                  className="h-3 w-3 cursor-pointer hover:text-blue-900"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeItem(val);
                  }}
                />
              )}
            </span>
          );
        })}

        {/* Search Input */}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={() => !disabled && setOpen(true)}
          disabled={disabled}
          className="flex-1 outline-none text-sm min-w-[120px] bg-transparent disabled:cursor-not-allowed"
          placeholder={value.length === 0 ? placeholder : ""}
        />

        {/* Arrow */}
        <ChevronDown
          className={`h-4 w-4 text-gray-500 transition-transform ${
            open ? "rotate-180" : ""
          } ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
          onClick={(e) => {
            e.stopPropagation();
            if (!disabled) setOpen((o) => !o);
          }}
        />
      </div>

      {/* Dropdown */}
      {open && !disabled && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {filtered.length > 0 ? (
            filtered.map((opt) => {
              const isSelected = value.includes(opt.value);
              return (
                <div
                  key={opt.value}
                  className={`px-3 py-2 cursor-pointer text-sm transition-colors ${
                    isSelected
                      ? "bg-blue-50 text-blue-700 font-medium"
                      : "hover:bg-gray-100"
                  }`}
                  onClick={() => handleSelect(opt)}
                >
                  <div className="flex items-center justify-between">
                    <span>{opt.label}</span>
                    {isSelected && (
                      <span className="text-xs text-blue-600">✓</span>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="px-3 py-6 text-sm text-gray-400 text-center">
              No options found
            </div>
          )}
        </div>
      )}
    </div>
  );
}