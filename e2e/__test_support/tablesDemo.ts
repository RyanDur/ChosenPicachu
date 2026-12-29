import type {Locator, Page} from '@playwright/test';
import {demosPage} from './demosPage';

export const tablesDemo = (page: Page) => ({
  tutorials: {
    title: demosPage(page).partTitle,
    script: page.getByRole('figure', {name: /^Script/})
  },
  partLink: (name: string): Locator =>
    page.getByRole('navigation', {name: 'Parts', exact: true}).getByRole('link', {name, exact: true}),
  sketch: page.getByRole('region', {name: 'the sketch', exact: true}),
  sketchedMeasure: (name: string): Locator =>
    page.getByRole('region', {name: 'the sketch', exact: true}).getByRole('columnheader', {name, exact: true})
});
