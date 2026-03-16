import { cn } from "@/lib/utils";

type Option<T extends string> = {
  value: T;
  label: string;
};

type FilterPillGroupProps<T extends string> = {
  title: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
};

export function FilterPillGroup<T extends string>({
  title,
  value,
  options,
  onChange
}: FilterPillGroupProps<T>) {
  return (
    <div className="flex items-center gap-3">
      <span className="subtle-label">{title}</span>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors",
                active
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-line bg-panel text-stone-600 hover:border-stone-300 hover:text-ink"
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

