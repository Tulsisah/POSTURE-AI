import { libraryData } from "../library/libraryData";

/**
 * Maps detected posture issues to specific exercises/yoga poses.
 * * @param {Array} detectedIssues - Array of objects from AI report, e.g., [{ issueName: 'Kyphosis' }]
 * @param {Number} maxRecommendations - Limit the output to avoid overwhelming the user
 * @returns {Array} - Array of curated exercises from the library
 */
export const generateRecommendations = (
  detectedIssues = [],
  maxRecommendations = 4,
) => {
  if (!detectedIssues || detectedIssues.length === 0) return [];

  const recommendedSet = new Set();
  const curatedList = [];

  // Extract just the issue names for easier matching
  const issueNames = detectedIssues.map((issue) =>
    issue.issueName.toLowerCase(),
  );

  // Loop through the library and find matches
  for (const item of libraryData) {
    const targets = item.targetIssues.map((t) => t.toLowerCase());

    // Check if any of the item's target issues match the user's detected issues
    const isMatch = targets.some((target) => issueNames.includes(target));

    if (isMatch && !recommendedSet.has(item.id)) {
      recommendedSet.add(item.id);
      curatedList.push(item);
    }

    // Stop early if we hit the limit (keeps the action plan concise)
    if (curatedList.length >= maxRecommendations) break;
  }

  // Fallback: If no direct matches, return general posture exercises (e.g., type: 'Stretch')
  if (curatedList.length === 0) {
    return libraryData.filter((item) => item.type === "Stretch").slice(0, 2);
  }

  return curatedList;
};
