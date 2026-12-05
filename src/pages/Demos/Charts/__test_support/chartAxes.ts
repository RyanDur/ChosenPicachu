import {screen, within} from '@testing-library/react';

const of = (chart: string): HTMLElement => screen.getByRole('region', {name: chart});

const priceLabel = (chart: string, price: string): HTMLElement => within(of(chart)).getByText(price);

const timeMarks = (chart: string): HTMLElement[] => within(of(chart)).getAllByRole('time');

export const chartAxes = {of, priceLabel, timeMarks};
