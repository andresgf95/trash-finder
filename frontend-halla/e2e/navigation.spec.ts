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

  test('shows public impact without requesting private user metrics', async ({ page }) => {
    const userImpactRequests: string[] = []
    const leaderboardRequests: string[] = []
    await page.route('**/api/v1/impact/**', async route => {
      const path = new URL(route.request().url()).pathname
      if (path.endsWith('/user')) {
        userImpactRequests.push(path)
        await route.fulfill({ status: 401, body: '{}' })
        return
      }
      if (path.endsWith('/leaderboard')) leaderboardRequests.push(path)

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: path.endsWith('/global')
            ? { objectsCount: 2, completedSwapsCount: 1 }
            : [],
        }),
      })
    })

    await page.goto('/impact')

    await expect(page.getByRole('heading', { name: 'Impacto circular' })).toBeVisible()
    await expect(page.getByText('Inicia sesión para consultar tu contribución personal.')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Una publicación no equivale a un trueque completado' })).toBeVisible()
    await expect(page.getByText('Trueques completados en HALLA')).toBeVisible()
    await expect(page.getByText('Objetos transferidos en HALLA')).toBeVisible()
    await expect(
      page.locator('.card').filter({ hasText: 'Trueques completados en HALLA' }).getByText('1', { exact: true })
    ).toBeVisible()
    await expect(
      page.locator('.card').filter({ hasText: 'Objetos transferidos en HALLA' }).getByText('2', { exact: true })
    ).toBeVisible()
    await expect(page.getByText('Clasificación mensual')).toHaveCount(0)
    expect(userImpactRequests).toEqual([])
    expect(leaderboardRequests).toEqual([])
  })
})
