import Image from "next/image";

interface WordZenLogoProps {
  size?: "md" | "lg";
  monochrome?: boolean;
  subtitle?: string;
}

export function WordZenLogo({
  size = "lg",
  monochrome = false,
  subtitle = "Learn Words. Improve Everyday.",
}: WordZenLogoProps) {
  const isLg = size === "lg";

  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`relative shrink-0 ${
          isLg ? "h-12 w-12 sm:h-[52px] sm:w-[52px]" : "h-10 w-10"
        }`}
      >
        <Image
          src="/wordzenai-mark.png"
          alt="WordZen.ai logo"
          width={400}
          height={400}
          priority
          className={`h-full w-full object-contain ${
            monochrome ? "grayscale contrast-125" : ""
          }`}
        />
      </div>
      <div className="leading-none">
        <div
          className={`font-display font-extrabold tracking-tight ${
            isLg ? "text-2xl sm:text-[26px]" : "text-xl"
          }`}
        >
          <span className={monochrome ? "text-zinc-950" : "text-[#0f173b]"}>Word</span>
          <span
            className={
              monochrome
                ? "text-zinc-700"
                : "bg-gradient-to-r from-[#0ea5e9] via-[#2563eb] to-[#7c3aed] bg-clip-text text-transparent"
            }
          >
            Zen
          </span>
          <span className={monochrome ? "text-zinc-500 font-bold" : "text-[#0f173b] font-bold"}>
            .ai
          </span>
        </div>
        {subtitle && (
          <p
            className={`mt-1 font-semibold tracking-wide ${
              isLg ? "text-[11px]" : "text-[10px]"
            } ${monochrome ? "text-zinc-500" : "text-slate-600"}`}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
