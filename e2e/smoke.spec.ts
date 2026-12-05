import { test, expect } from '@playwright/test';

// Tests de fumée exécutés en mode démo (aucune variable Supabase requise).

test('affiche le tableau de bord', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Tableau de Bord' })).toBeVisible();
});

test('navigue vers la gestion des produits', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('link', { name: 'Produits', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Produits', exact: true })).toBeVisible();
});

test('affiche la page de prévisions', async ({ page }) => {
  await page.goto('/predictions', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Prévisions', exact: true })).toBeVisible();
  await expect(page.getByText('Prévisions par produit')).toBeVisible();
});
