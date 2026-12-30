import {http, HttpResponse} from 'msw';
import {has, maybe, not} from '@ryandur/sand';
import {server} from '@__test_support/server';
import {AICAllArtResponse, AICArtResponse, AICSearchResponse} from '@components/museums/aic/aicSchema';
import {environment} from '@transport';
import {HarvardAllArtResponse} from '@components/museums/harvard/harvardSchema';
import {VAMAllArtResponse} from '@components/museums/vam/vamSchema';
import {ClevelandAllArtResponse} from '@components/museums/cleveland/clevelandSchema';

const aicFields = 'id,title,image_id,artist_display,term_titles,thumbnail';
const harvardFields = 'id,title,people,primaryimageurl';

const paramsMatch = (request: Request, expected: Record<string, string>) => {
  const params = new URL(request.url).searchParams;
  return Object.entries(expected).every(([key, value]) => params.get(key) === value);
};

const holding = (): {held: Promise<void>; release: () => void} => {
  let release = (): void => undefined;
  const held = new Promise<void>(resolve => {
    release = resolve;
  });
  return {held, release};
};

type AllArt = {search?: string} & ({limit: number; page: number} | {limit?: never; page: 1});

const sizeAsked = (name: string, limit?: number): Record<string, string> =>
  has(limit) ? {[name]: String(limit)} : {};

const allArtParams = (options: AllArt): Record<string, string> => ({
  'query[exists][field]': 'image_id',
  fields: aicFields,
  page: String(options.page),
  ...sizeAsked('limit', options.limit),
  ...(has(options.search) ? {q: options.search} : {})
});

type HeldAnswer = {
  arrives: () => void;
  served: Promise<{aborted: boolean}>;
};

export const standInMuseums = {
  aic: {
    answersAllArt: (response: AICAllArtResponse, options: AllArt = {page: 1}) =>
      server.use(http.get(`${environment.aicDomain}/search`, ({request}) =>
        paramsMatch(request, allArtParams(options)) ? HttpResponse.json(response) : undefined)),
    holdsAllArt: (response: AICAllArtResponse, options: AllArt = {page: 1}): () => void => {
      const {held, release} = holding();
      server.use(http.get(`${environment.aicDomain}/search`, async ({request}) => {
        if (not(paramsMatch(request, allArtParams(options)))) return undefined;
        await held;
        return HttpResponse.json(response);
      }));
      return release;
    },
    answersEveryPage: (response: AICAllArtResponse) =>
      server.use(http.get(`${environment.aicDomain}/search`, () => HttpResponse.json(response))),
    holdsSuggestions: (word: string, response: AICSearchResponse): HeldAnswer => {
      const {held, release} = holding();
      let serve = (_outcome: {aborted: boolean}): void => undefined;
      const served = new Promise<{aborted: boolean}>(resolve => {
        serve = resolve;
      });
      server.use(http.get(`${environment.aicDomain}/search`, async ({request}) => {
        if (not(paramsMatch(request, {'query[term][title]': word, fields: 'suggest_autocomplete_all'}))) return undefined;
        await held;
        serve({aborted: request.signal.aborted});
        return HttpResponse.json(response);
      }));
      return {arrives: release, served};
    },
    answersPiece: (response: AICArtResponse, id: number) =>
      server.use(http.get(`${environment.aicDomain}/:id`, ({request, params}) =>
        params.id === String(id) && paramsMatch(request, {fields: aicFields})
          ? HttpResponse.json(response)
          : undefined)),
    holdsPiece: (response: AICArtResponse, id: number): () => void => {
      const {held, release} = holding();
      server.use(http.get(`${environment.aicDomain}/:id`, async ({request, params}) => {
        if (params.id !== String(id) || not(paramsMatch(request, {fields: aicFields}))) return undefined;
        await held;
        return HttpResponse.json(response);
      }));
      return release;
    },
    refusesPictures: () =>
      server.use(http.get(`${environment.aicPictures}/:image/info.json`, () => HttpResponse.error())),
    holdsPictures: (): () => void => {
      const {held, release} = holding();
      server.use(http.get(`${environment.aicPictures}/:image/info.json`, async () => {
        await held;
        return HttpResponse.json({});
      }));
      return release;
    }
  },
  cleveland: {
    answersAllArt: (
      response: ClevelandAllArtResponse,
      {limit, page, search}: AllArt = {page: 1}
    ) =>
      server.use(http.get(`${environment.clevelandDomain}/`, ({request}) =>
        paramsMatch(request, {
          skip: String(maybe(limit).map(size => (page - 1) * size).orElse(0)),
          ...sizeAsked('limit', limit),
          has_image: '1',
          ...(has(search) ? {q: search} : {})
        }) ? HttpResponse.json(response) : undefined))
  },
  harvard: {
    answersAllArt: (response: HarvardAllArtResponse, limit?: number) =>
      server.use(http.get(environment.harvardDomain, ({request}) =>
        paramsMatch(request, {
          q: 'imagepermissionlevel:0 AND _exists_:primaryimageurl',
          page: '1',
          ...sizeAsked('size', limit),
          fields: harvardFields,
          apikey: environment.harvardAPIKey
        }) ? HttpResponse.json(response) : undefined)),
    neverAnswers: () =>
      server.use(http.get(environment.harvardDomain, () => new Promise<never>(() => undefined)))
  },
  vam: {
    answersAllArt: (
      response: VAMAllArtResponse,
      {limit, page, search}: AllArt = {page: 1}
    ) =>
      server.use(http.get(`${environment.vamDomain}/objects/search`, ({request}) =>
        paramsMatch(request, {
          page: String(page),
          ...sizeAsked('page_size', limit),
          images_exist: 'true',
          ...(has(search) ? {q: search} : {})
        }) ? HttpResponse.json(response) : undefined)),
    holdsAllArt: (
      response: VAMAllArtResponse,
      {limit, page}: AllArt = {page: 1}
    ): () => void => {
      const {held, release} = holding();
      server.use(http.get(`${environment.vamDomain}/objects/search`, async ({request}) => {
        if (not(paramsMatch(request, {page: String(page), ...sizeAsked('page_size', limit), images_exist: 'true'}))) return undefined;
        await held;
        return HttpResponse.json(response);
      }));
      return release;
    },
    answersSuggestions: (
      response: VAMAllArtResponse,
      {search, count}: {search: string; count: number}
    ) =>
      server.use(http.get(`${environment.vamDomain}/objects/search`, ({request}) =>
        paramsMatch(request, {q: search, page_size: String(count), images_exist: 'true'})
          ? HttpResponse.json(response) : undefined)),
    refusesPictures: () =>
      server.use(http.get(`${environment.vamPictures}/:image/info.json`, () => HttpResponse.error())),
    holdsPictures: (): () => void => {
      const {held, release} = holding();
      server.use(http.get(`${environment.vamPictures}/:image/info.json`, async () => {
        await held;
        return HttpResponse.json({});
      }));
      return release;
    }
  }
};
