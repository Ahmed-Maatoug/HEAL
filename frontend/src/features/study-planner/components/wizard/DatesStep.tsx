"use client";

import React from "react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Calendar } from "@/shared/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { Badge } from "@/shared/components/ui/badge";
import { CalendarIcon, Clock, Target, ArrowRight } from "lucide-react";
import { format, differenceInDays, addDays, addMonths } from "date-fns";
import { cn } from "@/shared/lib/utils";
import { useStudyPlannerStore } from "../../store/studyPlannerStore";

export const DatesStep: React.FC = () => {
  const { wizard, setDates } = useStudyPlannerStore();
  const [startOpen, setStartOpen] = React.useState(false);
  const [endOpen, setEndOpen] = React.useState(false);

  const today = new Date();
  const defaultEndDate = addMonths(today, 3);

  const handleStartDateSelect = (date: Date) => {
    setDates(date, wizard.endDate || addMonths(date, 3));
    setStartOpen(false);
  };

  const handleEndDateSelect = (date: Date) => {
    setDates(wizard.startDate || today, date);
    setEndOpen(false);
  };

  const studyDays =
    wizard.startDate && wizard.endDate
      ? differenceInDays(wizard.endDate, wizard.startDate) + 1
      : 0;

  const studyWeeks = Math.ceil(studyDays / 7);

  // Quick select options
  const quickOptions = [
    { label: "30 days", days: 30 },
    { label: "60 days", days: 60 },
    { label: "90 days", days: 90 },
    { label: "6 months", days: 180 },
  ];

  const handleQuickSelect = (days: number) => {
    const start = wizard.startDate || today;
    setDates(start, addDays(start, days));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Set Your Study Timeline
        </h2>
        <p className="text-gray-600">
          When do you want to start and end your study plan?
        </p>
      </div>

      {/* Date Selection */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Start Date */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <CalendarIcon className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Start Date</h3>
                <p className="text-sm text-gray-500">When to begin studying</p>
              </div>
            </div>

            <Popover open={startOpen} onOpenChange={setStartOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal h-12",
                    !wizard.startDate && "text-gray-500"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {wizard.startDate
                    ? format(wizard.startDate, "PPP")
                    : "Select start date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  selected={wizard.startDate || undefined}
                  onSelect={(date) => date && handleStartDateSelect(date)}
                  minDate={today}
                />
              </PopoverContent>
            </Popover>

            {wizard.startDate && (
              <p className="text-sm text-gray-500 mt-2">
                Starts {format(wizard.startDate, "EEEE, MMMM d")}
              </p>
            )}
          </CardContent>
        </Card>

        {/* End Date */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-lg">
                <Target className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Exam Date</h3>
                <p className="text-sm text-gray-500">Your target exam date</p>
              </div>
            </div>

            <Popover open={endOpen} onOpenChange={setEndOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal h-12",
                    !wizard.endDate && "text-gray-500"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {wizard.endDate
                    ? format(wizard.endDate, "PPP")
                    : "Select exam date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  selected={wizard.endDate || undefined}
                  onSelect={(date) => date && handleEndDateSelect(date)}
                  minDate={
                    wizard.startDate
                      ? addDays(wizard.startDate, 7)
                      : addDays(today, 7)
                  }
                />
              </PopoverContent>
            </Popover>

            {wizard.endDate && (
              <p className="text-sm text-gray-500 mt-2">
                Ends {format(wizard.endDate, "EEEE, MMMM d")}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Select */}
      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold text-gray-900 mb-4">
            Quick Select Duration
          </h3>
          <div className="flex flex-wrap gap-3">
            {quickOptions.map((option) => (
              <Button
                key={option.days}
                variant={studyDays === option.days ? "uworld" : "outline"}
                onClick={() => handleQuickSelect(option.days)}
                className="flex-1 min-w-[100px]"
              >
                {option.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      {wizard.startDate && wizard.endDate && (
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Badge variant="info" className="text-sm">
                    {format(wizard.startDate, "MMM d")}
                  </Badge>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                  <Badge variant="info" className="text-sm">
                    {format(wizard.endDate, "MMM d, yyyy")}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-[#0056D2]">
                    {studyDays}
                  </div>
                  <div className="text-xs text-gray-500 uppercase">Days</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-[#0056D2]">
                    {studyWeeks}
                  </div>
                  <div className="text-xs text-gray-500 uppercase">Weeks</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
