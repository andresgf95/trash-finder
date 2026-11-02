import { test, expect } from '@playwright/test'

test.describe('authentication entry points', () => {
  test('shows login form validation and registration link', async ({ page }) => {
    await page.goto('/login')

    await expect(page.getByRole('heading', { name: /vuelve a encontrar/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /entrar en halla/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /crea la tuya/i })).toBeVisible()

    await page.getByRole('button', { name: /entrar en halla/i }).click()
    await expect(page.getByText('El email es obligatorio')).toBeVisible()
    await expect(page.getByText('La contraseña es obligatoria')).toBeVisible()
  })
})
