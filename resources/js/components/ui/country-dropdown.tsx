import { useState } from "react";
import { countries } from "countries-list";
import * as flags from "country-flag-icons/react/3x2";
import {
  Command,
  CommandGroup,
  CommandItem,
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

interface CountrySelectProps {
  value: string;
  onChange: (value: string) => void;
}

export default function CountrySelect({ value, onChange }: CountrySelectProps) {
  const [open, setOpen] = useState(false);

  const countryList = Object.entries(countries).map(([code, data]) => {
    const Flag = flags[code as keyof typeof flags];
    return {
      code,
      name: data.name,
      Flag: Flag || null,
    };
  });

  const selectedCountry = countryList.find((c) => c.name === value);

  return (
    <div className="w-full">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            role="combobox"
            aria-expanded={open}
            className={cn(
              "border-input data-[placeholder]:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50",
              "flex h-9 w-full items-center justify-between rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs",
              "transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
              !selectedCountry && "text-muted-foreground"
            )}
          >
            <div className="flex items-center gap-2">
              {selectedCountry?.Flag && (
                <selectedCountry.Flag className="w-5 h-3.5 rounded-sm" />
              )}
              {selectedCountry ? selectedCountry.name : "Select country"}
            </div>
            <ChevronDownIcon className="size-4 opacity-50 shrink-0" />
          </button>
        </PopoverTrigger>

        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
          <Command>
            <CommandInput placeholder="Search country..." />
            <CommandList>
              <CommandEmpty>No country found.</CommandEmpty>
              <CommandGroup>
                {countryList.map((country) => (
                  <CommandItem
                    key={country.code}
                    value={country.name}
                    onSelect={() => {
                      onChange(country.name);
                      setOpen(false);
                    }}
                  >
                    <div className="flex items-center gap-2">
                      {country.Flag && (
                        <country.Flag className="w-5 h-3.5 rounded-sm" />
                      )}
                      {country.name}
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