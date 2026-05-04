import { cn } from "./utils";

/**
 * Skeleton component
 * @param {Object} props
 * @param {string} props.className
 * @returns {JSX.Element}
 */
function Skeleton({ className, ...props }) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-accent animate-pulse rounded-md", className)}
      {...props}
    />
  );
}

export { Skeleton };

