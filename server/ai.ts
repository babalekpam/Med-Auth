import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function suggestMedicalCodes(
  patientDescription: string,
  age?: number,
  payer?: string
): Promise<{
  cptCode: string;
  cptDescription: string;
  icdCodes: string[];
  icdDescriptions: string[];
  justification: string;
}> {
  const payerContext = payer ? `\nInsurance payer: ${payer}` : "";
  const ageContext = age ? `\nPatient age: ${age}` : "";

  const prompt = `You are a medical coding expert. Based on this patient description, suggest the most appropriate CPT procedure code and ICD-10 diagnosis codes.

Patient description: ${patientDescription}${ageContext}${payerContext}

Return your response in this exact JSON format:
{
  "cptCode": "XXXXX",
  "cptDescription": "full description of procedure",
  "icdCodes": ["A00.0", "B00.0"],
  "icdDescriptions": ["description 1", "description 2"],
  "justification": "why these codes are appropriate for this case"
}

Only return valid JSON, no other text.`;

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 500,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");
  const clean = content.text.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(clean);
  return {
    cptCode: parsed.cptCode,
    cptDescription: parsed.cptDescription,
    icdCodes: parsed.icdCodes,
    icdDescriptions: parsed.icdDescriptions,
    justification: parsed.justification,
  };
}

export async function analyzeRiskAI(
  payer: string,
  cptCode: string,
  cptDescription: string,
  icdCode: string,
  icdDescription: string,
  patientAge?: number,
  clinicalNotes?: string
): Promise<{
  riskScore: number;
  riskLevel: "low" | "moderate" | "high" | "critical";
  denialLikelihood: number;
  denialReasons: string[];
  recommendations: string[];
  clinicalInsight: string;
}> {
  const ageContext = patientAge ? `\nPatient age: ${patientAge}` : "";
  const notesContext = clinicalNotes ? `\nClinical notes: ${clinicalNotes}` : "";

  const prompt = `You are an expert medical prior authorization analyst. Analyze the denial risk for this prior authorization request.

Payer: ${payer}
Procedure: CPT ${cptCode} - ${cptDescription}
Diagnosis: ICD-10 ${icdCode} - ${icdDescription}${ageContext}${notesContext}

Provide a risk assessment in this JSON format:
{
  "riskScore": 0-100,
  "riskLevel": "low|moderate|high|critical",
  "denialLikelihood": 0-100,
  "denialReasons": ["reason 1", "reason 2", "reason 3"],
  "recommendations": ["action 1", "action 2"],
  "clinicalInsight": "detailed insight about medical necessity and approval likelihood"
}

Only return valid JSON, no other text.`;

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 700,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");
  const clean = content.text.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(clean);
  return {
    riskScore: parsed.riskScore,
    riskLevel: parsed.riskLevel,
    denialLikelihood: parsed.denialLikelihood,
    denialReasons: parsed.denialReasons,
    recommendations: parsed.recommendations,
    clinicalInsight: parsed.clinicalInsight,
  };
}

export async function generateAppealLetterAI(
  patientName: string,
  patientDOB: string,
  payer: string,
  cptCode: string,
  cptDescription: string,
  icdCode: string,
  icdDescription: string,
  physician: string,
  clinicalNotes: string,
  denialReason: string,
  urgency: string
): Promise<string> {
  const urgencyNote = urgency === "urgent" ? "This is an urgent case requiring expedited review. " : "";

  const prompt = `You are a medical billing expert. Generate a professional prior authorization appeal letter.

${urgencyNote}
Patient: ${patientName}
DOB: ${patientDOB}
Payer: ${payer}
Procedure: CPT ${cptCode} - ${cptDescription}
Diagnosis: ICD-10 ${icdCode} - ${icdDescription}
Ordering Physician: ${physician}
Original Denial Reason: ${denialReason}
Clinical Notes: ${clinicalNotes}

Generate a compelling, professional appeal letter that:
1. Clearly states the authorization ID and patient information
2. Addresses the specific denial reason
3. Provides clinical evidence of medical necessity
4. Cites relevant medical guidelines and evidence
5. Requests reversal of the denial
6. Is appropriate for peer-to-peer review

Format the letter professionally with proper spacing and sections.`;

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 2000,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");
  return content.text;
}
