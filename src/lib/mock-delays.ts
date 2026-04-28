// Simulate realistic AI processing times
export const MOCK_DELAYS = {
  VOICE_INTAKE: 2000, // 2 seconds for voice processing
  CIE10_ANALYSIS: 3000, // 3 seconds for CIE-10 coding
  DICTAMEN_GENERATION: 2500, // 2.5 seconds for dictamen generation
  OCR_PROCESSING: 4000, // 4 seconds for OCR
  PRICING_CALCULATION: 1500, // 1.5 seconds for pricing
  EMAIL_SENDING: 1000, // 1 second for email
  PDF_GENERATION: 2000, // 2 seconds for PDF generation
  BATCH_PROCESSING: 3000, // 3 seconds for batch operations
} as const;

export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function getRandomDelay(baseMs: number, variance: number = 0.5): number {
  const min = baseMs * (1 - variance);
  const max = baseMs * (1 + variance);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
