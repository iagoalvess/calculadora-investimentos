import { test, expect } from '@playwright/test';

test.describe('Fluxo feliz da calculadora', () => {
  test('cenario canonico: 5000 + 500/mes a 1% por 24 meses', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      /Quanto vale/,
    );

    await page.getByLabel(/montante inicial/i).fill('5000');
    await page.getByLabel(/meses de aplicacao/i).fill('24');
    await page.getByLabel(/taxa de juros mensal/i).fill('1');
    await page.getByLabel(/aporte mensal/i).fill('500');

    await page.getByRole('button', { name: /simular/i }).click();

    const bruto = page.getByTestId('valorFinalBruto');
    await expect(bruto).toBeVisible();
    await expect(bruto).toContainText(/19\.835/);

    await expect(page.getByTestId('totalInvestido')).toContainText(/17\.000/);

    const linhas = page.locator('[data-testid^="linha-mes-"]');
    await expect(linhas).toHaveCount(24);

    await expect(page.getByTestId('linha-mes-24')).toContainText(/19\.835/);
  });
});
