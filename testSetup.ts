import './src/__test_support/testEnvironment';
import * as matchers from '@testing-library/jest-dom/matchers';
import '@testing-library/jest-dom/vitest';
import {afterAll, afterEach, beforeAll, beforeEach, expect, vi} from 'vitest';
import {faker} from '@faker-js/faker';
import {fibs} from '@components/fibs';
import {server} from '@__test_support/server';

faker.seed(1978);
fibs.seed('the same draw every run');

beforeAll(() => server.listen({onUnhandledRequest: 'error'}));
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => server.close());

// vitest hides a passing test's stderr, so a test that writes to console.error fails here instead
beforeEach(() => {
  const errorsWritten = vi.spyOn(console, 'error');
  return () => {
    const written = errorsWritten.mock.calls.length;
    errorsWritten.mockRestore();
    if (written) throw new Error('the test, or work an earlier test left running, wrote to console.error; its stderr shows what');
  };
});

expect.extend(matchers);

// jsdom lacks these platform pieces, or has them in name only; the suite supplies stand-ins
// React picks the unprefixed animationend only when AnimationEvent exists at load
globalThis.AnimationEvent ??= class extends Event {
  readonly animationName = '';
  readonly elapsedTime = 0;
  readonly pseudoElement = '';
};
/* eslint-disable tests/no-double-of-ours -- jsdom's own pointer capture never holds a pointer; this one keeps it until
   it is released, where the platform also drops it when the element leaves the page. jsdom lacks the rest, which are
   inert here */
const capturedPointers = new WeakMap<Element, Set<number>>();
const pointersCapturedBy = (element: Element): Set<number> =>
  capturedPointers.get(element) ?? capturedPointers.set(element, new Set()).get(element) ?? new Set();
HTMLElement.prototype.setPointerCapture = function (this: Element, pointerId: number): void {
  pointersCapturedBy(this).add(pointerId);
};
HTMLElement.prototype.releasePointerCapture = function (this: Element, pointerId: number): void {
  pointersCapturedBy(this).delete(pointerId);
};
HTMLElement.prototype.hasPointerCapture = function (this: Element, pointerId: number): boolean {
  return pointersCapturedBy(this).has(pointerId);
};
Element.prototype.getAnimations = () => [];
Document.prototype.getAnimations = () => [];
Element.prototype.scrollIntoView = () => undefined;
window.scrollTo = () => undefined;
Element.prototype.scrollTo = () => undefined;
/* eslint-enable tests/no-double-of-ours */
globalThis.ResizeObserver = class {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
};
globalThis.IntersectionObserver = class {
  readonly root = null;
  readonly rootMargin = '0px';
  readonly scrollMargin = '0px';
  readonly thresholds = [0];
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
};
