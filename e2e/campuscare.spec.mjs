import { expect, test } from '@playwright/test'
import { URL } from 'node:url'

async function capture(page, name) {
  if (process.env.CAMPUSCARE_CAPTURE_DEMO) {
    await page.screenshot({ path: `docs/demo-screenshots/${name}.png`, animations: 'disabled', fullPage: true })
  }
}

async function next(page) {
  await page.getByRole('button', { name: 'Next', exact: true }).click()
}

async function signIn(page) {
  await page.getByRole('button', { name: 'Use demo credentials' }).click()
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page).not.toHaveURL(/\/login/)
}

test('student submission, staff handoff and student activity update', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('You don’t have to figure it out alone.')
  await capture(page, '01-student-home')
  await page.getByRole('link', { name: 'Find the right support' }).click()
  await signIn(page)
  await next(page)
  await expect(page.getByRole('alert')).toContainText('Choose your main concern')
  await page.getByRole('radio', { name: /Emotional wellbeing/ }).check()
  await next(page)
  await page.getByRole('radio', { name: 'I would like support soon' }).check()
  await next(page)
  await page.getByLabel('Short note').fill('Fictional note for the demo.')
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(page.getByRole('radio', { name: 'I would like support soon' })).toBeChecked()
  await next(page)
  await expect(page.getByLabel('Short note')).toHaveValue('Fictional note for the demo.')
  await next(page)
  await expect(page.getByRole('heading', { name: 'Student Counselling' })).toBeVisible()
  await expect(page.getByText('Elevated', { exact: true })).toBeVisible()
  await capture(page, '02-recommendation')
  await next(page)
  await page.getByRole('button', { name: 'Send demo request' }).click()
  await expect(page.getByRole('alert')).toContainText('Confirm what will be shared')
  await page.getByRole('checkbox').check()
  await capture(page, '03-review-and-consent')
  await page.getByRole('button', { name: 'Send demo request' }).click()
  await expect(page.getByRole('heading', { name: 'Request sent in the demo' })).toBeVisible()
  const reference = await page.getByText(/^CC-\d{4}-\d{4,}$/).textContent()
  await capture(page, '04-confirmation')
  await page.getByRole('link', { name: 'Track request' }).click()
  const studentPath = new URL(page.url()).pathname
  await page.getByRole('link', { name: 'Staff demo' }).click()
  await signIn(page)
  await page.getByRole('searchbox', { name: 'Search cases' }).fill(reference)
  await expect(page.getByRole('row')).toHaveCount(2)
  await page.getByRole('link', { name: reference }).click()
  await page.getByRole('button', { name: 'Acknowledge request' }).click()
  await page.getByRole('button', { name: 'Add student update' }).click()
  await page.getByLabel('Message for the student').fill('We’ll review your preferred next steps.')
  await page.getByRole('button', { name: 'Post update' }).click()
  await expect(page.getByText('Staff update', { exact: true })).toBeVisible()
  await capture(page, '05-staff-acknowledgement')
  await page.getByRole('button', { name: 'Add internal note' }).click()
  await page.getByLabel('Staff note').fill('Fictional staff-only note.')
  await page.getByRole('button', { name: 'Save internal note' }).click()
  await expect(page.getByText('Fictional staff-only note.')).toBeVisible()
  await page.goto(studentPath)
  await signIn(page)
  await expect(page.getByText('Acknowledged', { exact: true })).toBeVisible()
  await expect(page.getByText('We’ll review your preferred next steps.')).toBeVisible()
  await expect(page.getByText('Fictional staff-only note.')).toHaveCount(0)
  await page.reload()
  await expect(page.getByText('We’ll review your preferred next steps.')).toBeVisible()
  await capture(page, '06-student-activity')
  expect(errors).toEqual([])
})

test('urgent danger exits the wizard without a ticket, and the concern survives returning', async ({ page }) => {
  await page.goto('/request/new?concern=academic')
  await signIn(page)
  await next(page)
  await page.getByRole('radio', { name: /immediate danger/ }).click()
  await expect(page.getByRole('heading', { name: 'Get immediate help' })).toBeFocused()
  await expect(page.getByRole('link', { name: 'Call 112 in India' })).toHaveAttribute('href', 'tel:112')
  await expect(page.getByText('No support request was created on this screen.', { exact: false })).toBeVisible()
  await capture(page, '07-immediate-help')
  await page.getByRole('button', { name: 'Back to urgency choices' }).click()
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(page.getByRole('radio', { name: /Academic difficulties/ })).toBeChecked()
  await page.getByRole('link', { name: 'My requests', exact: true }).click()
  await expect(page.locator('.request-list li')).toHaveCount(1)
})

test('staff can filter, reassign, resolve and reset the shared demo', async ({ page }) => {
  await page.goto('/staff')
  await signIn(page)
  await page.getByRole('combobox', { name: 'Department', exact: true }).selectOption('advising')
  await expect(page.getByRole('row')).toHaveCount(2)
  await page.getByRole('searchbox', { name: 'Search cases' }).fill('no such case')
  await expect(page.getByRole('heading', { name: 'No cases match your filters' })).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await page.getByRole('combobox', { name: 'Sort', exact: true }).selectOption('oldest')
  await page.getByRole('link', { name: 'CC-2026-0001' }).click()
  await page.getByRole('button', { name: 'Reassign department' }).click()
  await page.getByLabel('New support team').selectOption('coordination')
  await page.getByLabel('Reason for reassignment').fill('Coordinate a follow-up across support needs.')
  await page.getByRole('button', { name: 'Reassign case' }).click()
  await expect(page.getByText('Work started')).toBeVisible()
  await expect(page.getByText('Coordinate a follow-up across support needs.')).toBeVisible()
  await page.getByRole('button', { name: 'Resolve case' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Resolve case' }).click()
  await expect(page.getByRole('alert')).toContainText('Resolution summary is required')
  await page.getByLabel('Resolution summary').fill('We discussed the next steps.')
  await page.getByRole('dialog').getByRole('button', { name: 'Resolve case' }).click()
  await expect(page.getByText('Request resolved', { exact: true })).toBeVisible()
  await page.getByText('Demo utilities', { exact: true }).click()
  await page.getByRole('button', { name: 'Reset demo data' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Reset demo data' }).click()
  await expect(page.getByRole('heading', { name: 'Case queue' })).toBeVisible()
  await expect(page.getByRole('row')).toHaveCount(6)
  await page.getByRole('link', { name: 'CC-2026-0001' }).click()
  await expect(page.getByText('Academic Advising', { exact: true })).toBeVisible()
  await expect(page.getByText('Coordinate a follow-up across support needs.')).toHaveCount(0)
})

test('unavailable cases and corrupt browser storage recover cleanly', async ({ page }) => {
  await page.goto('/login')
  await signIn(page)
  await page.evaluate(() => localStorage.setItem('campuscare.demo', '{broken'))
  await page.goto('/requests/00000000-0000-4000-8000-000000000006')
  await expect(page.getByRole('heading', { name: 'Request unavailable' })).toBeVisible()
  await expect(page.getByText('The original demo cases were restored.', { exact: false })).toBeVisible()
  await page.getByRole('link', { name: 'View my requests' }).click()
  await expect(page.getByText('Academic difficulties')).toBeVisible()
})

test('keyboard entry and focus work in the guided flow', async ({ page }) => {
  await page.goto('/login')
  await signIn(page)
  await page.goto('/request/new')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await page.getByRole('radio', { name: /Emotional wellbeing/ }).focus()
  await expect(page.getByRole('radio', { name: /Emotional wellbeing/ })).toBeFocused()
  await page.keyboard.press('Space')
  await expect(page.getByRole('radio', { name: /Emotional wellbeing/ })).toBeChecked()
  await page.getByRole('button', { name: 'Next', exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
})

test('notifications and theme preferences persist locally', async ({ page }) => {
  await page.goto('/login')
  await signIn(page)
  await page.getByRole('button', { name: /Notifications.*unread/ }).click()
  await expect(page.getByRole('dialog').getByText('We can help you make a study plan', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Mark all as read' }).click()
  await page.getByRole('button', { name: 'Close dialog' }).click()
  await page.getByRole('button', { name: 'Dark theme' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.getByRole('button', { name: 'Notifications', exact: true })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('button', { name: 'Dark theme' })).toHaveAttribute('aria-pressed', 'true')
})

test('key text and status colours meet AA contrast in both themes', async ({ page }) => {
  await page.goto('/login')
  await signIn(page)
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.getByRole('button', { name: 'Dark theme' }).click()
    for (const selector of ['.student-nav > a.active', '.urgent-link', '.hero p', '.hero .button-light', '.category-copy span', '.status-in_progress']) {
      const contrast = await page.locator(selector).first().evaluate((element) => {
        const luminance = (color) => {
          const channels = color.match(/[\d.]+/g).slice(0, 3).map((part) => Number(part) / 255)
          const linear = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
          return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
        }
        let surface = element
        let background = document.defaultView.getComputedStyle(surface).backgroundColor
        while ((background === 'transparent' || background === 'rgba(0, 0, 0, 0)') && surface.parentElement) {
          surface = surface.parentElement
          background = document.defaultView.getComputedStyle(surface).backgroundColor
        }
        const foreground = document.defaultView.getComputedStyle(element).color
        const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a)
        return (values[0] + 0.05) / (values[1] + 0.05)
      })
      expect(contrast, `${theme}: ${selector}`).toBeGreaterThanOrEqual(4.5)
    }
  }
})

test('student and staff sign-in protect role routes and keep separate editable profiles', async ({ page }) => {
  await page.goto('/profile')
  await expect(page.getByRole('heading', { name: 'Student sign-in' })).toBeVisible()
  await page.getByRole('button', { name: 'Use demo credentials' }).click()
  await page.getByLabel('Password').fill('incorrect')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('Email or password')
  await signIn(page)
  await expect(page.getByRole('heading', { name: 'My profile' })).toBeVisible()
  await page.getByRole('button', { name: 'Edit profile' }).click()
  await page.getByLabel('Display name').fill('Ananya Demo')
  await page.getByLabel(/Programme/).fill('Information Technology')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('Profile updated.')).toBeVisible()
  await page.reload()
  await expect(page.locator('dd').getByText('Ananya Demo')).toBeVisible()
  await expect(page.getByText('Information Technology')).toBeVisible()

  await page.goto('/staff/profile')
  await expect(page.getByRole('heading', { name: 'Staff sign-in' })).toBeVisible()
  await expect(page.getByText('Information Technology')).toHaveCount(0)
  await signIn(page)
  await page.getByRole('button', { name: 'Edit profile' }).click()
  await page.getByLabel('Display name').fill('Meera Demo')
  await page.getByLabel(/Job title/).fill('Demo Adviser')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await page.reload()
  await expect(page.locator('dd').getByText('Meera Demo')).toBeVisible()
  await expect(page.getByText('Demo Adviser')).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await page.goto('/staff')
  await expect(page.getByRole('heading', { name: 'Staff sign-in' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Case queue' })).toHaveCount(0)
  await page.goto('/urgent-help')
  await expect(page.getByRole('heading', { name: 'Get immediate help' })).toBeVisible()
  await page.goto('/profile')
  await signIn(page)
  await expect(page.locator('dd').getByText('Ananya Demo')).toBeVisible()
  await expect(page.getByText('Demo Adviser')).toHaveCount(0)
})

for (const [width, height] of [[360, 800], [390, 844], [768, 1024], [1280, 720], [1440, 900]]) {
  test(`student and staff routes fit a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    const routes = ['/login', '/', '/request/new', '/requests', '/profile', '/support', '/urgent-help', '/login?role=staff', '/staff', '/staff/profile', '/staff/cases/00000000-0000-4000-8000-000000000001']
    for (const path of routes) {
      await page.goto(path)
      if (!path.startsWith('/login') && new URL(page.url()).pathname === '/login') await signIn(page)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const scrollWidth = await page.locator('html').evaluate((element) => element.scrollWidth)
      expect(scrollWidth, path).toBeLessThanOrEqual(width)
      if (width === 390 && (path === '/' || path === '/staff')) {
        await capture(page, path === '/' ? '08-mobile-home' : '09-mobile-staff')
      }
    }
  })
}
