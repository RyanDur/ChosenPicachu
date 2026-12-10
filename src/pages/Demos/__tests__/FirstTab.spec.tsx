import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt, demoTabs, pageFoot, partsIndex} from '@pages/Demos/__test_support';

describe('the first tab of the course', () => {
  test('should lead back to no other tab from any of its parts, since no tab comes before it', async () => {
    render(<TestApp at={demosAt('tables')}/>);
    const [firstTab] = await demoTabs.names();
    await demoTabs.open(firstTab);
    const parts = partsIndex.titlesIn(await partsIndex.find());

    const waysBack = await pageFoot.waysBackFromEach(parts);

    expect(waysBack).not.toContainEqual(expect.stringMatching(/^Previous tab/));
  });
});
