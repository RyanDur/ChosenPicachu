import {asyncFailure, asyncResult, asyncSuccess, Maybe, maybe, nothing, requesting, Result} from '@ryandur/sand';
import {HTTPError} from './HTTPError';
import {refusals} from './refusals';

export type HTTPMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

const answered = (status: number) => (response: Response): boolean => response.status === status;
const isOk = answered(200);
const isCreated = answered(201);
const isNoContent = answered(204);

type RequestHeaders = Record<string, string>;

const formHeaders: RequestHeaders = {'content-type': 'application/x-www-form-urlencoded'};
const formOf = (fields: Record<string, string>): string => new URLSearchParams(fields).toString();

export const http = {
  get: <T>(
    endpoint: string,
    {cache, headers, signal}: {cache?: RequestCache; headers?: RequestHeaders; signal?: AbortSignal} = {}
  ): Result.Async<T, HTTPError> =>
    request(endpoint, 'GET', {cache, headers, signal}).mBind(response =>
      maybe(response, isOk).map(bodyResult)
        .orElse(fail(response))),

  post: <T>(
    endpoint: string,
    body: unknown,
    {headers}: {headers?: RequestHeaders} = {}
  ): Result.Async<T, HTTPError> =>
    request(endpoint, 'POST', {body, headers}).mBind(postAnswer),

  // sand's requesting writes every body as JSON
  postForm: <T>(
    endpoint: string,
    fields: Record<string, string>,
    {signal}: {signal?: AbortSignal} = {}
  ): Result.Async<T, HTTPError> =>
    asyncResult(fetch(endpoint, {method: 'POST', mode: 'cors', headers: formHeaders, body: formOf(fields), signal}))
      .or(() => asyncFailure(HTTPError.NETWORK_ERROR))
      .mBind(postAnswer),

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

const bodyResult = (response: Response) =>
  asyncResult(response.json()).or(() => asyncFailure(HTTPError.JSON_BODY_ERROR));
const postAnswer = (response: Response) =>
  maybe(response, isOk).or(() => maybe(response, isCreated)).map(bodyResult).orElse(fail(response));
const noBody = <T>() => asyncSuccess<Maybe<T>, HTTPError>(nothing());
const createdBody = <T>(response: Response) => bodyResult(response).map((body: T) => maybe(body));

type RequestOptions = {body?: unknown; cache?: RequestCache; headers?: RequestHeaders; signal?: AbortSignal};

const request = (uri: string, method: HTTPMethod, {body, cache, headers, signal}: RequestOptions = {}) =>
  requesting(uri, {method, mode: 'cors', body, cache, headers, signal}, () => HTTPError.NETWORK_ERROR);

const fail = (response: Response) => asyncFailure(maybe(refusals[response.status]).orElse(HTTPError.UNKNOWN));
