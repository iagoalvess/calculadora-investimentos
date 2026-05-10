import { test, expect } from '@playwright/test';

test.describe('Validacoes e edge cases', () => {
  test('submit vazio mostra erros e nao exibe resultado', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /simular/i }).click();

    const alertas = page.getByRole('alert');
    await expect(alertas.first()).toBeVisible();
    await expect(page.getByText(/preencha os campos/i)).toBeVisible();
    await expect(page.getByTestId('valorFinalBruto')).toHaveCount(0);
  });

  test('valor negativo bloqueia submit', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel(/montante inicial/i).fill('-100');
    await page.getByLabel(/meses de aplicacao/i).fill('12');
    await page.getByLabel(/taxa de juros mensal/i).fill('1');
    await page.getByRole('button', { name: /simular/i }).click();

    await expect(page.getByLabel(/montante inicial/i)).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    await expect(page.getByTestId('valorFinalBruto')).toHaveCount(0);
  });

  test('aporte vazio funciona como 0', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel(/montante inicial/i).fill('1000');
    await page.getByLabel(/meses de aplicacao/i).fill('12');
    await page.getByLabel(/taxa de juros mensal/i).fill('1');
    await page.getByRole('button', { name: /simular/i }).click();

    await expect(page.getByTestId('valorFinalBruto')).toContainText(/1\.126,83/);
    await expect(page.getByTestId('totalInvestido')).toContainText(/1\.000,00/);
  });

  test('prazo curto vs longo: aliquota de IR muda visivelmente', async ({
    page,
  }) => {
    await page.goto('/');

    // Curto: 6 meses (~180 dias = 22,5%)
    await page.getByLabel(/montante inicial/i).fill('100000');
    await page.getByLabel(/meses de aplicacao/i).fill('6');
    await page.getByLabel(/taxa de juros mensal/i).fill('1');
    await page.getByRole('button', { name: /simular/i }).click();
    const irCurto = await page.getByTestId('impostoRenda').textContent();

    // Longo: 36 meses (>720 dias = 15%)
    await page.getByLabel(/meses de aplicacao/i).fill('');
    await page.getByLabel(/meses de aplicacao/i).fill('36');
    await page.getByRole('button', { name: /simular/i }).click();
    const irLongo = await page.getByTestId('impostoRenda').textContent();

    expect(irCurto).not.toBe(irLongo);
  });
});
