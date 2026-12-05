import Link from "next/link";

interface BrandLogoProps {
  variant?: "dark" | "light";
  compact?: boolean;
  href?: string;
}

export function BrandLogo({
  variant = "dark",
  compact = false,
  href = "/",
}: BrandLogoProps) {
  const isLight = variant === "light";

  const content = (
    <span
      data-no-translate="true"
      className="inline-flex items-center gap-2.5 select-none"
    >
      {/* Custom SVG Leaf-Lightning Crest Emblem */}
      <span
        className={`relative flex shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-[1.03] ${
          compact ? "h-9 w-9" : "h-10 w-10 sm:h-11 sm:w-11"
        } ${
          isLight
            ? "border-[#F47718]/50 bg-[#145B43]"
            : "border-[#F47718]/35 bg-[#073F30]"
        }`}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={compact ? "h-7 w-7" : "h-8 w-8"}
        >
          <path
            d="M15 44C15 27.5 25.5 16.5 44.5 14.5C43.5 31 34.5 44.5 20 47.5C17.5 48 15 46.5 15 44Z"
            fill={isLight ? "#073F30" : "#145B43"}
            stroke="#FFF8ED"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M34.5 16L23.5 33H31.5L27.5 49L41 30H32.5L34.5 16Z"
            fill="#F47718"
            stroke="#FFF8ED"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      <span className="flex flex-col leading-none">
        <span
          className={`font-serif font-bold tracking-[0.09em] ${
            compact ? "text-base" : "text-lg sm:text-[21px]"
          }`}
        >
          <span className={isLight ? "text-[#FFF8ED]" : "text-[#073F30]"}>
            STAMINA{" "}
          </span>
          <span className="text-[#F47718]">BOOST</span>
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[9px] font-semibold tracking-[0.26em] uppercase ${
              isLight ? "text-[#FFF0DF]/80" : "text-[#145B43]"
            }`}
          >
            Men&apos;s Wellness Combo
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return <div className="group inline-flex">{content}</div>;
  return (
    <Link
      href={href}
      aria-label="STAMINA BOOST Home"
      className="group inline-flex items-center focus-visible:rounded-lg"
    >
      {content}
    </Link>
  );
}
