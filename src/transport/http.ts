import {asyncFailure, asyncResult, asyncSuccess, has, Maybe, maybe, not, nothing, requesting, Result} from '@ryandur/sand';
import {HTTPError} from './HTTPError';
import {refusals} from './refusals';

export type HTTPMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

const answered = (status: number) => (response: Response): boolean => response.status === status;
const isOk = answered(200);
const isCreated = answered(201);
const isNoContent = answered(204);

type RequestHeaders = Record<string, string>;

type FormOptions = {headers?: RequestHeaders; signal?: AbortSignal};

export type ReadLines = (heard: (line: string) => void) => Result.Async<void, HTTPError>;

const formHeaders: RequestHeaders = {'content-type': 'application/x-www-form-urlencoded'};
const textHeaders: RequestHeaders = {'content-type': 'text/plain'};
const formOf = (fields: Record<string, string>): string => new URLSearchParams(fields).toString();

export const http = {
  get: <T>(
    endpoint: string,
    {cache, headers, signal}: {cache?: RequestCache; headers?: RequestHeaders; signal?: AbortSignal} = {}
  ): Result.Async<T, HTTPError> =>
    request(endpoint, 'GET', {cache, headers, signal}).mBind(response =>
      maybe(response, isOk).map(bodyResult)
        .orElse(fail(response))),

  lines: (
    endpoint: string,
    heard: (line: string) => void,
    {headers, signal}: {headers?: RequestHeaders; signal?: AbortSignal} = {}
  ): Result.Async<void, HTTPError> =>
    request(endpoint, 'GET', {headers, signal}).mBind(response =>
      maybe(response, isOk).map(answer => linesOf(answer, heard))
        .orElse(fail(response))),

  post: <T>(
    endpoint: string,
    body: unknown,
    {headers}: {headers?: RequestHeaders} = {}
  ): Result.Async<T, HTTPError> =>
    request(endpoint, 'POST', {body, headers}).mBind(postAnswer),

  postForm: <T>(
    endpoint: string,
    fields: Record<string, string>,
    options: FormOptions = {}
  ): Result.Async<T, HTTPError> =>
    sendForm(endpoint, fields, options).mBind(postAnswer),

  postFormForAnswer: (
    endpoint: string,
    fields: Record<string, string>,
    options: FormOptions = {}
  ): Result.Async<Response, HTTPError> => sendForm(endpoint, fields, options),

  postFormForLines: (
    endpoint: string,
    fields: Record<string, string>,
    options: FormOptions = {}
  ): Result.Async<ReadLines, HTTPError> =>
    sendForm(endpoint, fields, options).mBind(response =>
      maybe(response, isOk)
        .map(answer => asyncSuccess<ReadLines, HTTPError>(heard => linesOf(answer, heard)))
        .orElse(fail(response))),

  postText: <T>(
    endpoint: string, text: string, {signal}: {signal?: AbortSignal} = {}
  ): Result.Async<T, HTTPError> => sendWritten(endpoint, text, {headers: textHeaders, signal}).mBind(postAnswer),

  put: <T>(endpoint: string, body: unknown): Result.Async<Maybe<T>, HTTPError> =>
    request(endpoint, 'PUT', {body}).mBind(response =>
      maybe(response, isNoContent).map(noBody<T>)
        .or(() => maybe(response, isCreated).map(createdBody<T>))
        .orElse(fail(response))),

  delete: (
    endpoint: string,
    {headers, signal}: {headers?: RequestHeaders; signal?: AbortSignal} = {}
  ): Result.Async<Maybe<never>, HTTPError> =>
    request(endpoint, 'DELETE', {headers, signal}).mBind(response =>
      maybe(response, isNoContent).map(noBody<never>)
        .orElse(fail(response)))
};

// sand's requesting writes every body as JSON
const sendWritten = (
  endpoint: string, body: string, {headers, signal}: {headers: RequestHeaders; signal?: AbortSignal}
): Result.Async<Response, HTTPError> =>
  asyncResult(fetch(endpoint, {method: 'POST', mode: 'cors', headers, body, signal}))
    .or(() => asyncFailure(HTTPError.NETWORK_ERROR));

const sendForm = (
  endpoint: string, fields: Record<string, string>, {headers, signal}: FormOptions
): Result.Async<Response, HTTPError> =>
  sendWritten(endpoint, formOf(fields), {headers: {...headers, ...formHeaders}, signal});

const bodyResult = (response: Response) =>
  asyncResult(response.json()).or(() => asyncFailure(HTTPError.JSON_BODY_ERROR));
const linesOf = ({body}: Response, heard: (line: string) => void): Result.Async<void, HTTPError> => {
  const decoder = new TextDecoder();
  const readOn = (reader: ReadableStreamDefaultReader<Uint8Array>, unfinished: string): Result.Async<void, HTTPError> =>
    asyncResult(reader.read()).or(() => asyncFailure(HTTPError.NETWORK_ERROR)).mBind(({done, value}) => {
      const lines = `${unfinished}${decoder.decode(value, {stream: not(done)})}`.split('\n');
      lines.slice(0, -1).forEach(line => heard(line));
      const last = lines[lines.length - 1];
      if (not(done)) return readOn(reader, last);
      if (has(last)) heard(last);
      return asyncSuccess<void, HTTPError>(undefined);
    });
  return maybe(body).map(stream => readOn(stream.getReader(), '')).orElse(asyncSuccess<void, HTTPError>(undefined));
};
const postAnswer = (response: Response) =>
  maybe(response, isOk).or(() => maybe(response, isCreated)).map(bodyResult).orElse(fail(response));
const noBody = <T>() => asyncSuccess<Maybe<T>, HTTPError>(nothing());
const createdBody = <T>(response: Response) => bodyResult(response).map((body: T) => maybe(body));

type RequestOptions = {body?: unknown; cache?: RequestCache; headers?: RequestHeaders; signal?: AbortSignal};

const request = (uri: string, method: HTTPMethod, {body, cache, headers, signal}: RequestOptions = {}) =>
  requesting(uri, {method, mode: 'cors', body, cache, headers, signal}, () => HTTPError.NETWORK_ERROR);

const fail = (response: Response) => asyncFailure(maybe(refusals[response.status]).orElse(HTTPError.UNKNOWN));
