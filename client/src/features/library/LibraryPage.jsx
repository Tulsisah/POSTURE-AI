import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import ExerciseCard from "./ExerciseCard";
import { libraryData } from "./libraryData";
import { hindiTranslations } from "./hindiTranslations";
import { useUiStore } from "../../shared/store/uiStore";

export default function LibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryFromUrl = searchParams.get("category") || "All";

  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState(categoryFromUrl);
  const { language } = useUiStore();
  const [expandedCardId, setExpandedCardId] = useState(null);

  const openParam = searchParams.get("open");
  useEffect(() => {
    setActiveCategory(categoryFromUrl);
    if (openParam) {
      const matchedItem = libraryData.find(
        (item) => item.name.toLowerCase() === openParam.toLowerCase()
      );
      if (matchedItem) {
        setExpandedCardId(matchedItem.id);
        return;
      }
    }
    setExpandedCardId(null);
  }, [categoryFromUrl, openParam]);

  const handleCategoryClick = (category) => {
    setActiveCategory(category);
    setExpandedCardId(null);
    if (category === "All") {
      searchParams.delete("category");
    } else {
      searchParams.set("category", category);
    }
    searchParams.delete("open");
    setSearchParams(searchParams);
  };

  const categories = ["All", "Exercise", "Yoga", "Stretch"];

  // Memoized filter logic for performance optimization matching both EN and HI
  const filteredData = useMemo(() => {
    return libraryData.filter((item) => {
      const matchesCategory =
        activeCategory === "All" || item.type === activeCategory;
      
      const searchLower = searchTerm.toLowerCase();

      const nameMatch =
        item.name.toLowerCase().includes(searchLower) ||
        (hindiTranslations.exercises[item.name]?.name || "").toLowerCase().includes(searchLower);

      const issuesMatch = item.targetIssues.some((issue) =>
        issue.toLowerCase().includes(searchLower) ||
        (hindiTranslations.issues[issue] || "").toLowerCase().includes(searchLower)
      );

      return matchesCategory && (nameMatch || issuesMatch);
    });
  }, [searchTerm, activeCategory]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header & Search Section */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-slate-100 tracking-tight mb-4">
            {language === "hi" ? "सुधारात्मक व्यायाम पुस्तकालय" : "Corrective Library"}
          </h1>
          <p className="text-lg text-gray-600 dark:text-slate-400 mb-8">
            {language === "hi"
              ? "अपनी शारीरिक मुद्रा (Posture) को ठीक करने के लिए वैज्ञानिक रूप से प्रमाणित व्यायामों, योग आसनों और स्ट्रेच का पता लगाएं।"
              : "Explore scientifically-backed exercises, yoga poses, and stretches to fix your posture."}
          </p>

          <div className="relative">
            <input
              type="text"
              placeholder={
                language === "hi"
                  ? "व्यायाम के नाम या समस्या से खोजें (जैसे: गर्दन का दर्द या Forward Head)..."
                  : "Search by exercise name or issue (e.g., Forward Head)..."
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
            <div className="absolute left-4 top-4 text-gray-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => handleCategoryClick(category)}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 ${
                activeCategory === category
                  ? "bg-blue-600 dark:bg-blue-500 text-white shadow-md"
                  : "bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700"
              }`}
            >
              {language === "hi"
                ? (hindiTranslations.categories[category] || category)
                : category}
            </button>
          ))}
        </div>

        {/* Results Grid */}
        {filteredData.length > 0 ? (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-8">
            {filteredData.map((item) => {
              return (
                <div key={item.id} className="break-inside-avoid inline-block w-full mb-8">
                  <ExerciseCard
                    item={item}
                    isExpanded={expandedCardId === item.id}
                    onToggle={() => setExpandedCardId(expandedCardId === item.id ? null : item.id)}
                    language={language}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-2">
              {language === "hi" ? "कोई व्यायाम नहीं मिला" : "No exercises found"}
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              {language === "hi"
                ? "कृपया अपनी खोज शब्द या श्रेणी फ़िल्टर को बदलने का प्रयास करें।"
                : "Try adjusting your search term or category filter."}
            </p>
            <button
              onClick={() => {
                setSearchTerm("");
                handleCategoryClick("All");
              }}
              className="mt-4 text-blue-600 dark:text-blue-400 font-semibold hover:underline"
            >
              {language === "hi" ? "फ़िल्टर साफ़ करें" : "Clear filters"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
