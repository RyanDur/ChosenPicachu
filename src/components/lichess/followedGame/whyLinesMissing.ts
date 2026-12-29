const reasons = ['busy', 'silent', 'unreadable'] as const;

export type WhyLinesMissing = typeof reasons[number];

const isOne = (why: string): why is WhyLinesMissing => reasons.some(reason => reason === why);

export const whyLinesMissing = {isOne};
