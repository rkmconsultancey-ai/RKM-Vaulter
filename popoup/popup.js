
/**
 * TabVault – Smart Tab Archive
 * Popup Controller
 * Version 1.0.0
 */

const titleInput = document.getElementById("collectionName");
const status = document.getElementById("status");

const STORAGE_KEY = "collections";

/**
 * Save all open Chrome tabs.
 */
async function saveAllTabs() {

    try {

        status.textContent = "Saving tabs...";

        // Get all browser tabs
        const tabs = await chrome.tabs.query({});

        // Exclude extension pages
        const usableTabs = tabs.filter(tab =>
            tab.url &&
            !tab.url.startsWith("chrome-extension://")
        );

        if (usableTabs.length === 0) {

            status.textContent = "No tabs available to save.";
            return;

        }

        // Generate collection date
        const now = new Date();

        // Generate collection title
        const title =
            titleInput.value.trim() ||
            `Tab Archive – ${now.toLocaleDateString()}`;

        // Build collection
        const collection = {

            id: crypto.randomUUID(),

            title: title,

            createdAt: now.toISOString(),

            tabs: usableTabs.map((tab, index) => ({

                title: tab.title || tab.url,

                url: tab.url,

                favIconUrl: tab.favIconUrl || "",

                windowId: tab.windowId,

                index: index,

                pinned: Boolean(tab.pinned)

            }))

        };

        // Read existing collections
        const result = await chrome.storage.local.get({
            [STORAGE_KEY]: []
        });

        const collections = result[STORAGE_KEY];

        // Add newest collection first
        collections.unshift(collection);

        // Save locally
        await chrome.storage.local.set({
            [STORAGE_KEY]: collections
        });

        status.textContent =
            `Successfully saved ${usableTabs.length} tabs!`;

        // Clear input
        titleInput.value = "";

    } catch (error) {

        console.error("TabVault save error:", error);

        status.textContent = "Error saving tabs. Check console.";

    }

}

/**
 * Open dashboard.
 */
function openDashboard() {

    chrome.tabs.create({

        url: chrome.runtime.getURL(
            "dashboard/dashboard.html"
        )

    });

}

/**
 * Register button events.
 */
document.getElementById("saveAll")
    .addEventListener("click", saveAllTabs);

document.getElementById("openDashboard")
    .addEventListener("click", openDashboard);
