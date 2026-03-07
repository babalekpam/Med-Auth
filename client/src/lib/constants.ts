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

export const CPT_CODES = [
  { code: "27447", desc: "Total Knee Arthroplasty (TKA)", cat: "Orthopedic", auth: true },
  { code: "27130", desc: "Total Hip Arthroplasty (THA)", cat: "Orthopedic", auth: true },
  { code: "29827", desc: "Arthroscopic Rotator Cuff Repair", cat: "Orthopedic", auth: true },
  { code: "64483", desc: "Transforaminal Epidural Injection, Lumbar", cat: "Pain Management", auth: true },
  { code: "70553", desc: "MRI Brain with and without Contrast", cat: "Radiology", auth: true },
  { code: "72148", desc: "MRI Lumbar Spine without Contrast", cat: "Radiology", auth: true },
  { code: "93306", desc: "Transthoracic Echocardiography Complete", cat: "Cardiology", auth: true },
  { code: "43239", desc: "Upper GI Endoscopy with Biopsy", cat: "Gastroenterology", auth: true },
  { code: "45378", desc: "Colonoscopy, Diagnostic", cat: "Gastroenterology", auth: false },
  { code: "90837", desc: "Psychotherapy, 60 Minutes", cat: "Mental Health", auth: true },
  { code: "95811", desc: "Polysomnography with CPAP", cat: "Sleep Medicine", auth: true },
  { code: "77067", desc: "Screening Mammography, Bilateral", cat: "Radiology", auth: false },
  { code: "97110", desc: "Therapeutic Exercises, Each 15 Minutes", cat: "Physical Therapy", auth: false },
  { code: "99215", desc: "Office Visit, Established Patient, High Complexity", cat: "E&M", auth: false },
  { code: "19303", desc: "Mastectomy, Simple Complete", cat: "Breast Surgery", auth: true },
  { code: "33533", desc: "CABG Using Arterial Graft, Single", cat: "Cardiac Surgery", auth: true },
];

export const ICD_CODES = [
  { code: "M17.11", desc: "Primary osteoarthritis, right knee", cat: "Musculoskeletal" },
  { code: "M17.12", desc: "Primary osteoarthritis, left knee", cat: "Musculoskeletal" },
  { code: "M16.11", desc: "Unilateral primary osteoarthritis, right hip", cat: "Musculoskeletal" },
  { code: "M75.121", desc: "Complete rotator cuff tear, right shoulder", cat: "Musculoskeletal" },
  { code: "M54.5", desc: "Low back pain", cat: "Musculoskeletal" },
  { code: "M54.16", desc: "Radiculopathy, lumbar region", cat: "Musculoskeletal" },
  { code: "I10", desc: "Essential (primary) hypertension", cat: "Cardiovascular" },
  { code: "I25.10", desc: "Atherosclerotic heart disease without angina", cat: "Cardiovascular" },
  { code: "I50.22", desc: "Chronic systolic heart failure", cat: "Cardiovascular" },
  { code: "E11.9", desc: "Type 2 diabetes mellitus without complications", cat: "Endocrine" },
  { code: "E66.01", desc: "Morbid obesity due to excess calories", cat: "Endocrine" },
  { code: "J44.1", desc: "COPD with acute exacerbation", cat: "Pulmonary" },
  { code: "G47.33", desc: "Obstructive sleep apnea (adult)", cat: "Pulmonary" },
  { code: "C50.911", desc: "Malignant neoplasm, right female breast", cat: "Oncology" },
  { code: "C61", desc: "Malignant neoplasm of prostate", cat: "Oncology" },
  { code: "F32.9", desc: "Major depressive disorder, single episode", cat: "Mental Health" },
  { code: "F41.1", desc: "Generalized anxiety disorder", cat: "Mental Health" },
  { code: "N20.0", desc: "Calculus of kidney", cat: "Urology" },
];

export const CODE_PAIRS: Record<string, string[]> = {
  "27447": ["M17.11", "M17.12"],
  "27130": ["M16.11"],
  "29827": ["M75.121"],
  "64483": ["M54.16", "M54.5"],
  "70553": ["G47.33"],
  "72148": ["M54.5", "M54.16"],
  "93306": ["I25.10", "I50.22"],
  "43239": ["K57.30", "K21.0"],
  "45378": ["K57.30"],
  "95811": ["G47.33"],
  "90837": ["F32.9", "F41.1"],
};

export const PAYER_LIST = Object.keys(PAYER_DATA);

export const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  pending: { bg: "bg-amber-50 dark:bg-amber-950/30", text: "text-amber-700 dark:text-amber-400", dot: "bg-amber-500" },
  approved: { bg: "bg-emerald-50 dark:bg-emerald-950/30", text: "text-emerald-700 dark:text-emerald-400", dot: "bg-emerald-500" },
  denied: { bg: "bg-red-50 dark:bg-red-950/30", text: "text-red-700 dark:text-red-400", dot: "bg-red-500" },
  appealing: { bg: "bg-blue-50 dark:bg-blue-950/30", text: "text-blue-700 dark:text-blue-400", dot: "bg-blue-500" },
  info_requested: { bg: "bg-purple-50 dark:bg-purple-950/30", text: "text-purple-700 dark:text-purple-400", dot: "bg-purple-500" },
};
