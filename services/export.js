
/**
 * TabVault - Smart Tab Archive
 * Backup and Export Service
 * Version 1.0.0
 */

const TabVaultExport = (() => {

    /**
     * Generate safe filename.
     */
    function safeFilename(value) {

        return String(value || "tabvault-backup")

            .replace(/[^a-z0-9-_]+/gi, "-")

            .replace(/^-|-$/g, "")

            .slice(0, 60) || "tabvault-backup";

    }


    /**
     * Download JSON file.
     */
    function downloadJSON(data, filename) {

        const blob = new Blob(

            [JSON.stringify(data, null, 2)],

            {
                type: "application/json"
            }

        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download = filename;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

    }


    /**
     * Export complete archive.
     */
    async function exportAll() {

        const collections =
            await TabVaultStorage.getAll();

        const backup = {

            format: "TabVault Backup",

            version: 1,

            exportedAt: new Date().toISOString(),

            collections: collections

        };

        downloadJSON(
            backup,
            "tabvault-backup.json"
        );

        return backup;

    }


    /**
     * Export one collection.
     */
    async function exportCollection(id) {

        const collection =
            await TabVaultStorage.findById(id);

        if (!collection) {

            throw new Error("Collection not found.");

        }

        downloadJSON(

            collection,

            safeFilename(collection.title) + ".json"

        );

        return collection;

    }


    /**
     * Validate imported backup.
     */
    function validateBackup(parsed) {

        const collections = Array.isArray(parsed)
            ? parsed
            : parsed?.collections;

        if (!Array.isArray(collections)) {

            throw new Error(
                "Invalid TabVault backup structure."
            );

        }

        for (const collection of collections) {

            if (
                !collection ||
                typeof collection.title !== "string" ||
                !Array.isArray(collection.tabs)
            ) {

                throw new Error(
                    "Invalid collection structure."
                );

            }

            for (const tab of collection.tabs) {

                if (
                    !tab ||
                    typeof tab.url !== "string" ||
                    typeof tab.title !== "string"
                ) {

                    throw new Error(
                        "Invalid tab information."
                    );

                }

            }

        }

        return collections;

    }


    /**
     * Import JSON backup.
     */
    async function importBackup(file) {

        const text = await file.text();

        const parsed = JSON.parse(text);

        const incoming = validateBackup(parsed);

        const current =
            await TabVaultStorage.getAll();

        const existingIds = new Set(
            current.map(item => item.id)
        );

        const imported = incoming.map(collection => ({

            ...collection,

            id: (
                !collection.id ||
                existingIds.has(collection.id)
            )
                ? crypto.randomUUID()
                : collection.id

        }));

        await TabVaultStorage.saveAll([

            ...imported,

            ...current

        ]);

        return {

            imported: imported.length,

            total: current.length + imported.length

        };

    }


    return {

        safeFilename,
        downloadJSON,
        exportAll,
        exportCollection,
        validateBackup,
        importBackup

    };

})();
