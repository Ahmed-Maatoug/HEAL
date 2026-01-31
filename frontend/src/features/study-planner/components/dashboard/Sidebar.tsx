"use client";

import React from "react";
import {
  Home,
  Calendar,
  FileQuestion,
  History,
  BarChart3,
  Search,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Settings,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { cn } from "@/shared/lib/utils";
import { useStudyPlannerStore } from "../../store/studyPlannerStore";
import { SIDEBAR_ITEMS, type SidebarItemId } from "../../data/mockData";

const iconMap: Record<string, React.ElementType> = {
  Home,
  Calendar,
  FileQuestion,
  History,
  BarChart3,
  Search,
  BookOpen,
};

interface SidebarItemProps {
  id: SidebarItemId;
  label: string;
  icon: string;
  isActive: boolean;
  isCollapsed: boolean;
  onClick: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  id,
  label,
  icon,
  isActive,
  isCollapsed,
  onClick,
}) => {
  const IconComponent = iconMap[icon] || Home;

  const button = (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
        isActive
          ? "bg-[#0056D2] text-white shadow-md"
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      )}
    >
      <IconComponent className={cn("w-5 h-5 flex-shrink-0")} />
      {!isCollapsed && (
        <span className="font-medium text-sm truncate">{label}</span>
      )}
    </button>
  );

  if (isCollapsed) {
    return (
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>{button}</TooltipTrigger>
          <TooltipContent side="right" className="font-medium">
            {label}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return button;
};

export const Sidebar: React.FC = () => {
  const {
    sidebarCollapsed,
    toggleSidebar,
    activeSidebarItem,
    setActiveSidebarItem,
  } = useStudyPlannerStore();

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-screen bg-white border-r border-gray-200 flex flex-col transition-all duration-300 z-40",
        sidebarCollapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div
        className={cn(
          "flex items-center gap-3 h-16 px-4 border-b border-gray-200",
          sidebarCollapsed ? "justify-center" : "justify-between"
        )}
      >
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#0056D2] rounded-lg flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-gray-900">MedMind</span>
          </div>
        )}

        {sidebarCollapsed && (
          <div className="w-8 h-8 bg-[#0056D2] rounded-lg flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
        )}

        {!sidebarCollapsed && (
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="rounded-full h-8 w-8"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Toggle button when collapsed */}
      {sidebarCollapsed && (
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="absolute -right-3 top-20 rounded-full h-6 w-6 bg-white border border-gray-200 shadow-sm z-50"
        >
          <ChevronRight className="w-3 h-3" />
        </Button>
      )}

      {/* Main Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {SIDEBAR_ITEMS.map((item) => (
          <SidebarItem
            key={item.id}
            id={item.id}
            label={item.label}
            icon={item.icon}
            isActive={activeSidebarItem === item.id}
            isCollapsed={sidebarCollapsed}
            onClick={() => setActiveSidebarItem(item.id)}
          />
        ))}
      </nav>

      {/* Bottom Section */}
      <div className="p-3 border-t border-gray-200">
        {!sidebarCollapsed ? (
          <div className="space-y-1">
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors">
              <Settings className="w-5 h-5" />
              <span className="font-medium text-sm">Settings</span>
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors">
              <HelpCircle className="w-5 h-5" />
              <span className="font-medium text-sm">Help & Support</span>
            </button>
          </div>
        ) : (
          <TooltipProvider delayDuration={0}>
            <div className="space-y-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="w-full flex items-center justify-center px-3 py-2.5 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors">
                    <Settings className="w-5 h-5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">Settings</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="w-full flex items-center justify-center px-3 py-2.5 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors">
                    <HelpCircle className="w-5 h-5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">Help & Support</TooltipContent>
              </Tooltip>
            </div>
          </TooltipProvider>
        )}
      </div>
    </aside>
  );
};
