
/**
 * TabVault - Smart Tab Archive
 * Dashboard Controller
 * Version 1.0.0
 */

const STORAGE_KEY = "collections";

const list = document.getElementById("collections");

const search = document.getElementById("search");

const sort = document.getElementById("sort");

const dialog = document.getElementById("renameDialog");

const renameInput = document.getElementById("renameInput");

let renamingId = null;


/* STORAGE */

async function getCollections() {

    const result = await chrome.storage.local.get({
        [STORAGE_KEY]: []
    });

    return Array.isArray(result[STORAGE_KEY])
        ? result[STORAGE_KEY]
        : [];

}


async function saveCollections(items) {

    await chrome.storage.local.set({
        [STORAGE_KEY]: items
    });

}


/* SECURITY */

function escapeHTML(value) {

    return String(value ?? "").replace(
        /[&<>"']/g,
        char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char])
    );

}


/* DATE */

function formatDate(value) {

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unknown date";
    }

    return date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short"
    });

}


/* RENDER DASHBOARD */

async function render() {

    let items = await getCollections();

    // Statistics

    document.getElementById("collectionCount")
        .textContent = items.length;

    document.getElementById("tabCount")
        .textContent = items.reduce(
            (total, item) =>
                total + (item.tabs?.length || 0),
            0
        );


    // Search

    const term = search.value.trim().toLowerCase();

    items = items.filter(collection => {

        const searchable = [

            collection.title,

            ...(collection.tabs || []).flatMap(tab => [
                tab.title,
                tab.url
            ])

        ];

        return !term || searchable.some(value =>
            String(value || "")
                .toLowerCase()
                .includes(term)
        );

    });


    // Sorting

    items.sort((a, b) => {

        if (sort.value === "oldest") {
            return new Date(a.createdAt) -
                   new Date(b.createdAt);
        }

        if (sort.value === "az") {
            return a.title.localeCompare(b.title);
        }

        if (sort.value === "za") {
            return b.title.localeCompare(a.title);
        }

        return new Date(b.createdAt) -
               new Date(a.createdAt);

    });


    // Empty state

    if (items.length === 0) {

        list.innerHTML = `
            <div class="empty">
                ${
                    term
                    ? "No matching collections or tabs."
                    : "Your archive is empty. Save your first collection."
                }
            </div>
        `;

        return;

    }


    // Display collections

    list.innerHTML = items.map(collection => `

        <article class="collection">

            <div class="collection-head">

                <div>

                    <h2>
                        ${escapeHTML(collection.title)}
                    </h2>

                    <div class="meta">

                        ${formatDate(collection.createdAt)}

                        ·

                        ${collection.tabs.length} tabs

                    </div>

                </div>


                <div class="actions">

                    <button
                        data-action="restore"
                        data-id="${escapeHTML(collection.id)}">

                        Restore All

                    </button>


                    <button
                        data-action="rename"
                        data-id="${escapeHTML(collection.id)}">

                        Rename

                    </button>


                    <button
                        data-action="export"
                        data-id="${escapeHTML(collection.id)}">

                        Export

                    </button>


                    <button
                        data-action="delete"
                        data-id="${escapeHTML(collection.id)}">

                        Delete

                    </button>

                </div>

            </div>


            <div class="tabs">

                ${(collection.tabs || []).map((tab, index) => `

                    <div class="tabrow">

                        <a
                            href="${escapeHTML(tab.url)}"
                            target="_blank"
                            rel="noopener">

                            ${escapeHTML(tab.title || tab.url)}

                        </a>

                        <small>
                            ${escapeHTML(tab.url)}
                        </small>

                        <button
                            data-action="restore-one"
                            data-id="${escapeHTML(collection.id)}"
                            data-index="${index}">

                            Open

                        </button>

                    </div>

                `).join("")}

            </div>

        </article>

    `).join("");

}


/* CAPTURE CURRENT TABS */

async function captureTabs(title) {

    const tabs = await chrome.tabs.query({});

    const usableTabs = tabs.filter(tab =>
        tab.url &&
        !tab.url.startsWith("chrome-extension://")
    );

    if (!usableTabs.length) {

        alert("No tabs available to save.");

        return;

    }

    const now = new Date();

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

    const collections = await getCollections();

    collections.unshift(collection);

    await saveCollections(collections);

    await render();

}


/* SAVE CURRENT BUTTON */

document.getElementById("saveCurrent")
    .addEventListener("click", async () => {

        const defaultTitle =
            `Tab Archive – ${new Date().toLocaleDateString()}`;

        const title = prompt(
            "Name this collection:",
            defaultTitle
        );

        if (title === null) return;

        await captureTabs(
            title.trim() || defaultTitle
        );

    });


/* COLLECTION ACTIONS */

list.addEventListener("click", async event => {

    const button = event.target.closest(
        "button[data-action]"
    );

    if (!button) return;

    const collections = await getCollections();

    const collection = collections.find(item =>
        item.id === button.dataset.id
    );

    if (!collection) return;


    switch (button.dataset.action) {


        // RESTORE ALL

        case "restore":

            for (const tab of collection.tabs) {

                if (/^https?:\/\//i.test(tab.url || "")) {

                    await chrome.tabs.create({
                        url: tab.url,
                        active: false
                    });

                }

            }

            break;


        // RESTORE ONE

        case "restore-one": {

            const tab = collection.tabs[
                Number(button.dataset.index)
            ];

            if (/^https?:\/\//i.test(tab.url || "")) {

                await chrome.tabs.create({
                    url: tab.url
                });

            } else {

                alert(
                    "Chrome cannot reopen this restricted URL."
                );

            }

            break;

        }


        // RENAME

        case "rename":

            renamingId = collection.id;

            renameInput.value = collection.title;

            dialog.showModal();

            break;


        // DELETE

        case "delete":

            if (confirm(
                `Delete "${collection.title}" and its saved tabs?`
            )) {

                await saveCollections(
                    collections.filter(item =>
                        item.id !== collection.id
                    )
                );

                await render();

            }

            break;


        // EXPORT ONE COLLECTION

        case "export":

            downloadJSON(
                collection,
                safeFilename(collection.title) + ".json"
            );

            break;

    }

});


/* RENAME SAVE */

document.getElementById("renameSave")
    .addEventListener("click", async event => {

        event.preventDefault();

        const title = renameInput.value.trim();

        if (!title) return;

        const collections = await getCollections();

        const collection = collections.find(item =>
            item.id === renamingId
        );

        if (collection) {

            collection.title = title;

        }

        await saveCollections(collections);

        dialog.close();

        await render();

    });


/* EXPORT ALL */

document.getElementById("exportAll")
    .addEventListener("click", async () => {

        const collections = await getCollections();

        downloadJSON({

            format: "TabVault backup",

            version: 1,

            exportedAt: new Date().toISOString(),

            collections: collections

        }, "tabvault-backup.json");

    });


/* IMPORT BACKUP */

document.getElementById("importFile")
    .addEventListener("change", async event => {

        const file = event.target.files[0];

        if (!file) return;

        try {

            const parsed = JSON.parse(
                await file.text()
            );

            const incoming = Array.isArray(parsed)
                ? parsed
                : parsed.collections;

            if (
                !Array.isArray(incoming) ||
                !incoming.every(collection =>
                    collection &&
                    typeof collection.title === "string" &&
                    Array.isArray(collection.tabs) &&
                    collection.tabs.every(tab =>
                        tab &&
                        typeof tab.url === "string" &&
                        typeof tab.title === "string"
                    )
                )
            ) {

                throw new Error(
                    "Invalid TabVault backup format."
                );

            }

            const current = await getCollections();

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

            await saveCollections([
                ...imported,
                ...current
            ]);

            await render();

            alert(
                `Successfully imported ${imported.length} collections.`
            );

        } catch (error) {

            alert(
                "Import failed: " + error.message
            );

        }

        event.target.value = "";

    });


/* DOWNLOAD JSON */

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

    link.click();

    URL.revokeObjectURL(url);

}


/* SAFE FILENAME */

function safeFilename(value) {

    return String(value)
        .replace(/[^a-z0-9-_]+/gi, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60) || "tabvault-export";

}


/* SEARCH AND SORT */

search.addEventListener("input", render);

sort.addEventListener("change", render);


/* INITIALIZE DASHBOARD */

render();
