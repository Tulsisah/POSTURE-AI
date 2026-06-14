import { useState, useEffect, useRef } from "react";
import { hindiTranslations } from "./hindiTranslations";

export default function ExerciseCard({ item, isExpanded, onToggle, language }) {
  const cardRef = useRef(null);

  // Helper to translate text attributes
  const getTranslation = (key) => {
    if (language !== "hi") {
      if (key === "name") return item.name;
      if (key === "benefits") return item.benefits;
      if (key === "steps") return item.steps;
      if (key === "type") return item.type;
      return item[key];
    }

    const translatedItem = hindiTranslations.exercises[item.name];
    if (translatedItem && translatedItem[key]) {
      return translatedItem[key];
    }

    if (key === "name") return item.name;
    if (key === "type") return hindiTranslations.categories[item.type] || item.type;

    if (key === "benefits") {
      if (Array.isArray(item.benefits)) {
        return item.benefits.map((benefit) => hindiTranslations.common[benefit] || benefit);
      }
      return hindiTranslations.common[item.benefits] || item.benefits;
    }

    if (key === "steps") {
      return item.steps.map((step) => hindiTranslations.common[step] || step);
    }

    return item[key];
  };

  const translateDuration = (duration) => {
    if (language !== "hi" || !duration) return duration;
    return duration
      .replace(/mins/g, "मिनट")
      .replace(/min/g, "मिनट")
      .replace(/Once/g, "एक बार");
  };

  const translateSets = (sets) => {
    if (language !== "hi" || !sets) return sets;
    return sets
      .replace(/sets of/g, "सेट, प्रत्येक में")
      .replace(/reps/g, "रेप्स")
      .replace(/set of/g, "सेट,")
      .replace(/breaths/g, "सांस")
      .replace(/sets on each side/g, "सेट, प्रत्येक तरफ")
      .replace(/Schedule expert screening/g, "विशेषज्ञ जांच शेड्यूल करें");
  };

  useEffect(() => {
    if (isExpanded) {
      setTimeout(() => {
        cardRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }, 300);
    }
  }, [isExpanded]);

  // Type-based styling for badges
  const typeStyles = {
    Yoga: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
    Exercise: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    Stretch: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
    "Medical Reference": "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  };

  return (
    <div
      ref={cardRef}
      className={`exercise-card group bg-white dark:bg-slate-900 rounded-2xl overflow-hidden hover:-translate-y-1.5 hover:scale-[1.015] transition-all duration-300 flex flex-col justify-between ${
        isExpanded
          ? "border-4 border-slate-950 dark:border-slate-100 shadow-2xl"
          : "border border-gray-100 dark:border-slate-800 shadow-sm hover:shadow-xl hover:shadow-blue-500/5 hover:border-blue-500/30 dark:hover:border-blue-500/30"
      }`}
    >
      <div>
        {/* Header Image */}
        <div
          className="h-48 w-full bg-gray-200 dark:bg-slate-800 relative overflow-hidden cursor-pointer"
          onClick={onToggle}
        >
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute top-3 right-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${typeStyles[item.type] || typeStyles.Exercise}`}
            >
              {language === "hi" ? (hindiTranslations.categories[item.type] || item.type) : item.type}
            </span>
          </div>
        </div>

        {/* Card Content */}
        <div className="p-5">
          <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-2">
            {getTranslation("name")}
          </h3>

          <div className="flex flex-wrap gap-2 mb-4">
            {item.targetIssues.map((issue, idx) => {
              const translatedIssue = language === "hi" ? (hindiTranslations.issues[issue] || issue) : issue;
              return (
                <span
                  key={idx}
                  className="text-xs font-medium bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700 px-2 py-1 rounded-md"
                >
                  🎯 {translatedIssue}
                </span>
              );
            })}
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-slate-400 mb-4">
            <span className="flex items-center gap-1">⏱️ {translateDuration(item.duration)}</span>
            <span className="flex items-center gap-1">🔄 {translateSets(item.sets)}</span>
          </div>
        </div>
      </div>

      <div className="p-5 pt-0">
        <button
          onClick={onToggle}
          className="w-full py-2 bg-gray-50 hover:bg-gray-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300 text-sm font-semibold rounded-lg transition-colors border border-gray-200 dark:border-slate-700"
        >
          {isExpanded 
            ? (language === "hi" ? "विवरण छुपाएं" : "Hide Details") 
            : (language === "hi" ? "विवरण देखें" : "View Instructions")}
        </button>

        {/* Expandable Instructions Section */}
        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-800 animate-fade-in space-y-4">
            <div>
              <h4 className="text-sm font-bold text-gray-800 dark:text-slate-200 mb-1">
                {language === "hi" ? "लाभ (Benefits)" : "Benefits"}
              </h4>
              {Array.isArray(getTranslation("benefits")) ? (
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-600 dark:text-slate-400">
                  {getTranslation("benefits").map((benefit, idx) => (
                    <li key={idx} className="pl-1 text-left">{benefit}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-600 dark:text-slate-400 text-left">{getTranslation("benefits")}</p>
              )}
            </div>

            <div>
              <h4 className="text-sm font-bold text-gray-800 dark:text-slate-200 mb-1">
                {language === "hi" ? "चरण (Steps)" : "Steps"}
              </h4>
              <ol className="list-decimal list-inside space-y-1 text-left">
                {getTranslation("steps").map((step, idx) => (
                  <li key={idx} className="text-sm text-gray-600 dark:text-slate-400 pl-1">
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            {item.gifUrl && (
              <div className="mt-3 overflow-hidden rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-900">
                <img
                  src={item.gifUrl}
                  alt={`${item.name} demonstration`}
                  className="w-full h-auto block"
                  loading="lazy"
                />
              </div>
            )}


          </div>
        )}
      </div>
    </div>
  );
}
