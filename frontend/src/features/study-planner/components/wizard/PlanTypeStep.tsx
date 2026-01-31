"use client";

import React from "react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Label } from "@/shared/components/ui/label";
import { Badge } from "@/shared/components/ui/badge";
import { Calendar, Sparkles, Clock, FileQuestion, Layers } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useStudyPlannerStore } from "../../store/studyPlannerStore";
import type { PlanType } from "../../types";

interface PlanCardProps {
  type: PlanType;
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  estimatedHours?: number;
  isSelected: boolean;
  onSelect: () => void;
  icon: React.ReactNode;
  recommended?: boolean;
}

const PlanCard: React.FC<PlanCardProps> = ({
  type,
  title,
  subtitle,
  description,
  features,
  estimatedHours,
  isSelected,
  onSelect,
  icon,
  recommended,
}) => {
  return (
    <Card
      className={cn(
        "relative cursor-pointer transition-all duration-300 hover:shadow-lg",
        isSelected
          ? "ring-2 ring-[#0056D2] shadow-lg border-[#0056D2]"
          : "hover:border-gray-300"
      )}
      onClick={onSelect}
    >
      {recommended && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="bg-[#0056D2] text-white px-3 py-1">
            <Sparkles className="w-3 h-3 mr-1" />
            Recommended
          </Badge>
        </div>
      )}

      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div
            className={cn(
              "p-3 rounded-xl",
              isSelected
                ? "bg-[#0056D2] text-white"
                : "bg-gray-100 text-gray-600"
            )}
          >
            {icon}
          </div>

          {/* Selection indicator */}
          <div
            className={cn(
              "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
              isSelected ? "border-[#0056D2] bg-[#0056D2]" : "border-gray-300"
            )}
          >
            {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
          </div>
        </div>

        {/* Title & Subtitle */}
        <h3 className="text-xl font-bold text-gray-900 mb-1">{title}</h3>
        <p className="text-sm text-[#0056D2] font-medium mb-3">{subtitle}</p>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 leading-relaxed">
          {description}
        </p>

        {/* Estimated Hours */}
        {estimatedHours && (
          <div className="flex items-center gap-2 mb-4 p-3 bg-blue-50 rounded-lg">
            <Clock className="w-5 h-5 text-[#0056D2]" />
            <span className="text-sm font-medium text-gray-700">
              Est. {estimatedHours} hours total
            </span>
          </div>
        )}

        {/* Features */}
        <div className="space-y-2">
          {features.map((feature, index) => (
            <div
              key={index}
              className="flex items-center gap-2 text-sm text-gray-600"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-[#0056D2]" />
              {feature}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export const PlanTypeStep: React.FC = () => {
  const { wizard, setPlanType, setIncludeQuestions, setIncludeFlashcards } =
    useStudyPlannerStore();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Choose Your Study Plan
        </h2>
        <p className="text-gray-600">
          Select the approach that best fits your study style and schedule
        </p>
      </div>

      {/* Plan Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        <PlanCard
          type="select-study"
          title="Select Study"
          subtitle="Automated & Optimized"
          description="Best for those with limited study time. The system automatically distributes curriculum based on your availability and goals."
          features={[
            "AI-powered schedule optimization",
            "Automatic task distribution",
            "Smart progress tracking",
            "Adaptive difficulty adjustment",
          ]}
          estimatedHours={366}
          isSelected={wizard.planType === "select-study"}
          onSelect={() => setPlanType("select-study")}
          icon={<Calendar className="w-6 h-6" />}
          recommended
        />

        <PlanCard
          type="max-flex"
          title="Max Flex"
          subtitle="Manual & Flexible"
          description="Best for maximum flexibility. Start with a blank calendar and build your study plan exactly how you want it."
          features={[
            "Full control over your schedule",
            "Blank canvas approach",
            "Custom task creation",
            "Flexible time blocks",
          ]}
          isSelected={wizard.planType === "max-flex"}
          onSelect={() => setPlanType("max-flex")}
          icon={<Layers className="w-6 h-6" />}
        />
      </div>

      {/* Content Options */}
      {wizard.planType === "select-study" && (
        <Card className="mt-6">
          <CardContent className="p-6">
            <h3 className="font-semibold text-gray-900 mb-4">
              Include in your study plan:
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              <label
                className={cn(
                  "flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all",
                  wizard.includeQuestions
                    ? "border-purple-300 bg-purple-50"
                    : "border-gray-200 hover:border-gray-300"
                )}
              >
                <Checkbox
                  checked={wizard.includeQuestions}
                  onCheckedChange={(checked) =>
                    setIncludeQuestions(checked as boolean)
                  }
                />
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <FileQuestion className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <span className="font-medium text-gray-900 block">
                      Practice Questions
                    </span>
                    <span className="text-sm text-gray-500">
                      4,440+ QBank questions
                    </span>
                  </div>
                </div>
              </label>

              <label
                className={cn(
                  "flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all",
                  wizard.includeFlashcards
                    ? "border-orange-300 bg-orange-50"
                    : "border-gray-200 hover:border-gray-300"
                )}
              >
                <Checkbox
                  checked={wizard.includeFlashcards}
                  onCheckedChange={(checked) =>
                    setIncludeFlashcards(checked as boolean)
                  }
                />
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Layers className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <span className="font-medium text-gray-900 block">
                      Flashcards
                    </span>
                    <span className="text-sm text-gray-500">
                      3,200+ flashcards
                    </span>
                  </div>
                </div>
              </label>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
