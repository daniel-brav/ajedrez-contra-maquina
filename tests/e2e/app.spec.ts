// tests/e2e/app.spec.ts
import { expect, test } from '@playwright/test';

test('la aplicación Rey Azul carga correctamente sin errores críticos', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rey Azul');
  await expect(page.getByRole('heading', { name: /Partidas recientes/i })).toBeVisible();
});