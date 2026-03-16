import { type AnomalyType } from "@/lib/contracts";
import { cn } from "@/lib/utils";

type TypeIconProps = {
  type: AnomalyType;
  className?: string;
};

export function TypeIcon({ type, className }: TypeIconProps) {
  return (
    <span className={cn("inline-flex h-6 w-6 items-center justify-center rounded-md border", className)}>
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current stroke-[1.8]">
        {type === "SHIPPING_DELAY" && (
          <>
            <path d="M3 6h12v9H3z" />
            <path d="M15 9h3l3 3v3h-6z" />
            <path d="M8 18h.01" />
            <path d="M18 18h.01" />
          </>
        )}
        {type === "WRONG_ITEM" && (
          <>
            <path d="M6 4h12v16H6z" />
            <path d="M8.5 8.5 15.5 15.5" />
            <path d="M15.5 8.5 8.5 15.5" />
          </>
        )}
        {type === "QUALITY_DEFECT" && (
          <>
            <path d="m12 3 2.2 4.5L19 8.2l-3.5 3.4.8 4.8L12 14.2 7.7 16.4l.8-4.8L5 8.2l4.8-.7z" />
            <path d="M9.4 10.2h5.2" />
          </>
        )}
        {type === "ERP_ERROR" && (
          <>
            <path d="M7 7h10v10H7z" />
            <path d="M10 3v4" />
            <path d="M14 17v4" />
            <path d="M17 10h4" />
            <path d="M3 14h4" />
          </>
        )}
      </svg>
    </span>
  );
}

