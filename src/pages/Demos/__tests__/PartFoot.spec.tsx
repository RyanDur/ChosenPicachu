import {render} from '@testing-library/react';
import {createMemoryRouter, RouterProvider} from 'react-router';
import {PartFoot} from '../PartFoot';
import {ThePart} from '../the-part';
import {pageFoot} from '../__test_support';

const firstOfTheBook = createMemoryRouter([{
  path: '/',
  element: <ThePart value={{
    heading: 'The first part',
    headingId: 'first-heading',
    place: 'part 1 of 2',
    previous: {kind: 'first-part'},
    next: {kind: 'part', title: '2. The second part', address: '/second/'}
  }}>
    <PartFoot/>
  </ThePart>
}]);

describe('the foot of a part', () => {
  test('should lead only onward from the first part of the first tab, since nothing comes before it', async () => {
    render(<RouterProvider router={firstOfTheBook}/>);

    expect(await pageFoot.leadsOn()).toEqual([['Next: 2. The second part', '/second/']]);
  });
});
