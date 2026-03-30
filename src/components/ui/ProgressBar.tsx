import { cn } from "@/lib/utils";

export interface ProgressBarProps {
  value: number;
  showLabel?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
}

function getBarColor(value: number): string {
  if (value > 70) return "bg-success-500";
  if (value > 40) return "bg-warning-500";
  return "bg-danger-500";
}

const sizeStyles = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-4",
} as const;

function ProgressBar({
  value,
  showLabel = true,
  className,
  size = "md",
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div className={cn("w-full", className)}>
      {showLabel && (
        <div className="mb-1 flex justify-between text-sm">
          <span className="font-medium text-gray-700">Progress</span>
          <span className="text-gray-500">{Math.round(clamped)}%</span>
        </div>
      )}
      <div
        className={cn(
          "w-full overflow-hidden rounded-full bg-gray-200",
          sizeStyles[size],
        )}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300 ease-in-out",
            getBarColor(clamped),
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export { ProgressBar };
