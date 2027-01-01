import { test, expect } from '@playwright/test';

test.describe('Projects', () => {
  test.describe('Projects grid page', () => {
    test('projects-grid is visible', async ({ page }) => {
      await page.goto('/projects');
      await expect(page.locator('[data-testid="projects-grid"]')).toBeVisible();
    });

    test('shows 1 project card', async ({ page }) => {
      await page.goto('/projects');
      const cards = page.locator('[data-testid="project-card"]');
      await expect(cards).toHaveCount(1);
    });

    test('project cards are clickable links to detail pages', async ({ page }) => {
      await page.goto('/projects');
      const firstCard = page.locator('[data-testid="project-card"]').first();
      await firstCard.click();
      await expect(page).toHaveURL(/\/projects\//);
    });
  });

  test.describe('Project detail pages', () => {
    test('skyboard detail shows title', async ({ page }) => {
      await page.goto('/projects/skyboard');
      const title = page.locator('[data-testid="project-title"]');
      await expect(title).toBeVisible();
      await expect(title).toContainText('Skyboard');
    });

    test('skyboard detail shows description', async ({ page }) => {
      await page.goto('/projects/skyboard');
      const desc = page.locator('[data-testid="project-description"]');
      await expect(desc).toBeVisible();
      await expect(desc).toContainText('whiteboard for handwritten notes');
    });

    test('skyboard detail links to its GitHub repo', async ({ page }) => {
      await page.goto('/projects/skyboard');
      const repoLink = page.locator('[data-testid="repo-link"]');
      await expect(repoLink).toBeVisible();
      await expect(repoLink).toHaveAttribute(
        'href',
        'https://github.com/pav-anastasiadis/Skyboard'
      );
    });
  });
});
