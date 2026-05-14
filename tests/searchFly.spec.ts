import { test, expect } from '@playwright/test';
import { BasePage } from '../pageObjects/basePage';
import { SelectionPage } from '../pageObjects/selectionPage';

test.describe('Search Fly', () => {
    test('Search for flight', async ({ page }) => {
        const basePage = new BasePage(page);
        const selectionPage = new SelectionPage(page);
        await basePage.visit();
        await selectionPage.selectFlight();
        await selectionPage.selectRandomPassengers();
        await selectionPage.clickSearchButton();
});
});
