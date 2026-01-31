"use client";

import React from "react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Switch } from "@/shared/components/ui/switch";
import { Slider } from "@/shared/components/ui/slider";
import { Badge } from "@/shared/components/ui/badge";
import { Clock, Coffee, RefreshCw, Sun, Moon, Calendar } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useStudyPlannerStore } from "../../store/studyPlannerStore";
import { DAYS_OF_WEEK, DAY_FULL_LABELS } from "../../data/mockData";
import type { DayOfWeek } from "../../types";

const DayIcon = ({ day }: { day: DayOfWeek }) => {
  const icons: Record<DayOfWeek, React.ReactNode> = {
    sunday: <Coffee className="w-4 h-4" />,
    monday: <Sun className="w-4 h-4" />,
    tuesday: <Sun className="w-4 h-4" />,
    wednesday: <Sun className="w-4 h-4" />,
    thursday: <Sun className="w-4 h-4" />,
    friday: <Sun className="w-4 h-4" />,
    saturday: <Moon className="w-4 h-4" />,
  };
  return icons[day];
};

export const AvailabilityStep: React.FC = () => {
  const { wizard, updateDaySchedule } = useStudyPlannerStore();

  const totalWeeklyHours = DAYS_OF_WEEK.reduce((total, day) => {
    const schedule = wizard.weeklySchedule[day];
    return total + (schedule.isAvailable ? schedule.hoursAvailable : 0);
  }, 0);

  const availableDays = DAYS_OF_WEEK.filter(
    (day) => wizard.weeklySchedule[day].isAvailable
  ).length;

  const toggleDay = (day: DayOfWeek) => {
    const current = wizard.weeklySchedule[day];
    updateDaySchedule(day, {
      isAvailable: !current.isAvailable,
      hoursAvailable: current.isAvailable ? 0 : 4,
    });
  };

  const setHours = (day: DayOfWeek, hours: number) => {
    updateDaySchedule(day, { hoursAvailable: hours });
  };

  const toggleCatchUpDay = (day: DayOfWeek) => {
    const current = wizard.weeklySchedule[day];
    updateDaySchedule(day, {
      isCatchUpDay: !current.isCatchUpDay,
      isOffDay: false,
    });
  };

  const toggleOffDay = (day: DayOfWeek) => {
    const current = wizard.weeklySchedule[day];
    updateDaySchedule(day, {
      isOffDay: !current.isOffDay,
      isCatchUpDay: false,
      isAvailable: current.isOffDay,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Set Your Weekly Availability
        </h2>
        <p className="text-gray-600">
          Configure which days you&apos;ll study and how many hours each day
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-[#0056D2] mb-1">
              {totalWeeklyHours}
            </div>
            <div className="text-sm text-gray-600">Hours/Week</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200">
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-emerald-600 mb-1">
              {availableDays}
            </div>
            <div className="text-sm text-gray-600">Active Days</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-amber-600 mb-1">
              {availableDays > 0
                ? (totalWeeklyHours / availableDays).toFixed(1)
                : 0}
            </div>
            <div className="text-sm text-gray-600">Avg Hrs/Day</div>
          </CardContent>
        </Card>
      </div>

      {/* Day Schedule Cards */}
      <div className="space-y-3">
        {DAYS_OF_WEEK.map((day) => {
          const schedule = wizard.weeklySchedule[day];

          return (
            <Card
              key={day}
              className={cn(
                "transition-all duration-200",
                schedule.isOffDay
                  ? "bg-gray-50 border-gray-200"
                  : schedule.isAvailable
                    ? "bg-white border-blue-200 shadow-sm"
                    : "bg-gray-50 border-gray-200"
              )}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  {/* Day Info */}
                  <div className="flex items-center gap-4 min-w-[180px]">
                    <div
                      className={cn(
                        "p-2 rounded-lg",
                        schedule.isOffDay
                          ? "bg-gray-200 text-gray-500"
                          : schedule.isAvailable
                            ? "bg-blue-100 text-blue-600"
                            : "bg-gray-200 text-gray-500"
                      )}
                    >
                      <DayIcon day={day} />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">
                        {DAY_FULL_LABELS[day]}
                      </div>
                      <div className="text-sm text-gray-500">
                        {schedule.isOffDay
                          ? "Rest Day"
                          : schedule.isAvailable
                            ? `${schedule.hoursAvailable} hours`
                            : "Not available"}
                      </div>
                    </div>
                  </div>

                  {/* Toggle & Slider */}
                  <div className="flex items-center gap-6 flex-1 ml-4">
                    {/* Available Toggle */}
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={schedule.isAvailable && !schedule.isOffDay}
                        onCheckedChange={() => toggleDay(day)}
                        disabled={schedule.isOffDay}
                      />
                      <span className="text-sm text-gray-600 w-20">
                        {schedule.isAvailable ? "Available" : "Unavailable"}
                      </span>
                    </div>

                    {/* Hours Slider */}
                    {schedule.isAvailable && !schedule.isOffDay && (
                      <div className="flex-1 max-w-xs px-2">
                        <Slider
                          value={[schedule.hoursAvailable]}
                          onValueChange={(value) => setHours(day, value[0])}
                          min={1}
                          max={12}
                          step={0.5}
                          className="w-full"
                        />
                        <div className="flex justify-between mt-1 text-xs text-gray-400">
                          <span>1h</span>
                          <span>6h</span>
                          <span>12h</span>
                        </div>
                      </div>
                    )}

                    {/* Special Day Badges */}
                    <div className="flex items-center gap-2 ml-auto">
                      <button
                        onClick={() => toggleCatchUpDay(day)}
                        className={cn(
                          "flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                          schedule.isCatchUpDay
                            ? "bg-amber-100 text-amber-700 ring-1 ring-amber-300"
                            : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                        )}
                      >
                        <RefreshCw className="w-3 h-3" />
                        Catch-up
                      </button>

                      <button
                        onClick={() => toggleOffDay(day)}
                        className={cn(
                          "flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                          schedule.isOffDay
                            ? "bg-gray-200 text-gray-700 ring-1 ring-gray-300"
                            : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                        )}
                      >
                        <Coffee className="w-3 h-3" />
                        Off Day
                      </button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Legend */}
      <Card className="bg-gray-50">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-gray-600">Study Day</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="text-gray-600">
                Catch-up Day (for missed tasks)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gray-400" />
              <span className="text-gray-600">Off Day (rest & recharge)</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
