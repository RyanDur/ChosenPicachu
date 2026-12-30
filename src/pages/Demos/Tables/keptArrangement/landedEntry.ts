import * as schema from 'schemawax';

type LandingStamp = {readonly landed: true};

const stamp: LandingStamp = {landed: true};

const decoder: schema.Decoder<LandingStamp> = schema.object({required: {landed: schema.literal(true)}});

const stampedOn = (state: unknown): boolean => decoder.is(state);

export const landedEntry = {stamp, stampedOn};
