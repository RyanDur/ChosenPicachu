import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {adaLovelace, arrivalPatience, siteFrame, usersPage} from './__test_support';

test('a reader adds a person to the roster, corrects them, and still finds them there after leaving', {tag: ['@iPhone', '@desktop', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  const site = siteFrame(page);
  const users = usersPage(page);
  await page.goto('');
  await site.hydrated();

  await test.step('chooses Users from the site’s pages, and finds people there', async () => {
    await site.bringsUpThePages();
    await site.railLink('Users').click();

    await expect(page).toHaveURL(/\/users\//);
    await expect(site.title).toHaveText('Users');
    await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});
  });

  await test.step('adds Ada, and the form empties for the next person', async () => {
    await users.add(adaLovelace);

    await expect(users.rowOf(adaLovelace)).toContainText('London');
    await expect(users.firstName).toHaveValue('');
  });

  const friend = await test.step('gives Ada a friend from the roster', async () => {
    const chosen = await users.firstInTheRoster.innerText();
    await users.befriends(adaLovelace, chosen);

    await expect(users.friendsOf(adaLovelace)).toHaveText([chosen]);
    return chosen;
  });

  await test.step('looks at Ada, and goes on to edit her', async () => {
    await users.chooses('View', adaLovelace);

    await expect(users.actionsOpenFor(adaLovelace)).toBeHidden();
    await expect.poll(users.shownName).toBe('Ada Lovelace');
    await users.edit.click();
    await expect(users.homeCity).toBeEditable();
  });

  await test.step('corrects her city, and the form is ready to add someone again', async () => {
    await users.homeCity.fill('Marylebone');
    await users.update.click();

    await expect(users.rowOf(adaLovelace)).toContainText('Marylebone');
    await expect(users.firstName).toHaveValue('');
    await expect(page).not.toHaveURL(/users-id/);
  });

  await test.step('goes to Home, comes back, and finds Ada with her new city and her friend', async () => {
    await site.bringsUpThePages();
    await site.railLink('Home').click();
    await expect(page).toHaveURL(/\/ChosenPicachu\/$/);
    await expect(users.people).toBeHidden();
    await site.bringsUpThePages();
    await site.railLink('Users').click();

    await expect(users.rowOf(adaLovelace)).toContainText('Marylebone', {timeout: arrivalPatience});
    await expect(users.friendsOf(adaLovelace)).toHaveText([friend]);
  });

  await test.step('removes Ada, and she leaves the roster', async () => {
    await users.chooses('Remove', adaLovelace);

    await expect(users.rowOf(adaLovelace)).toBeHidden();
    await expect(users.firstInTheRoster).toBeVisible();
  });
});
