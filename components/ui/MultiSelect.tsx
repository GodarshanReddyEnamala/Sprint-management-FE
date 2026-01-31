"use client";

import React, { useState, useRef, useEffect } from "react";
import { Check, ChevronDown, UserCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface Option {
    label: string;
    value: number;
}

interface MultiSelectProps {
    options: Option[];
    selected: number[];
    onChange: (selected: number[]) => void;
    placeholder?: string;
    className?: string;
}

export const MultiSelect: React.FC<MultiSelectProps> = ({
    options,
    selected,
    onChange,
    placeholder = "Filter by user...",
    className = "",
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const toggleOption = (value: number) => {
        let newSelected = [...selected];

        if (newSelected.includes(value)) {
            newSelected = newSelected.filter((v) => v !== value);
        } else {
            newSelected.push(value);
        }
        onChange(newSelected);
    };

    const hasUnassigned = selected.includes(-1);
    const selectedCount = selected.length;

    return (
        <div className={cn("relative group", className)} ref={containerRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center justify-between w-full h-9 px-3 py-2 text-sm bg-background border border-input rounded-md ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 hover:bg-muted/50 transition-colors"
            >
                <span className="truncate text-xs font-medium">
                    {selectedCount === 0 ? (
                        <span className="text-muted-foreground">{placeholder}</span>
                    ) : (
                        <span className="flex items-center gap-1">
                            <Badge variant="secondary" className="px-1 py-0 h-5 text-[10px]">
                                {selectedCount}
                            </Badge>
                            selected
                        </span>
                    )}
                </span>
                <ChevronDown className="h-4 w-4 opacity-50 ml-2" />
            </button>

            {isOpen && (
                <div className="absolute right-0 z-50 w-56 mt-2 origin-top-right bg-popover text-popover-foreground border rounded-md shadow-md outline-none animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95">
                    <div className="p-1">
                        {/* Unassigned Option */}
                        <div
                            onClick={() => toggleOption(-1)}
                            className={cn(
                                "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
                                hasUnassigned && "bg-accent/50"
                            )}
                        >
                            <div className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                                {hasUnassigned && <Check className="h-4 w-4" />}
                            </div>
                            <span>Unassigned</span>
                        </div>

                        <div className="h-px bg-muted my-1" />

                        {/* Options */}
                        <div className="max-h-60 overflow-y-auto custom-scrollbar">
                            {options.map((option) => {
                                const isSelected = selected.includes(option.value);
                                return (
                                    <div
                                        key={option.value}
                                        onClick={() => toggleOption(option.value)}
                                        className={cn(
                                            "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
                                            isSelected && "bg-accent/50"
                                        )}
                                    >
                                        <div className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                                            {isSelected && <Check className="h-4 w-4" />}
                                        </div>
                                        <span className="truncate">{option.label}</span>
                                    </div>
                                );
                            })}
                            {options.length === 0 && (
                                <div className="py-6 text-center text-xs text-muted-foreground">
                                    No other members found
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
