export const PAYER_DATA: Record<string, { rate: number; days: number; denials: string[]; phone: string }> = {
  "UnitedHealthcare": { rate: 78, days: 3, denials: ["Medical necessity not established", "Conservative treatment not documented", "InterQual criteria not met"], phone: "1-888-445-8745" },
  "Aetna": { rate: 71, days: 5, denials: ["Step therapy not completed", "Peer-to-peer review required", "Insufficient clinical documentation"], phone: "1-800-872-3862" },
  "Blue Cross Blue Shield": { rate: 82, days: 2, denials: ["Provider not in network", "Duplicate submission", "Benefit limitation or exclusion"], phone: "1-800-521-2227" },
  "Cigna": { rate: 69, days: 4, denials: ["Step therapy not documented", "PT records insufficient", "Medical necessity not satisfied"], phone: "1-800-244-6224" },
  "Humana": { rate: 74, days: 3, denials: ["Service experimental", "Not a covered benefit", "Prior referral required"], phone: "1-800-448-6262" },
  "Anthem": { rate: 67, days: 6, denials: ["eviCore determination required", "Documentation incomplete", "Clinical peer review pending"], phone: "1-855-367-3071" },
  "Medicare": { rate: 85, days: 2, denials: ["Not medically necessary per LCD", "Frequency limitation exceeded", "Incorrect modifier"], phone: "1-800-633-4227" },
  "Medicaid": { rate: 80, days: 4, denials: ["PA not obtained in advance", "Non-covered service", "Member coverage not active"], phone: "1-877-801-0369" },
  "Molina Healthcare": { rate: 72, days: 4, denials: ["Medical necessity criteria not met", "Prior auth not obtained", "Service not covered"], phone: "1-888-665-4621" },
  "Centene": { rate: 70, days: 5, denials: ["Not medically necessary", "Step therapy required", "Experimental treatment"], phone: "1-800-348-6803" },
  "Kaiser Permanente": { rate: 88, days: 2, denials: ["Non-covered benefit", "Out of network", "Clinical criteria not met"], phone: "1-800-390-3510" },
  "Tricare": { rate: 83, days: 3, denials: ["Referral not on file", "Service not authorized", "Provider certification issue"], phone: "1-800-874-2273" },
};

export const PAYER_LIST = Object.keys(PAYER_DATA);

export const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  pending: { bg: "bg-amber-50 dark:bg-amber-950/30", text: "text-amber-700 dark:text-amber-400", dot: "bg-amber-500" },
  approved: { bg: "bg-emerald-50 dark:bg-emerald-950/30", text: "text-emerald-700 dark:text-emerald-400", dot: "bg-emerald-500" },
  denied: { bg: "bg-red-50 dark:bg-red-950/30", text: "text-red-700 dark:text-red-400", dot: "bg-red-500" },
  appealing: { bg: "bg-blue-50 dark:bg-blue-950/30", text: "text-blue-700 dark:text-blue-400", dot: "bg-blue-500" },
  info_requested: { bg: "bg-purple-50 dark:bg-purple-950/30", text: "text-purple-700 dark:text-purple-400", dot: "bg-purple-500" },
};
