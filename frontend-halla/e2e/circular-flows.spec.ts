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

  test('saves an object and removes it from the saved list', async ({ page }) => {
    await seedAuthenticatedSession(page)
    let isSaved = false
    await page.route('**/api/v1/auth/me', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: { user } }),
      })
    })
    await page.route('**/api/v1/objects**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { objects: [{ ...object, isSaved }], nextCursor: null, hasMore: false },
        }),
      })
    })
    await page.route('**/api/v1/savedList/check/*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: { isSaved: false } }),
      })
    })
    await page.route('**/api/v1/savedList/42', async route => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ success: true, data: { ...object, isSaved: true } }),
        })
        isSaved = true
        return
      }

      expect(route.request().method()).toBe('DELETE')
      await route.fulfill({ status: 204, body: '' })
    })

    await page.goto('/')
    await page.getByRole('button', { name: 'Guardar' }).click()
    await expect(page.getByRole('button', { name: 'Quitar de guardados' })).toBeVisible()

    await page.route('**/api/v1/savedList', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: { objects: [object] } }),
      })
    })
    await page.goto('/saved')
    await expect(page.getByText('Mesa recuperada')).toBeVisible()
    await page.getByRole('button', { name: 'Eliminar de guardados' }).click()
  })

  test('accepts a pending swap from the swaps dashboard', async ({ page }) => {
    await seedAuthenticatedSession(page)
    await page.route('**/api/v1/auth/me', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: { user } }),
      })
    })
    await page.route('**/api/v1/swaps/my*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            swaps: [{
              id: 8,
              offeredObjectId: 42,
              wantedObjectId: 43,
              wantedDescription: 'Algo similar para el estudio',
              wantedTags: ['madera'],
              status: 'pending',
              proposedAt: '2026-11-02T20:00:00.000Z',
            }],
            nextCursor: null,
            hasMore: false,
          },
        }),
      })
    })
    await page.route('**/api/v1/swaps/metrics', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { completed: 1, accepted: 2, completionRate: 0.5 },
        }),
      })
    })
    await page.route('**/api/v1/swaps/8/accept', async route => {
      expect(route.request().method()).toBe('POST')
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { swap: { id: 8, status: 'accepted' } },
        }),
      })
    })

    await page.goto('/swaps')
    await expect(page.getByText('Trueque #8')).toBeVisible()
    await page.getByRole('button', { name: 'Aceptar' }).click()
    await expect(page.getByText('Trueque aceptado')).toBeVisible()
  })

  test('rejects, cancels and confirms swap actions', async ({ page }) => {
    await seedAuthenticatedSession(page)
    const swaps = [
      {
        id: 11,
        offeredObjectId: 42,
        wantedObjectId: 43,
        wantedDescription: null,
        wantedTags: null,
        status: 'pending',
        proposedAt: '2026-11-02T20:00:00.000Z',
      },
      {
        id: 12,
        offeredObjectId: 44,
        wantedObjectId: 45,
        wantedDescription: null,
        wantedTags: null,
        status: 'pending',
        proposedAt: '2026-11-02T20:00:00.000Z',
      },
      {
        id: 13,
        offeredObjectId: 46,
        wantedObjectId: 47,
        wantedDescription: null,
        wantedTags: null,
        status: 'accepted',
        proposedAt: '2026-11-02T20:00:00.000Z',
      },
    ]

    await page.route('**/api/v1/auth/me', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: { user } }),
      })
    })
    await page.route('**/api/v1/swaps/my*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: { swaps, nextCursor: null, hasMore: false } }),
      })
    })
    await page.route('**/api/v1/swaps/metrics', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { completed: 1, accepted: 2, completionRate: 0.5 },
        }),
      })
    })
    await page.route(/\/api\/v1\/swaps\/\d+\/(reject|cancel|complete)$/, async route => {
      const match = route.request().url().match(/swaps\/(\d+)\/(reject|cancel|complete)$/)
      const [, id, action] = match ?? []
      const swap = swaps.find(item => item.id === Number(id))
      expect(swap).toBeDefined()
      swap!.status = action === 'reject' ? 'rejected' : action === 'cancel' ? 'cancelled' : 'completed'
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: { swap } }),
      })
    })

    await page.goto('/swaps')
    await expect(page.getByText('Trueque #11')).toBeVisible()
    await page.getByRole('button', { name: 'Rechazar' }).first().click()
    await expect(page.getByText('Trueque rechazado')).toBeVisible()

    await page.getByRole('button', { name: 'Cancelar' }).first().click()
    await expect(page.getByText('Trueque cancelado')).toBeVisible()

    await page.getByRole('button', { name: 'Marcar como completado' }).click()
    await expect(page.getByText('Trueque completado')).toBeVisible()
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
