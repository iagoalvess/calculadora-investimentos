import { test, expect } from '@playwright/test';

test.describe('Modo Objetivo', () => {
  test('preenche e calcula o aporte para R$ 50.000', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('tab', { name: /objetivo/i }).click();

    await page.getByLabel(/objetivo de valor liquido/i).fill('50000');
    await page.getByLabel(/montante inicial/i).fill('5000');
    await page.getByLabel(/^meses$/i).fill('36');
    await page.getByLabel(/taxa mensal/i).fill('1');

    await page.getByRole('button', { name: /calcular aporte/i }).click();

    await expect(page.getByTestId('aporteCalculado')).toBeVisible();
    await expect(page.getByTestId('aporteCalculado')).toContainText(/^R\$/);
    await expect(page.getByTestId('liquidoEstimado')).toBeVisible();
  });

  test('objetivo absurdamente alto exibe alerta de inalcancavel', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('tab', { name: /objetivo/i }).click();

    await page.getByLabel(/objetivo de valor liquido/i).fill('999999999999');
    await page.getByLabel(/montante inicial/i).fill('100');
    await page.getByLabel(/^meses$/i).fill('12');
    await page.getByLabel(/taxa mensal/i).fill('0.5');

    await page.getByRole('button', { name: /calcular aporte/i }).click();

    await expect(page.getByText(/inalcancavel/i)).toBeVisible();
    await expect(page.getByTestId('aporteCalculado')).toHaveCount(0);
  });

  test('LCI exige aporte <= CDB para mesmo objetivo', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('tab', { name: /objetivo/i }).click();

    await page.getByLabel(/objetivo de valor liquido/i).fill('15000');
    await page.getByLabel(/montante inicial/i).fill('5000');
    await page.getByLabel(/^meses$/i).fill('6');
    await page.getByLabel(/taxa mensal/i).fill('1');

    await page.getByRole('button', { name: /calcular aporte/i }).click();
    const cdbTexto =
      (await page.getByTestId('aporteCalculado').textContent()) ?? '';
    const cdb = Number(cdbTexto.replace(/[R$\s.]/g, '').replace(',', '.'));

    await page.getByLabel(/^produto$/i).selectOption('LCI');
    await page.getByRole('button', { name: /calcular aporte/i }).click();
    const lciTexto =
      (await page.getByTestId('aporteCalculado').textContent()) ?? '';
    const lci = Number(lciTexto.replace(/[R$\s.]/g, '').replace(',', '.'));

    expect(lci).toBeLessThanOrEqual(cdb);
  });
});
