"use client";

import React from "react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Slider } from "@/shared/components/ui/slider";
import { Badge } from "@/shared/components/ui/badge";
import { FileQuestion, Layers, Clock, Zap, Brain, Timer } from "lucide-react";
import { useStudyPlannerStore } from "../../store/studyPlannerStore";

export const PacingStep: React.FC = () => {
  const { wizard, setPacingSettings } = useStudyPlannerStore();

  const getPaceLabel = (
    value: number,
    type: "question" | "flashcard"
  ): string => {
    if (type === "question") {
      if (value <= 1.5) return "Fast";
      if (value <= 2.5) return "Moderate";
      if (value <= 3.5) return "Careful";
      return "Thorough";
    } else {
      if (value <= 20) return "Quick Review";
      if (value <= 40) return "Standard";
      if (value <= 60) return "Focused";
      return "Deep Study";
    }
  };

  const getQuestionsPerHour = (minutesPerQuestion: number): number => {
    return Math.floor(60 / minutesPerQuestion);
  };

  const getFlashcardsPerHour = (secondsPerCard: number): number => {
    return Math.floor(3600 / secondsPerCard);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Set Your Study Pace
        </h2>
        <p className="text-gray-600">
          Configure how much time you&apos;ll spend on each question and
          flashcard
        </p>
      </div>

      {/* Questions Pacing */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 rounded-xl">
                <FileQuestion className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">
                  Minutes per Question
                </h3>
                <p className="text-sm text-gray-500">
                  How long you&apos;ll spend on each practice question
                </p>
              </div>
            </div>
            <Badge variant="purple" className="text-lg font-bold px-4 py-2">
              {wizard.pacingSettings.minutesPerQuestion} min
            </Badge>
          </div>

          <div className="space-y-6">
            <div className="px-2">
              <Slider
                value={[wizard.pacingSettings.minutesPerQuestion]}
                onValueChange={(value) =>
                  setPacingSettings({ minutesPerQuestion: value[0] })
                }
                min={1}
                max={5}
                step={0.5}
                className="w-full"
              />
              <div className="flex justify-between mt-2 text-xs text-gray-500">
                <span>1 min</span>
                <span>2 min</span>
                <span>3 min</span>
                <span>4 min</span>
                <span>5 min</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Zap className="w-4 h-4 text-amber-500" />
                  <span className="text-sm font-medium text-gray-600">
                    Pace
                  </span>
                </div>
                <span className="text-lg font-bold text-gray-900">
                  {getPaceLabel(
                    wizard.pacingSettings.minutesPerQuestion,
                    "question"
                  )}
                </span>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Clock className="w-4 h-4 text-blue-500" />
                  <span className="text-sm font-medium text-gray-600">
                    Per Hour
                  </span>
                </div>
                <span className="text-lg font-bold text-gray-900">
                  {getQuestionsPerHour(
                    wizard.pacingSettings.minutesPerQuestion
                  )}{" "}
                  Qs
                </span>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Timer className="w-4 h-4 text-emerald-500" />
                  <span className="text-sm font-medium text-gray-600">
                    Daily (4hrs)
                  </span>
                </div>
                <span className="text-lg font-bold text-gray-900">
                  {getQuestionsPerHour(
                    wizard.pacingSettings.minutesPerQuestion
                  ) * 4}{" "}
                  Qs
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Flashcards Pacing */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-orange-100 rounded-xl">
                <Layers className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">
                  Seconds per Flashcard
                </h3>
                <p className="text-sm text-gray-500">
                  How long you&apos;ll spend reviewing each card
                </p>
              </div>
            </div>
            <Badge variant="orange" className="text-lg font-bold px-4 py-2">
              {wizard.pacingSettings.secondsPerFlashcard} sec
            </Badge>
          </div>

          <div className="space-y-6">
            <div className="px-2">
              <Slider
                value={[wizard.pacingSettings.secondsPerFlashcard]}
                onValueChange={(value) =>
                  setPacingSettings({ secondsPerFlashcard: value[0] })
                }
                min={10}
                max={120}
                step={5}
                className="w-full"
              />
              <div className="flex justify-between mt-2 text-xs text-gray-500">
                <span>10s</span>
                <span>30s</span>
                <span>60s</span>
                <span>90s</span>
                <span>120s</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Brain className="w-4 h-4 text-purple-500" />
                  <span className="text-sm font-medium text-gray-600">
                    Mode
                  </span>
                </div>
                <span className="text-lg font-bold text-gray-900">
                  {getPaceLabel(
                    wizard.pacingSettings.secondsPerFlashcard,
                    "flashcard"
                  )}
                </span>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Clock className="w-4 h-4 text-blue-500" />
                  <span className="text-sm font-medium text-gray-600">
                    Per Hour
                  </span>
                </div>
                <span className="text-lg font-bold text-gray-900">
                  {getFlashcardsPerHour(
                    wizard.pacingSettings.secondsPerFlashcard
                  )}{" "}
                  Cards
                </span>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Timer className="w-4 h-4 text-emerald-500" />
                  <span className="text-sm font-medium text-gray-600">
                    Daily (1hr)
                  </span>
                </div>
                <span className="text-lg font-bold text-gray-900">
                  {getFlashcardsPerHour(
                    wizard.pacingSettings.secondsPerFlashcard
                  )}{" "}
                  Cards
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tips */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
              <Brain className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Study Tip</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                For USMLE preparation, we recommend 1.5-2 minutes per question
                in Tutor mode to allow time to read explanations. For timed
                practice closer to your exam, aim for 1-1.5 minutes per
                question. Flashcard timing depends on your familiarity - start
                with longer times and decrease as you master the material.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
