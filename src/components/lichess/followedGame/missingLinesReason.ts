const reasons = ['busy', 'silent', 'unreadable'] as const;

export type MissingLinesReason = typeof reasons[number];

const isOne = (why: string): why is MissingLinesReason => reasons.some(reason => reason === why);

export const missingLinesReason = {isOne};
