import { test, expect } from '@playwright/test';

test.describe('Produtos no modo Simular', () => {
  test('trocar para LCI zera o IR; voltar para CDB recupera o IR', async ({
    page,
  }) => {
    await page.goto('/');

    await page.getByLabel(/montante inicial/i).fill('10000');
    await page.getByLabel(/meses de aplicacao/i).fill('12');
    await page.getByLabel(/taxa de juros mensal/i).fill('1');

    // CDB (default): IR > 0
    await page.getByRole('button', { name: /simular/i }).click();
    const irCdb = await page.getByTestId('impostoRenda').textContent();
    expect(irCdb).not.toMatch(/^R\$ 0,00$/);

    // LCI: IR = 0
    await page.getByLabel(/^produto$/i).selectOption('LCI');
    await page.getByRole('button', { name: /simular/i }).click();
    await expect(page.getByTestId('impostoRenda')).toContainText('0,00');

    // Volta CDB
    await page.getByLabel(/^produto$/i).selectOption('CDB');
    await page.getByRole('button', { name: /simular/i }).click();
    const irCdbVolta = await page.getByTestId('impostoRenda').textContent();
    expect(irCdbVolta).not.toMatch(/^R\$ 0,00$/);
  });

  test('selecionar Poupanca revela o campo Selic anual', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel(/^produto$/i).selectOption('POUPANCA');
    await expect(page.getByLabel(/selic anual/i)).toBeVisible();
    await expect(page.getByLabel(/taxa de juros mensal/i)).not.toBeVisible();
  });
});
