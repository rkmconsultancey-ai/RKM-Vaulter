
/**
 * TabVault – Smart Tab Archive
 * Background Service Worker
 * Version: 1.0.0
 *
 * Responsibilities:
 * 1. Initialize local storage.
 * 2. Maintain the collections database.
 * 3. Handle extension installation and updates.
 */

const STORAGE_KEY = "collections";

/**
 * Initialize TabVault storage.
 */
async function initializeTabVault() {
    try {
        const result = await chrome.storage.local.get(STORAGE_KEY);

        if (!Array.isArray(result[STORAGE_KEY])) {
            await chrome.storage.local.set({
                [STORAGE_KEY]: []
            });
        }

        console.log("TabVault storage initialized successfully.");

    } catch (error) {
        console.error("TabVault initialization failed:", error);
    }
}

/**
 * Extension installation or update.
 */
chrome.runtime.onInstalled.addListener(async (details) => {

    console.log("TabVault installed:", details.reason);

    await initializeTabVault();

    if (details.reason === "install") {
        console.log("Welcome to TabVault!");
    }

    if (details.reason === "update") {
        console.log("TabVault updated successfully.");
    }

});

/**
 * Extension startup.
 */
chrome.runtime.onStartup.addListener(async () => {

    console.log("TabVault browser startup.");

    await initializeTabVault();

});
