export interface DetectedAction {
  type: "schedule" | "plan" | "checklist" | "code" | "note";
  canAddToCalendar?: boolean;
  canCreateTasks?: boolean;
  canSaveAsProject?: boolean;
  canSaveAsCode?: boolean;
  confidence: number;
}

export function detectActionableContent(text: string): DetectedAction {
  // Check for time-based schedules
  const hasSpecificTimes = /\d{1,2}:\d{2}\s*(AM|PM|am|pm)/.test(text);
  const hasTimeRanges = /\d{1,2}:\d{2}\s*(-|to|–)\s*\d{1,2}:\d{2}/.test(text);
  const hasDayReferences = /\b(day \d+|week \d+|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i.test(text);

  // Check for list formats
  const hasNumberedList = /^\d+\.\s/m.test(text);
  const hasBulletList = /^[\-\*•]\s/m.test(text);
  const hasCheckboxes = /^[\-\*]\s\[[ x]\]/m.test(text);

  // Check for code
  const hasCodeBlock = /```[\s\S]*?```/.test(text);
  const hasCodeKeywords = /\b(function|class|const|let|var|import|export|def|public|private)\b/.test(text);

  // Check for plan/process indicators
  const hasSteps = /\b(step \d+|first|second|third|next|then|finally)\b/i.test(text);
  const hasPhases = /\b(phase \d+|stage \d+)\b/i.test(text);

  // Detect type based on patterns
  if (hasCodeBlock || (hasCodeKeywords && text.split('\n').length > 5)) {
    return {
      type: "code",
      canSaveAsCode: true,
      confidence: 0.9
    };
  }

  if ((hasSpecificTimes || hasTimeRanges) && hasDayReferences) {
    return {
      type: "schedule",
      canAddToCalendar: true,
      canSaveAsProject: true,
      confidence: 0.95
    };
  }

  if (hasCheckboxes) {
    return {
      type: "checklist",
      canCreateTasks: true,
      canSaveAsProject: true,
      confidence: 0.9
    };
  }

  if ((hasNumberedList || hasBulletList) && (hasSteps || hasPhases)) {
    return {
      type: "plan",
      canSaveAsProject: true,
      canCreateTasks: true,
      confidence: 0.85
    };
  }

  if (hasNumberedList || hasBulletList) {
    return {
      type: "checklist",
      canCreateTasks: true,
      canSaveAsProject: true,
      confidence: 0.7
    };
  }

  // Default to note if no strong patterns detected
  return {
    type: "note",
    confidence: 0.5
  };
}

export function extractTitle(content: string, type: string): string {
  // Try to extract a meaningful title from the content
  const lines = content.split('\n').filter(line => line.trim());

  if (lines.length === 0) return `Untitled ${type}`;

  // Look for markdown headers
  const headerMatch = content.match(/^#+\s+(.+)$/m);
  if (headerMatch) return headerMatch[1].trim();

  // Use first substantial line (> 10 chars, < 100 chars)
  const firstLine = lines.find(line => {
    const trimmed = line.trim();
    return trimmed.length > 10 && trimmed.length < 100;
  });

  if (firstLine) {
    // Remove markdown formatting
    return firstLine.replace(/^[#\-\*\d.]+\s*/, '').trim().slice(0, 60);
  }

  return `${type.charAt(0).toUpperCase() + type.slice(1)} - ${new Date().toLocaleDateString()}`;
}
