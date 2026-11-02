import { test, expect } from '@playwright/test'

test.describe('public navigation', () => {
  test('renders the HALLA shell and navigates to search', async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveTitle('HALLA — Dale otra vida a lo que te rodea')
    await expect(page.getByRole('link', { name: 'HALLA, inicio' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Explorar' }).first()).toBeVisible()

    await page.getByRole('link', { name: 'Explorar' }).first().click()
    await expect(page).toHaveURL(/\/search$/)
  })

  test('redirects protected publishing route to login', async ({ page }) => {
    await page.goto('/create')

    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('heading', { name: /vuelve a encontrar lo que importa/i })).toBeVisible()
  })
})
