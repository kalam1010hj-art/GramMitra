// Shared category values must match the Django GovernmentScheme choices.
export const schemeCategories = [
  { value: "AGRICULTURE", label: "Agriculture", description: "Support for farmers and agricultural livelihoods." },
  { value: "EDUCATION", label: "Education", description: "Education programmes and learning opportunities." },
  { value: "HEALTH", label: "Health", description: "Healthcare programmes and medical assistance." },
  { value: "HOUSING", label: "Housing", description: "Housing assistance for eligible families." },
  { value: "EMPLOYMENT", label: "Employment", description: "Livelihood and employment opportunities." },
  { value: "PENSION", label: "Pension", description: "Social security and pension programmes." },
  { value: "WOMEN", label: "Women welfare", description: "Support for women's welfare and livelihoods." },
  { value: "STUDENT", label: "Students", description: "Scholarships and student-specific benefits." },
  { value: "OTHER", label: "Other schemes", description: "Explore additional government programmes." },
];

export function normalizeCategory(value) {
  const key = (value || "").toUpperCase();
  return schemeCategories.some(category => category.value === key) ? key : "";
}
