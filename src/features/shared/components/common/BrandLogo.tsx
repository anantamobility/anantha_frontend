import { cn } from "@/features/shared/utils/cn";

type BrandLogoProps = {
  variant?: "full" | "icon";
  className?: string;
};

const SRC = {
  full: "/ANANTA_Logo-01.svg",
  icon: "/Icon.svg",
} as const;

/** Intrinsic sizes reserve layout space before paint (MDN / web.dev CLS). */
const INTRINSIC = {
  full: { width: 160, height: 48 },
  icon: { width: 40, height: 40 },
} as const;

export function BrandLogo({ variant = "full", className }: BrandLogoProps) {
  const size = INTRINSIC[variant];
  return (
    <img
      src={SRC[variant]}
      alt="Ananta"
      width={size.width}
      height={size.height}
      className={cn("h-auto w-full object-contain", className)}
    />
  );
}
