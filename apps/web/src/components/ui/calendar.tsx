"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker } from "react-day-picker"
import { zhCN } from "date-fns/locale"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button" // RESTORED IMPORT

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  dateIndicators,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      locale={zhCN}
      showOutsideDays={showOutsideDays}
      className={cn("relative p-4 overflow-visible", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        month_caption: "flex justify-center pt-6 sm:pt-7 relative items-center min-h-[3rem] sm:min-h-[3.25rem]", // 保持相对定位并留出空间
        // DayPicker 使用的 caption 容器键可能为 `caption`，为兼容移动端确保 caption 也为 relative
        caption: "flex justify-center pt-6 sm:pt-7 relative items-center min-h-[3rem] sm:min-h-[3.25rem]",
        caption_label: "text-sm font-medium text-green-800",

        // 导航：放在标题内部，使用绝对定位但相对于 caption（caption 为相对）
        nav: "absolute inset-x-0 top-2 sm:top-3 flex justify-between items-center px-3 sm:px-6 z-10 pointer-events-auto",
        button_previous: "h-7 w-7 sm:h-8 sm:w-8 bg-white p-0 border border-green-200 rounded-md text-green-700 flex items-center justify-center shadow-sm hover:bg-green-50 transition-colors z-50",
        button_next: "h-7 w-7 sm:h-8 sm:w-8 bg-white p-0 border border-green-200 rounded-md text-green-700 flex items-center justify-center shadow-sm hover:bg-green-50 transition-colors z-50",

        // 网格：让表格使用原生表格布局并占满可用宽度
        month_grid: "w-full border-collapse space-y-1",

        weekdays: "w-full",
        weekday: "text-green-600/80 rounded-md w-9 sm:w-10 font-normal text-[0.8rem] h-9 sm:h-10", // Ensure consistent height
        week: "w-full mt-2",
        day: "h-9 w-9 sm:h-10 sm:w-10 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-green-50/50 [&:has([aria-selected])]:bg-green-50 first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
        day_button: cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 w-9 p-0 font-normal aria-selected:opacity-100 hover:bg-green-100 hover:text-green-900 flex items-center justify-center rounded-full relative overflow-visible"
        ),

        // States
        range_end: "day-range-end",
        selected: "bg-green-600 text-white hover:bg-green-600 hover:text-white focus:bg-green-600 focus:text-white",
        today: "bg-slate-100 text-slate-900",
        outside: "day-outside text-slate-400 opacity-50 aria-selected:bg-green-50/50 aria-selected:text-slate-500 aria-selected:opacity-30",
        disabled: "text-slate-500 opacity-50",
        range_middle: "aria-selected:bg-green-50 aria-selected:text-green-900",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        // Explicitly force the icon color to green-700
        Chevron: ({ orientation }) => {
            const Icon = orientation === "left" ? ChevronLeft : ChevronRight;
            return <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-green-700" />;
        }
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }