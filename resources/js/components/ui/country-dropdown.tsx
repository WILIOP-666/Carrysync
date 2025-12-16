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

import { Button } from "@/components/ui/button";
import { ChevronsUpDown } from "lucide-react";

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

  // Find by name instead of code
  const selectedCountry = countryList.find((c) => c.name === value);

  return (
    <div className="w-full">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            className="w-full justify-between"
          >
            <div className="flex items-center gap-2">
              {selectedCountry?.Flag && (
                <selectedCountry.Flag className="w-5 h-5 rounded-sm" />
              )}
              {selectedCountry
                ? selectedCountry.name
                : "Choose a Country"}
            </div>
            <ChevronsUpDown className="opacity-50 w-4 h-4" />
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-full p-0">
          <Command>
            <CommandInput placeholder="Search country..." />
            <CommandList>
              <CommandEmpty>No country found.</CommandEmpty>

              <CommandGroup>
                {countryList.map((country) => (
                  <CommandItem
                    key={country.code}
                    value={country.name} // Changed to name for search
                    onSelect={() => {
                      onChange(country.name); // Pass name instead of code
                      setOpen(false);
                    }}
                  >
                    <div className="flex items-center gap-2">
                      {country.Flag && (
                        <country.Flag className="w-5 h-5 rounded-sm" />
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