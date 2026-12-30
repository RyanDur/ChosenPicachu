import {Children, Key, ReactElement, ReactNode, cloneElement, isValidElement} from 'react';

type NamedCell = ReactElement<Record<string, unknown>>;

const nameIn = (cell: NamedCell, prop: string): unknown => cell.props[prop] ?? cell.props[`data-${prop}`];

const named = (prop: string) => (child: ReactNode): child is NamedCell =>
  isValidElement<Record<string, unknown>>(child) && typeof nameIn(child, prop) === 'string';

const keyed = (cell: ReactElement, key: Key): ReactElement => cloneElement(cell, {key});

const inOrder = (children: ReactNode, order: readonly string[], prop: string): ReactElement[] => {
  const cells = Children.toArray(children).filter(named(prop));
  return order.flatMap(name => cells.filter(cell => nameIn(cell, prop) === name).map(cell => keyed(cell, name)));
};

export const namedCells = {inOrder};
