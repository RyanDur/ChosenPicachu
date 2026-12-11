import * as schema from 'schemawax';

type Landed = {readonly landed: true};

const mark: Landed = {landed: true};

const decoder: schema.Decoder<Landed> = schema.object({required: {landed: schema.literal(true)}});

const markedOn = (state: unknown): boolean => decoder.is(state);

export const landedEntry = {mark, markedOn};
