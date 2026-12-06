import {render, screen} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {Paths} from '@navigation';
import {CarriedLink} from '@navigation/carried-link';

describe('a carried link', () => {
  test('should keep a link within the reader’s own page free of the place they are on', async () => {
    const onTheMenuPart = `${Paths.demos}tables/menu/`;
    render(<TestApp at={`${onTheMenuPart}?demos-world=vanilla`}><CarriedLink to="#the-grip">the grip</CarriedLink></TestApp>);

    expect(await screen.findByRole('link', {name: 'the grip'}))
      .toHaveAttribute('href', `${onTheMenuPart}?demos-world=vanilla#the-grip`);
  });

  test('should keep the Practice tab the reader left on a link from the Record to the Demos', async () => {
    render(<TestApp at={`${Paths.record}?practice-place=behavior`}><CarriedLink to={Paths.demos}>The Demos</CarriedLink></TestApp>);

    expect(await screen.findByRole('link', {name: 'The Demos'}))
      .toHaveAttribute('href', `${Paths.demos}?practice-place=behavior`);
  });
});
