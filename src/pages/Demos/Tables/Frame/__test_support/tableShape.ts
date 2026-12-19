import {within} from '@testing-library/react';
import {computeAccessibleName} from 'dom-accessibility-api';

type CellShape = {
  tag: string;
  classes: string[];
  scope: string | null;
  buttons: (string | null)[];
  name: string;
  ticked?: string;
};

type NameShape = {tag: string; classes: string[]};

type HeaderShape = CellShape & {nameIn: NameShape};

type TableShape = {headers: HeaderShape[]; rows: CellShape[][]};

const described = (cell: HTMLElement): CellShape => ({
  tag: cell.tagName,
  classes: [...cell.classList].sort(),
  scope: cell.getAttribute('scope'),
  buttons: within(cell).queryAllByRole('button', {hidden: true}).map(button => button.getAttribute('aria-label')),
  name: computeAccessibleName(cell),
  ticked: cell.dataset.ticked
});

const nameHolder = (header: HTMLElement): NameShape => {
  const holder = within(header).getByText(computeAccessibleName(header));
  return {tag: holder.tagName, classes: [...holder.classList].sort()};
};

export const tableShape = {
  read: (root: HTMLElement): TableShape => {
    const [head, body] = within(root).getAllByRole('rowgroup', {hidden: true});
    return {
      headers: within(head).getAllByRole('columnheader', {hidden: true})
        .map(header => ({...described(header), nameIn: nameHolder(header)})),
      rows: within(body).getAllByRole('row', {hidden: true})
        .map(lane => [within(lane).getByRole('rowheader', {hidden: true}), ...within(lane).getAllByRole('cell', {hidden: true})].map(described))
    };
  }
};
