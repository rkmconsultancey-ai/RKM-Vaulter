
/**
 * TabVault - Smart Tab Archive
 * Storage Service
 * Version 1.0.0
 *
 * Database: chrome.storage.local
 */

const TabVaultStorage = (() => {

    const STORAGE_KEY = "collections";

    /**
     * Initialize local database.
     */
    async function initialize() {

        const result = await chrome.storage.local.get(
            STORAGE_KEY
        );

        if (!Array.isArray(result[STORAGE_KEY])) {

            await chrome.storage.local.set({
                [STORAGE_KEY]: []
            });

        }

        return true;
    }


    /**
     * Retrieve all collections.
     */
    async function getAll() {

        await initialize();

        const result = await chrome.storage.local.get(
            STORAGE_KEY
        );

        return result[STORAGE_KEY];
    }


    /**
     * Save complete collection database.
     */
    async function saveAll(collections) {

        if (!Array.isArray(collections)) {

            throw new TypeError(
                "Collections must be an array."
            );

        }

        await chrome.storage.local.set({
            [STORAGE_KEY]: collections
        });

        return true;
    }


    /**
     * Add a collection.
     */
    async function add(collection) {

        if (!collection || !Array.isArray(collection.tabs)) {

            throw new Error("Invalid collection.");

        }

        const collections = await getAll();

        collections.unshift(collection);

        await saveAll(collections);

        return collection;
    }


    /**
     * Find collection by ID.
     */
    async function findById(id) {

        const collections = await getAll();

        return collections.find(item =>
            item.id === id
        ) || null;
    }


    /**
     * Update collection title.
     */
    async function rename(id, newTitle) {

        const title = String(newTitle || "").trim();

        if (!title) {

            throw new Error("Collection title is required.");

        }

        const collections = await getAll();

        const collection = collections.find(item =>
            item.id === id
        );

        if (!collection) {

            throw new Error("Collection not found.");

        }

        collection.title = title;

        await saveAll(collections);

        return collection;
    }


    /**
     * Delete collection.
     */
    async function remove(id) {

        const collections = await getAll();

        const updated = collections.filter(item =>
            item.id !== id
        );

        await saveAll(updated);

        return updated.length !== collections.length;
    }


    /**
     * Archive statistics.
     */
    async function getStatistics() {

        const collections = await getAll();

        return {

            collections: collections.length,

            tabs: collections.reduce(
                (total, item) =>
                    total + (item.tabs?.length || 0),
                0
            )

        };

    }


    return {

        initialize,
        getAll,
        saveAll,
        add,
        findById,
        rename,
        remove,
        getStatistics

    };

})();
