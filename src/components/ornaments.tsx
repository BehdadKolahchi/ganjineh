import { Icon } from "@/components/icon";

export function IslimiDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <span className="hairline w-12 sm:w-20" />
      <Icon name="divider" width={56} height={30} className="text-gold" />
      <span className="hairline w-12 sm:w-20" />
    </div>
  );
}

export function TileStar({ size = 20, className = "" }: { size?: number; className?: string }) {
  return <Icon name="star" size={size} className={className} />;
}

export function VerseMark({ size = 24, className = "" }: { size?: number; className?: string }) {
  return <Icon name="brand" size={size} className={className} />;
}
