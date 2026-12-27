import React from "react";

export function Logo({
  className = "",
  variant = "default",
}: {
  className?: string;
  variant?: "default" | "inverted";
}) {
  const isInverted = variant === "inverted";

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg
        width="44"
        height="34"
        viewBox="0 0 64 50"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
        focusable="false"
      >
        <rect x="0" y="38" width="22" height="9" fill={isInverted ? "#F7F6F2" : "#151E26"} rx="1.5" />
        <rect x="14" y="26" width="22" height="9" fill={isInverted ? "#64A9C7" : "#145E7D"} rx="1.5" />
        <rect x="28" y="14" width="22" height="9" fill={isInverted ? "#64A9C7" : "#145E7D"} rx="1.5" />
        <rect x="42" y="2" width="22" height="9" fill={isInverted ? "#F7F6F2" : "#151E26"} rx="1.5" />
      </svg>

      <div className="flex flex-col justify-center select-none">
        <span
          className={`${
            isInverted ? "text-white" : "text-brand-charcoal-dark"
          } font-display font-bold text-2xl tracking-tight leading-none`}
        >
          HAP
        </span>
        <div
          className={`h-0.5 w-full ${
            isInverted ? "bg-brand-accent-light" : "bg-brand-accent"
          } my-0.5 rounded-full`}
        />
        <span
          className={`${
            isInverted ? "text-slate-300" : "text-brand-charcoal-muted"
          } font-sans font-semibold text-[11px] uppercase tracking-[0.14em] leading-none`}
        >
          Installments
        </span>
      </div>
    </div>
  );
}
