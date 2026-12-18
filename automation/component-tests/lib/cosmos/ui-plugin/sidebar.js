// Cosmos has no setting for the sidebar title, so this renames it in the DOM.
function rename(node) {
    if (node.nodeType === Node.TEXT_NODE) {
        if (node.nodeValue === "Fixtures") {
            node.nodeValue = "Widgets";
        }
        return;
    }
    const texts = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    for (let text = texts.nextNode(); text; text = texts.nextNode()) {
        rename(text);
    }
}

const fixtureLinks = "a[href^='?fixture=']";

const fixtureOf = link => JSON.parse(new URLSearchParams(link.getAttribute("href")).get("fixture"));

function overviewFolder(link) {
    const { path } = fixtureOf(link);
    const [folder, file] = path.split("/").slice(-2);
    return file?.startsWith("Overview.fixture.") ? folder : undefined;
}

// Cosmos lists folders before fixtures. The tree is a flat list of rows, so this moves each Overview row to
// just below its folder's row with CSS `order`, leaving the DOM to React.
function overviewFirst() {
    const tree = document.querySelector(fixtureLinks)?.parentElement;
    if (!tree) {
        return;
    }
    tree.style.display = "flex";
    tree.style.flexDirection = "column";
    const rows = [...tree.children];
    rows.forEach((row, index) => {
        row.style.order = index * 2;
    });
    rows.forEach((row, index) => {
        const folder = row.matches(fixtureLinks) && overviewFolder(row);
        const folderRow = folder && rows.slice(0, index).findLast(r => r.matches("button") && r.textContent === folder);
        if (folderRow) {
            row.style.order = Number(folderRow.style.order) + 1;
        }
    });
    const about = rows.find(
        row => row.matches(fixtureLinks) && fixtureOf(row).path.split("/").pop().startsWith("About.fixture.")
    );
    if (about) {
        about.style.order = -1;
    }
}

// Cosmos keeps the variants of the selected fixture open: its row turns into a plain <span>, followed by one link
// per variant. A click on that row hides or shows them.
const closedVariants = new Set();

function variantLinks(openRow) {
    const links = [];
    for (let row = openRow.nextElementSibling; row?.matches(fixtureLinks) && fixtureOf(row).name;) {
        links.push(row);
        row = row.nextElementSibling;
    }
    return links;
}

function closeVariants() {
    const tree = document.querySelector(fixtureLinks)?.parentElement;
    for (const row of tree?.querySelectorAll(":scope > span") ?? []) {
        const links = variantLinks(row);
        const closed = links.length > 0 && closedVariants.has(fixtureOf(links[0]).path);
        row.style.cursor = "pointer";
        links.forEach(link => {
            link.style.display = closed ? "none" : "";
        });
    }
}

document.addEventListener("click", event => {
    const link = event.target.closest?.(fixtureLinks);
    if (link) {
        closedVariants.delete(fixtureOf(link).path);
        return;
    }
    const tree = document.querySelector(fixtureLinks)?.parentElement;
    const openRow = [...(tree?.children ?? [])].find(child => child.matches("span") && child.contains(event.target));
    const path = openRow && variantLinks(openRow)[0] && fixtureOf(variantLinks(openRow)[0]).path;
    if (path) {
        if (!closedVariants.delete(path)) {
            closedVariants.add(path);
        }
        closeVariants();
    }
});

new MutationObserver(records => {
    for (const record of records) {
        record.addedNodes.forEach(rename);
    }
    overviewFirst();
    closeVariants();
}).observe(document.documentElement, { childList: true, subtree: true });

function overviewLink(folderName) {
    return [...document.querySelectorAll(fixtureLinks)].find(link => overviewFolder(link) === folderName);
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const folderButton = name => [...document.querySelectorAll("button")].find(button => button.textContent === name);

// A fixture runs in a cross-origin iframe, so it asks for navigation by message. A link exists in the tree only while
// its folders are expanded, so the folders on the way are opened first.
async function openFixture(path) {
    const folders = path.split("/").slice(0, -1);
    const find = () =>
        [...document.querySelectorAll(fixtureLinks)].find(link =>
            `/${fixtureOf(link).path}`.includes(`/${path}.fixture.`)
        );
    for (let depth = 0; depth < folders.length && !find(); depth++) {
        if (!folders[depth + 1] || !folderButton(folders[depth + 1])) {
            folderButton(folders[depth])?.click();
        }
        await sleep(100);
    }
    for (let wait = 0; wait < 20 && !find(); wait++) {
        await sleep(50);
    }
    find()?.click();
}

window.addEventListener("message", event => {
    const iframe = document.querySelector("iframe");
    if (event.source === iframe?.contentWindow && event.data?.type === "open-fixture") {
        openFixture(String(event.data.path));
    }
});

// Clicking a folder also opens its Overview page. The link only exists while the folder is expanded: before the
// click when the click collapses it, after the click when the click expands it.
document.addEventListener(
    "click",
    event => {
        const folder = event.target.closest?.("button");
        if (!folder) {
            return;
        }
        const name = folder.textContent;
        const link = overviewLink(name);
        if (link) {
            link.click();
        } else {
            setTimeout(() => overviewLink(name)?.click());
        }
    },
    true
);
