import { expect, test } from '@playwright/test'

const fixture = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Inline form controls</title>
    <link rel="stylesheet" href="/dist/accessible-autocomplete.min.css">
    <script src="/dist/accessible-autocomplete.min.js"></script>
  </head>
  <body>
    <form>
      <label for="fruit">Fruit</label>
      <div id="autocomplete"></div>
      <button type="submit">Continue</button>
      <output id="submissions">0</output>
    </form>
    <script>
      let confirmed = ''
      let submissions = 0
      accessibleAutocomplete({
        element: document.getElementById('autocomplete'),
        id: 'fruit',
        source: ['Apple', 'Apricot', 'Banana'],
        autoselect: true,
        displayMenu: 'inline',
        onConfirm: value => { confirmed = value || '' }
      })
      document.querySelector('form').addEventListener('submit', event => {
        event.preventDefault()
        document.getElementById('submissions').textContent = ++submissions + ':' + confirmed
      })
    </script>
  </body>
</html>`

test.describe('clicking outside an inline autocomplete', () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(isMobile, 'These tests exercise desktop mouse input')
    await page.route('**/__inline-menu-test', route => route.fulfill({ contentType: 'text/html', body: fixture }))
    await page.goto('/__inline-menu-test')
  })

  for (const [query, expected, results] of [
    ['Ap', '1:Apple', 'Apricot'],
    ['zzz', '1:', 'No results found']
  ]) {
    test(`activates the button once when the list shows "${results}"`, async ({ page }) => {
      const input = page.getByRole('combobox')
      const menu = page.locator('#fruit__listbox')
      const submit = page.getByRole('button', { name: 'Continue' })

      await input.fill(query)
      await expect(menu).toBeVisible()
      await expect(menu).toContainText(results)
      const before = await submit.boundingBox()
      await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2)
      await page.mouse.down()

      await expect(menu).toBeHidden()
      expect((await submit.boundingBox()).y).toBe(before.y)
      await page.mouse.up()

      await expect(page.locator('#submissions')).toHaveText(expected)
      await expect.poll(async () => (await submit.boundingBox()).y).toBeLessThan(before.y)
    })
  }

  test('closes the menu on Tab without reserving its space', async ({ page }) => {
    const input = page.getByRole('combobox')
    const menu = page.locator('#fruit__listbox')
    const submit = page.getByRole('button', { name: 'Continue' })

    await input.fill('Ap')
    const before = await submit.boundingBox()
    await input.press('Tab')

    await expect(menu).toBeHidden()
    await expect(submit).toBeFocused()
    expect((await submit.boundingBox()).y).toBeLessThan(before.y)
  })

  test('does not activate the button when the pointer leaves before release', async ({ page }) => {
    const input = page.getByRole('combobox')
    const menu = page.locator('#fruit__listbox')
    const submit = page.getByRole('button', { name: 'Continue' })

    await input.fill('Ap')
    const before = await submit.boundingBox()
    await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2)
    await page.mouse.down()
    await expect(menu).toBeHidden()
    await page.mouse.move(before.x + before.width + 30, before.y + before.height + 40)
    await page.mouse.up()

    await expect.poll(async () => (await submit.boundingBox()).y).toBeLessThan(before.y)
    await expect(page.locator('#submissions')).toHaveText('0')
  })
})
