interface IconProps {
  name: string;
  size?: number;
  width?: number;
  height?: number;
  className?: string;
  filled?: boolean;
}

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const ICON_BASE = `${BASE_PATH}/icons/generated`;

export function Icon({
  name,
  size = 20,
  width = size,
  height = size,
  className = "",
  filled = false,
}: IconProps) {
  const id = filled ? `${name}-filled` : name;
  return (
    <span
      className={`icon-mask ${className}`}
      aria-hidden="true"
      style={{
        width,
        height,
        WebkitMaskImage: `url(${ICON_BASE}/${id}.png)`,
        maskImage: `url(${ICON_BASE}/${id}.png)`,
      }}
    />
  );
}
