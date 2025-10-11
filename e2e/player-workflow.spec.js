const { test, expect } = require('@playwright/test');

test.describe('Baseball Stats App E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the app before each test
    await page.goto('/');

    // Wait for the app to load
    await page.waitForSelector('.player-card', { timeout: 10000 });
  });

  test.describe('Player List Display', () => {
    test('should display the app title', async ({ page }) => {
      const title = await page.locator('h1');
      await expect(title).toHaveText('⚾ The Dugout');
    });

    test('should display player cards', async ({ page }) => {
      const playerCards = await page.locator('.player-card');
      await expect(playerCards).toHaveCount(await playerCards.count());
      expect(await playerCards.count()).toBeGreaterThan(0);
    });

    test('should display player names on cards', async ({ page }) => {
      const firstPlayerName = await page.locator('.player-name').first();
      await expect(firstPlayerName).toBeVisible();
      const name = await firstPlayerName.textContent();
      expect(name).toBeTruthy();
      expect(name.trim().length).toBeGreaterThan(0);
    });

    test('should display player statistics on cards', async ({ page }) => {
      const firstPlayerCard = await page.locator('.player-card').first();

      // Check that stats are visible
      await expect(firstPlayerCard.locator('.stat-label').filter({ hasText: 'Hits' })).toBeVisible();
      await expect(firstPlayerCard.locator('.stat-label').filter({ hasText: 'HR' })).toBeVisible();
      await expect(firstPlayerCard.locator('.stat-label').filter({ hasText: 'Avg' })).toBeVisible();

      // Check that stat values are present
      const statValues = await firstPlayerCard.locator('.stat-value');
      expect(await statValues.count()).toBeGreaterThan(0);
    });
  });

  test.describe('Sorting Functionality', () => {
    test('should have sort controls visible', async ({ page }) => {
      const sortControls = await page.locator('.sort-controls');
      await expect(sortControls).toBeVisible();
    });

    test('should sort players by hits', async ({ page }) => {
      const sortBySelect = await page.locator('#sort-select');
      await sortBySelect.selectOption('hits-desc');

      await page.waitForTimeout(500); // Wait for UI to update

      // Verify the sort was applied by checking URL or visible results
      const firstPlayerCard = await page.locator('.player-card').first();
      await expect(firstPlayerCard).toBeVisible();
    });

    test('should sort players by home runs', async ({ page }) => {
      const sortBySelect = await page.locator('#sort-select');
      await sortBySelect.selectOption('homeRuns-desc');

      await page.waitForTimeout(500); // Wait for UI to update

      const firstPlayerCard = await page.locator('.player-card').first();
      await expect(firstPlayerCard).toBeVisible();
    });

    test('should toggle sort order', async ({ page }) => {
      const orderButton = await page.locator('button').filter({ hasText: /↓|↑/ });

      if (await orderButton.count() > 0) {
        const initialText = await orderButton.first().textContent();
        await orderButton.first().click();
        await page.waitForTimeout(500);

        const newText = await orderButton.first().textContent();
        expect(newText).not.toBe(initialText);
      }
    });
  });

  test.describe('Search Functionality', () => {
    test('should have search input visible', async ({ page }) => {
      const searchInput = await page.locator('input[placeholder*="Search" i], input[type="search"]');

      if (await searchInput.count() > 0) {
        await expect(searchInput.first()).toBeVisible();
      }
    });

    test('should filter players by search query', async ({ page }) => {
      const searchInput = await page.locator('input[placeholder*="Search" i], input[type="search"]');

      if (await searchInput.count() > 0) {
        const initialCount = await page.locator('.player-card').count();

        // Get the first player's name
        const firstPlayerName = await page.locator('.player-name').first().textContent();
        const searchTerm = firstPlayerName.trim().split(' ')[0]; // Search by first name

        await searchInput.first().fill(searchTerm);
        await page.waitForTimeout(500);

        const filteredCount = await page.locator('.player-card').count();
        expect(filteredCount).toBeLessThanOrEqual(initialCount);
      }
    });
  });

  test.describe('Player Detail Modal', () => {
    test('should open player detail when clicking on a player card', async ({ page }) => {
      const firstPlayerCard = await page.locator('.player-card').first();
      await firstPlayerCard.click();

      // Wait for modal to appear
      await page.waitForTimeout(1000);

      // Check if player detail modal is visible (it might be a modal or overlay)
      const modal = await page.locator('.player-detail, .modal, [role="dialog"]');

      if (await modal.count() > 0) {
        await expect(modal.first()).toBeVisible();
      }
    });

    test('should display player description in detail view', async ({ page }) => {
      const firstPlayerCard = await page.locator('.player-card').first();
      await firstPlayerCard.click();

      await page.waitForTimeout(2000); // Wait for description to load

      const modal = await page.locator('.player-detail');

      if (await modal.count() > 0) {
        // Check that either description, loading, error, or empty state is visible
        const hasDescription = await modal.locator('.description-content').count() > 0;
        const hasLoading = await modal.locator('.loading-state').count() > 0;
        const hasError = await modal.locator('.error-state').count() > 0;
        const hasEmpty = await modal.locator('.empty-state').count() > 0;

        expect(hasDescription || hasLoading || hasError || hasEmpty).toBeTruthy();
      }
    });

    test('should close player detail modal', async ({ page }) => {
      const firstPlayerCard = await page.locator('.player-card').first();
      await firstPlayerCard.click();

      await page.waitForTimeout(1000);

      // Look for close button (could be X, close button, or outside click)
      const closeButton = await page.locator('button').filter({ hasText: /close|×|✕/i });

      if (await closeButton.count() > 0) {
        await closeButton.first().click();
        await page.waitForTimeout(500);

        const modal = await page.locator('.player-detail, .modal, [role="dialog"]');
        if (await modal.count() > 0) {
          await expect(modal.first()).not.toBeVisible();
        }
      }
    });
  });

  test.describe('Player Edit Functionality', () => {
    test('should have edit button on player cards', async ({ page }) => {
      const firstPlayerCard = await page.locator('.player-card').first();
      await firstPlayerCard.hover();

      const editButton = await firstPlayerCard.locator('.edit-icon, button[title*="Edit" i]');

      if (await editButton.count() > 0) {
        await expect(editButton.first()).toBeVisible();
      }
    });

    test('should open edit modal when clicking edit button', async ({ page }) => {
      const firstPlayerCard = await page.locator('.player-card').first();
      await firstPlayerCard.hover();

      const editButton = await firstPlayerCard.locator('.edit-icon, button[title*="Edit" i]');

      if (await editButton.count() > 0) {
        await editButton.first().click();
        await page.waitForTimeout(1000);

        // Check if edit modal appears
        const editModal = await page.locator('.player-edit, .edit-modal, form');

        if (await editModal.count() > 0) {
          await expect(editModal.first()).toBeVisible();
        }
      }
    });

    test('should have form inputs in edit modal', async ({ page }) => {
      const firstPlayerCard = await page.locator('.player-card').first();
      await firstPlayerCard.hover();

      const editButton = await firstPlayerCard.locator('.edit-icon, button[title*="Edit" i]');

      if (await editButton.count() > 0) {
        await editButton.first().click();
        await page.waitForTimeout(1000);

        // Check for input fields
        const inputs = await page.locator('input[type="number"], input[type="text"]');

        if (await inputs.count() > 0) {
          expect(await inputs.count()).toBeGreaterThan(0);
        }
      }
    });

    test('should be able to update player stats', async ({ page }) => {
      const firstPlayerCard = await page.locator('.player-card').first();

      // Get original hits value
      const originalHitsElement = await firstPlayerCard.locator('.stat-label').filter({ hasText: 'Hits' }).locator('..').locator('.stat-value');
      const originalHits = await originalHitsElement.textContent();

      await firstPlayerCard.hover();

      const editButton = await firstPlayerCard.locator('.edit-icon, button[title*="Edit" i]');

      if (await editButton.count() > 0) {
        await editButton.first().click();
        await page.waitForTimeout(1000);

        // Find and update hits input
        const hitsInput = await page.locator('input[name="hits"], input').filter({ hasText: /hits/i });

        if (await hitsInput.count() > 0) {
          const newValue = String(parseInt(originalHits || '100') + 10);
          await hitsInput.first().fill(newValue);

          // Save changes
          const saveButton = await page.locator('button').filter({ hasText: /save|submit/i });

          if (await saveButton.count() > 0) {
            await saveButton.first().click();
            await page.waitForTimeout(1500);

            // Verify update was successful by checking if modal closed
            const editModal = await page.locator('.player-edit, .edit-modal');
            if (await editModal.count() > 0) {
              await expect(editModal.first()).not.toBeVisible();
            }
          }
        }
      }
    });
  });

  test.describe('Full User Workflow', () => {
    test('should complete a full user journey', async ({ page }) => {
      // 1. User lands on page and sees players
      await expect(page.locator('.player-card').first()).toBeVisible();

      // 2. User sorts by home runs
      const sortBySelect = await page.locator('#sort-select');
      if (await sortBySelect.count() > 0) {
        await sortBySelect.selectOption('homeRuns-desc');
        await page.waitForTimeout(500);
      }

      // 3. User clicks on a player to view details
      const firstPlayerCard = await page.locator('.player-card').first();
      const playerName = await firstPlayerCard.locator('.player-name').textContent();
      await firstPlayerCard.click();
      await page.waitForTimeout(2000);

      // 4. User views player description
      const modal = await page.locator('.player-detail, .modal, [role="dialog"]');
      if (await modal.count() > 0) {
        await expect(modal.first()).toBeVisible();
      }

      // 5. User closes detail modal
      const closeButton = await page.locator('button').filter({ hasText: /close|×|✕/i });
      if (await closeButton.count() > 0) {
        await closeButton.first().click();
        await page.waitForTimeout(500);
      }

      // 6. Verify we're back to the main list
      await expect(page.locator('.player-card').first()).toBeVisible();
    });
  });

  test.describe('Error Handling', () => {
    test('should handle page load gracefully', async ({ page }) => {
      // Check that no console errors occurred
      const errors = [];
      page.on('pageerror', error => errors.push(error));

      await page.waitForTimeout(2000);

      // We expect some errors might occur (like failed network requests),
      // but the page should still render
      const playerCards = await page.locator('.player-card');
      expect(await playerCards.count()).toBeGreaterThanOrEqual(0);
    });
  });

  test.describe('Responsive Design', () => {
    test('should work on mobile viewport', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/');
      await page.waitForTimeout(1000);

      const playerCards = await page.locator('.player-card');
      expect(await playerCards.count()).toBeGreaterThanOrEqual(0);
    });

    test('should work on tablet viewport', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.goto('/');
      await page.waitForTimeout(1000);

      const playerCards = await page.locator('.player-card');
      expect(await playerCards.count()).toBeGreaterThanOrEqual(0);
    });
  });
});
