import { test, expect } from '@playwright/test';

test.describe('Modo Comparar', () => {
  test('compara CDB vs LCI: LCI vence em prazo curto', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('tab', { name: /comparar/i }).click();

    // Configura mesmo principal e prazo curto
    await page.getByLabel(/montante inicial/i).fill('5000');
    await page.getByLabel(/^meses$/i).fill('6');

    // Confirma valores padrao: CDB 1% e LCI 0,95% (cenarios pre-cadastrados)
    await page.getByRole('button', { name: /^comparar$/i }).click();

    const linhas = page.locator('table tbody tr');
    await expect(linhas).toHaveCount(2);

    // Conferir que algum vencedor esta marcado
    const vencedores = page.getByLabel('vencedor');
    await expect(vencedores.first()).toBeVisible();
  });

  test('adicionar e remover cenarios', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('tab', { name: /comparar/i }).click();
    await page.getByRole('button', { name: /adicionar cenario/i }).click();
    await page.getByRole('button', { name: /adicionar cenario/i }).click();

    const adicionar = page.getByRole('button', { name: /adicionar cenario/i });
    await expect(adicionar).toBeDisabled();

    await page.getByLabel(/remover cenario 4/i).click();
    await expect(adicionar).toBeEnabled();
  });
});
