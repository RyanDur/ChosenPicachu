import * as schema from 'schemawax';

type Landed = {readonly landed: true};

const stamp: Landed = {landed: true};

const decoder: schema.Decoder<Landed> = schema.object({required: {landed: schema.literal(true)}});

const stampedOn = (state: unknown): boolean => decoder.is(state);

export const landedEntry = {stamp, stampedOn};
