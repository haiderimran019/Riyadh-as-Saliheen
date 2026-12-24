import { expect, type Page } from '@playwright/test'

// Server HTML shows the picker before React is listening, so repeat until the page answers.
export async function readInUrdu(page: Page) {
  await expect(async () => {
    await page.getByRole('banner').locator('.language-select select').selectOption('ur')
    await expect(page.locator('html')).toHaveAttribute('lang', 'ur', { timeout: 1000 })
  }).toPass()
}
