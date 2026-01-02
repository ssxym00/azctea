import { Info } from "lucide-react";
import React, { useState } from "react";

interface InfoPopoverProps {
  label: string;
  content: React.ReactNode;
}

export function InfoPopover({ label, content }: InfoPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex items-center gap-2 mb-2">
      {label && (
        <span className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
          {label}
        </span>
      )}
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center justify-center w-4 h-4 text-slate-400 hover:text-slate-600 transition-colors"
          aria-label="显示帮助信息"
        >
          <Info className="w-4 h-4" />
        </button>

        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />

            {/* Popover */}
            <div className="absolute z-50 w-80 p-4 mt-2 text-sm bg-white border border-slate-200 rounded-lg shadow-lg">
              {content}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
