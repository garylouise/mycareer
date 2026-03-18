export const careerRecommendations = [];

export function getCareerBySlug(slug) {
  return careerRecommendations.find((career) => career.slug === slug);
}
