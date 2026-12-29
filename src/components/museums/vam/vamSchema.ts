import * as schema from 'schemawax';

const VAMInfoDecoder = schema.object({
  required: {
    record_count: schema.number,
    pages: schema.number,
    page_size: schema.number
  }
});

// the V&A sends empty images for a work with no picture, and an empty maker for some works
const VAMImagesDecoder = schema.object({
  optional: {
    _iiif_image_base_url: schema.string
  }
});

const VAMMakerDecoder = schema.object({
  optional: {
    name: schema.string
  }
});

const VAMSearchRecordDecoder = schema.object({
  required: {
    systemNumber: schema.string,
    _primaryTitle: schema.string
  },
  optional: {
    objectType: schema.string,
    _primaryMaker: VAMMakerDecoder,
    _images: VAMImagesDecoder
  }
});

const VAMAllArtSchema = schema.object({
  required: {
    info: VAMInfoDecoder,
    records: schema.array(VAMSearchRecordDecoder)
  }
});

const VAMNameDecoder = schema.object({
  required: {
    text: schema.string
  }
});

const VAMPersonDecoder = schema.object({
  required: {
    name: VAMNameDecoder
  }
});

const VAMTitleDecoder = schema.object({
  required: {
    title: schema.string
  }
});

const VAMDetailRecordDecoder = schema.object({
  required: {
    systemNumber: schema.string,
    objectType: schema.string
  },
  optional: {
    titles: schema.array(VAMTitleDecoder),
    artistMakerPerson: schema.array(VAMPersonDecoder),
    images: schema.array(schema.string)
  }
});

const VAMArtSchema = schema.object({
  required: {
    record: VAMDetailRecordDecoder
  }
});

export type VAMSearchRecord = schema.Output<typeof VAMSearchRecordDecoder>;
export type VAMAllArtResponse = schema.Output<typeof VAMAllArtSchema>;
export type VAMArtResponse = schema.Output<typeof VAMArtSchema>;

export const vamSchema = {
  allArt: VAMAllArtSchema,
  art: VAMArtSchema
};
