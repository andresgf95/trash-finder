import { test, expect, type Page } from '@playwright/test'

const user = {
  id: 7,
  userName: 'halla_user',
  email: 'halla@example.com',
  karma: 12,
  createdAt: '2026-01-01T00:00:00.000Z',
}

const tokens = {
  accessToken: 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJleHAiOjQxMDEzMDAwMDB9.signature',
  refreshToken: 'refresh-token',
}

const object = {
  id: 42,
  type: 'giveaway',
  title: 'Mesa recuperada',
  description: 'Mesa de madera lista para una segunda vida.',
  createdAt: '2026-11-02T20:00:00.000Z',
  author: { id: 9, userName: 'lucia' },
  location: {
    id: 1,
    objectId: 42,
    description: 'Centro',
    latitude: 42.88,
    longitude: -8.54,
    createdAt: '2026-11-02T20:00:00.000Z',
    updatedAt: '2026-11-02T20:00:00.000Z',
  },
  files: [],
  isSaved: false,
}

async function seedAuthenticatedSession(page: Page) {
  await page.addInitScript(
    ({ storedUser, storedTokens }) => {
      localStorage.setItem('user', JSON.stringify(storedUser))
      localStorage.setItem('auth_tokens', JSON.stringify(storedTokens))
    },
    { storedUser: user, storedTokens: tokens },
  )
}

test.describe('circular flows', () => {
  test('renders a mocked feed publication', async ({ page }) => {
    await page.route('**/api/v1/objects*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { objects: [object], nextCursor: null, hasMore: false },
        }),
      })
    })

    await page.goto('/')

    await expect(page.getByRole('heading', { name: 'Mesa recuperada' })).toBeVisible()
    await expect(page.getByText('Centro')).toBeVisible()
    await expect(page.getByText('lucia')).toBeVisible()
  })

  test('requires authentication to access saved objects', async ({ page }) => {
    await page.goto('/saved')

    await expect(page).toHaveURL(/\/login$/)
  })

  test('publishes an object through the guided flow', async ({ page }) => {
    await seedAuthenticatedSession(page)
    await page.route('**/api/v1/auth/me', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: { user } }),
      })
    })
    await page.route('**/api/v1/objects', async route => {
      expect(route.request().method()).toBe('POST')
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: { object } }),
      })
    })

    await page.goto('/create')
    await expect(page.getByRole('heading', { name: /dale otra vida a algo/i })).toBeVisible()

    await page.getByRole('button', { name: /continuar/i }).click()
    await page.getByPlaceholder('Ej. Mesa de madera maciza').fill('Mesa recuperada')
    await page.getByPlaceholder('Estado, medidas, detalles...').fill('Mesa de madera lista para compartir.')
    await page.getByRole('button', { name: /añadir ubicación/i }).click()
    await page.getByPlaceholder(/centro de santiago/i).fill('Centro')
    await page.getByRole('button', { name: /publicar en halla/i }).click()

    await expect(page).toHaveURL(/\/$/)
  })
})
