export interface MailAnalysisResult {
  wordCount: number;
  readingSeconds: number;
  toneLabel: string;
  salutation: string;
  closing: string;
  checks: { label: string; passed: boolean }[];
  templateSubject: string;
  templateBody: string;
  detectedVariables: string[];
  summaryNote: string;
}

export function extractVariables(text: string): string[] {
  const matches = text.match(/\{\{([a-zA-Z0-9_]+)\}\}/g) || [];
  return Array.from(new Set(matches.map((m) => m.slice(2, -2))));
}

export function fillTemplate(text: string, values: Record<string, string>): string {
  return text.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (full, key: string) => {
    const val = values[key]?.trim();
    return val ? val : full;
  });
}

export function analyzePreviousMail(rawSubject: string, rawBody: string): MailAnalysisResult {
  const subject = rawSubject.trim();
  const body = rawBody.trim();
  const lines = body
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const words = body.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const readingSeconds = Math.max(10, Math.round((wordCount / 180) * 60));

  const salutationLine =
    lines.find((l) => /^(dear|respected|greetings|assalamu|hello|hi)\b/i.test(l)) ||
    'Not detected';

  const closingLine =
    [...lines]
      .reverse()
      .find((l) =>
        /^(sincerely|best regards|warm regards|regards|yours faithfully|thank you|respectfully)/i.test(
          l
        )
      ) || 'Not detected';

  // Detect formality
  const formalHits = (
    body.match(
      /\b(respected|kindly|request|permission|behalf|honor|honour|sincerely|faithfully|cordially|chapter|university)\b/gi
    ) || []
  ).length;
  const toneLabel =
    formalHits >= 4
      ? 'Formal Academic / Institutional'
      : formalHits >= 2
        ? 'Professional & Polite'
        : 'Direct / Informational';

  // Convert concrete entities into reusable {{variables}}
  let templateSubject = subject;
  let templateBody = body;

  // 1. Replace Salutation Recipient (supports both single-line and multi-line emails)
  templateBody = templateBody.replace(
    /^((?:Dear|Respected)\s+)([^,\n]{2,55})(,)/im,
    '$1{{recipient_name}}$3'
  );

  // 2. Replace explicit dates (e.g., 4 December 2026, December 4, 2026, 04/12/2026)
  const dateRegex =
    /\b(?:\d{1,2}\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s*,?\s*\d{4}|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?,?\s*\d{4}|\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\b/gi;
  templateSubject = templateSubject.replace(dateRegex, '{{event_date}}');
  templateBody = templateBody.replace(dateRegex, '{{event_date}}');

  // 3. Replace explicit times (e.g., 11:00 PM, 3:30 am)
  const timeRegex = /\b\d{1,2}:\d{2}\s*(?:AM|PM|am|pm)\b/g;
  templateBody = templateBody.replace(timeRegex, '{{event_time}}');

  // 4. Replace BDT amounts (৳5,000 / BDT 5000 / Tk. 500)
  const moneyRegex = /(?:৳|BDT\s*|Tk\.?\s*)\d[\d,]*(?:\.\d{1,2})?/gi;
  templateBody = templateBody.replace(moneyRegex, '{{amount_bdt}}');

  // 5. Replace URLs
  const urlRegex = /https?:\/\/[^\s)]+/g;
  templateBody = templateBody.replace(urlRegex, '{{action_link}}');

  // 6. Replace Room / Lab references in both Subject and Body
  const venueRegex = /\b(?:Academic Building\s*#?\d+(?:,\s*Room\s*\d+)?|CSE\s+Lab\s*\d+|Room\s*#?\d{3,4})\b/gi;
  templateSubject = templateSubject.replace(venueRegex, '{{venue}}');
  templateBody = templateBody.replace(venueRegex, '{{venue}}');

  // 7. If subject mentions a year like 2026, parameterize event title hint if none detected
  const detectedVariables = extractVariables(`${templateSubject}\n${templateBody}`);

  const hasDateOrTime =
    dateRegex.test(body) || timeRegex.test(body) || /\b(today|tomorrow|friday|saturday|sunday|monday|tuesday|wednesday|thursday)\b/i.test(body);
  const hasCta =
    /\b(please|kindly|confirm|approve|reply|register|join|grant|let us know|request)\b/i.test(body);
  const hasSignoff = /IEEE|PUSBC|Chairperson|Secretary|Premier University/i.test(body);

  const checks = [
    { label: 'Clear subject line', passed: subject.length >= 8 },
    { label: 'Formal greeting detected', passed: salutationLine !== 'Not detected' },
    { label: 'Date / schedule context included', passed: hasDateOrTime },
    { label: 'Clear request / call-to-action', passed: hasCta },
    { label: 'IEEE CS PUSBC sign-off present', passed: hasSignoff },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const summaryNote = `${toneLabel} · ${wordCount} words · ${passedCount}/5 structural checks passed · ${detectedVariables.length} reusable fields detected.`;

  return {
    wordCount,
    readingSeconds,
    toneLabel,
    salutation: salutationLine,
    closing: closingLine,
    checks,
    templateSubject,
    templateBody,
    detectedVariables,
    summaryNote,
  };
}
