import { cn } from "@/lib/utils"

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="32" height="32" rx="8" fill="url(#paint0_linear_1_2)" />
        <path
          d="M17.625 22.25C19.875 22.25 21.575 21.6 22.725 20.3C23.875 19 24.45 17.25 24.45 15.05C24.45 12.65 23.7917 10.95 22.475 9.95C21.1583 8.95 19.35 8.45 17.05 8.45H10.8V22.25H17.625ZM15.925 18.6H14.15V12.1H15.925C17.275 12.1 18.175 12.4 18.625 13C19.075 13.6 19.3 14.4833 19.3 15.65C19.3 16.5167 19.1083 17.2417 18.725 17.825C18.3417 18.4083 17.3 18.6 15.925 18.6Z"
          fill="white"
        />
        <defs>
          <linearGradient
            id="paint0_linear_1_2"
            x1="0"
            y1="0"
            x2="32"
            y2="32"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#22C55E" />
            <stop offset="1" stopColor="#14B8A6" />
          </linearGradient>
        </defs>
      </svg>
      <span className="text-xl font-semibold">StudentStay</span>
    </div>
  )
}
