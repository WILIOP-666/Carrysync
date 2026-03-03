import { useState } from "react";
import currencyList from "currency-list";
import * as flags from "country-flag-icons/react/3x2";
import {
  Command,
  CommandItem,
  CommandGroup,
  CommandInput,
  CommandList,
  CommandEmpty,
} from "@/components/ui/command";

import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";

import { ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface CurrencySelectProps {
  value: string;
  onChange: (value: string) => void;
}

export default function CurrencySelect({ value, onChange }: CurrencySelectProps) {
  const [open, setOpen] = useState(false);

  const currencies = Object.entries(currencyList.getAll("en")).map(
    ([code, data]) => {
      const countryCode = data.symbol_native ? data.code.slice(0, 2) : "";
      const Flag = flags[countryCode.toUpperCase() as keyof typeof flags];
      return {
        code,
        name: data.name,
        symbol: data.symbol,
        Flag: Flag || null,
      };
    }
  );

  const selectedCurrency = currencies.find((c) => c.code === value);

  return (
    <div className="w-full">
      {/* <label className="block mb-1 font-medium">
        Currency <span className="text-red-500">*</span>
      </label> */}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            role="combobox"
            aria-expanded={open}
            className={cn(
              "border-input focus-visible:border-ring focus-visible:ring-ring/50",
              "flex h-9 w-full items-center justify-between rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs",
              "transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
              !selectedCurrency && "text-muted-foreground"
            )}
          >
            <div className="flex items-center gap-2">
              {selectedCurrency?.Flag && (
                <selectedCurrency.Flag className="w-5 h-3.5 rounded-sm" />
              )}
              {selectedCurrency
                ? `${selectedCurrency.code} - ${selectedCurrency.name}`
                : "Select currency"}
            </div>
            <ChevronDownIcon className="size-4 opacity-50 shrink-0" />
          </button>
        </PopoverTrigger>

        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
          <Command>
            <CommandInput placeholder="Search currency..." />
            <CommandList>
              <CommandEmpty>No currency found.</CommandEmpty>
              <CommandGroup>
                {currencies.map((cur) => (
                  <CommandItem
                    key={cur.code}
                    value={cur.code}
                    onSelect={() => {
                      onChange(cur.code);
                      setOpen(false);
                    }}
                  >
                    <div className="flex items-center gap-2">
                      {cur.Flag && (
                        <cur.Flag className="w-5 h-3.5 rounded-sm" />
                      )}
                      {cur.code} - {cur.name}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}