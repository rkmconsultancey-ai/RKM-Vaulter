
/**
 * TabVault - Smart Tab Archive
 * Browser Tabs Service
 * Version 1.0.0
 */

const TabVaultTabs = (() => {

    /**
     * Capture all available browser tabs.
     */
    async function captureAll() {

        const tabs = await chrome.tabs.query({});

        return tabs

            .filter(tab =>
                tab.url &&
                !tab.url.startsWith("chrome-extension://")
            )

            .map((tab, index) => ({

                title: tab.title || tab.url,

                url: tab.url,

                favIconUrl: tab.favIconUrl || "",

                windowId: tab.windowId,

                index: tab.index ?? index,

                pinned: Boolean(tab.pinned)

            }));

    }


    /**
     * Capture tabs from a specific window.
     */
    async function captureWindow(windowId) {

        const tabs = await chrome.tabs.query({
            windowId: windowId
        });

        return tabs

            .filter(tab => tab.url)

            .map(tab => ({

                title: tab.title || tab.url,

                url: tab.url,

                favIconUrl: tab.favIconUrl || "",

                index: tab.index,

                pinned: Boolean(tab.pinned)

            }));

    }


    /**
     * Restore one saved tab.
     */
    async function restoreOne(tab) {

        if (!tab || !/^https?:\/\//i.test(tab.url || "")) {

            throw new Error(
                "Only HTTP and HTTPS pages can be restored."
            );

        }

        return chrome.tabs.create({

            url: tab.url,

            active: true,

            pinned: Boolean(tab.pinned)

        });

    }


    /**
     * Restore all tabs in a collection.
     */
    async function restoreAll(savedTabs) {

        if (!Array.isArray(savedTabs)) {

            throw new TypeError("Invalid saved tabs.");

        }

        const restored = [];

        for (const tab of savedTabs) {

            if (!/^https?:\/\//i.test(tab.url || "")) {

                continue;

            }

            const created = await chrome.tabs.create({

                url: tab.url,

                active: false,

                pinned: Boolean(tab.pinned)

            });

            restored.push(created);

        }

        return {

            total: savedTabs.length,

            restored: restored.length,

            skipped: savedTabs.length - restored.length

        };

    }


    /**
     * Find duplicate URLs within a collection.
     */
    function findDuplicates(savedTabs) {

        const seen = new Set();

        const duplicates = [];

        for (const tab of savedTabs || []) {

            if (!tab.url) continue;

            if (seen.has(tab.url)) {

                duplicates.push(tab);

            } else {

                seen.add(tab.url);

            }

        }

        return duplicates;

    }


    return {

        captureAll,
        captureWindow,
        restoreOne,
        restoreAll,
        findDuplicates

    };

})();
