"use strict";

const tiers = ["Very Easy", "Easy", "Medium", "Hard", "Very Hard"];
const labels = { pending: "Unreviewed", keep: "Keep", revise: "Needs changes", remove: "Propose removal" };
const storageKey = "minecraft-bingo-goal-audit-v1";
const renamedGoals = new Map([
    ["Add a Marker to a Map", "Add a named Banner marker to a Map"],
    ["(5-15) Oak Logs", "(5-32) Oak Logs"],
    ["(5-15) Birch Logs", "(5-32) Birch Logs"],
    ["(5-10) Oak Wood", "(5-20) Oak Wood"],
    ["(5-10) Birch Wood", "(5-20) Birch Wood"],
    ["(5-10) Stripped Oak Wood", "(5-20) Stripped Oak Wood"],
    ["(5-10) Stripped Birch Wood", "(5-20) Stripped Birch Wood"],
    ["(5-15) Stripped Oak Logs", "(5-32) Stripped Oak Logs"],
    ["(5-15) Stripped Birch Logs", "(5-32) Stripped Birch Logs"],
    ["(5-10) Sandstone", "(5-32) Sandstone"],
    ["(2-5) Bread", "(2-10) Bread"],
    ["(2-10) Feathers", "(2-12) Feathers"],
    ["Level (5-7)", "Level (5-15)"],
    ["(2-5) Raw Cod", "(2-15) Raw Cod"],
    ["(15-32) Seagrass", "(15-64) Seagrass"],
    ["(3-5) Colours of Terracotta", "(3-11) Colours of Terracotta"],
    ["(2-4) Iron Blocks", "(2-7) Iron Blocks"],
    ["(5-8) Colours of Wool", "(5-11) Colours of Wool"],
    ["(16-24) Rotten Flesh", "(16-64) Rotten Flesh"],
    ["(2-3) Colours of Glazed Terracotta", "(2-10) Colours of Glazed Terracotta"],
    ["(11-20) Dried Kelp Blocks", "(11-32) Dried Kelp Blocks"],
    ["Turn Gravel into Dirt using a Hoe", "Turn Coarse Dirt into Dirt"],
    ["(32-64) Oak Wood Planks", "(32-64) Oak Planks"],
    ["(32-64) Birch Wood Planks", "(32-64) Birch Planks"],
    ["Craft a Name Tag from a smelted Copper tool", "Name Tag"],
    ["Complete a level-0 Map", "Complete a map"],
    ["(65-128) Oak Wood Planks", "(65-128) Oak Planks"],
    ["(65-128) Birch Wood Planks", "(65-128) Birch Planks"],
    ["Banner Pattern", "Any Banner Pattern"],
    ["Put a named book in a Chiseled Bookshelf", "Put a signed Written Book in a Chiseled Bookshelf"],
    ["Give a mob a Hat", "Give a mob a Helmet"],
    ["(32-64) Spruce Wood Planks", "(32-64) Spruce Planks"],
    ["(32-64) Dark Oak Wood Planks", "(32-64) Dark Oak Planks"],
    ["(32-64) Acacia Wood Planks", "(32-64) Acacia Planks"],
    ["(65-128) Spruce Wood Planks", "(65-128) Spruce Planks"],
    ["(65-128) Dark Oak Wood Planks", "(65-128) Dark Oak Planks"],
    ["(65-128) Acacia Wood Planks", "(65-128) Acacia Planks"],
    ["Light a Copper Bulb with a button and leave it lit", "Light a Copper Bulb"],
    ["Clone an Explorer Map at an Abandoned Camp", "Copy an Explorer Map"],
    ["Grow a Tree in the Nether", "Grow an Overworld Tree in the Nether"],
    ["Put a Zombified Piglin in Water", "Get a Zombified Piglin Wet"],
    ["Mine a Deepslate Coal Ore block with Silk Touch", "Obtain Deepslate Coal Ore"],
    ["Keep a vibration from triggering a Sculk Sensor", "Walk on Wool next to a Sculk Sensor"],
    ["Launch yourself onto a five-block platform with a Wind Charge", "Launch yourself onto a five-block high platform with a Wind Charge"],
    ["Cook a stew with Shelf Mushrooms from a fallen Poplar", "Make Mushroom Stew with Shelf Mushrooms"],
    ["Plant a Torchflower grown from a Sniffer's seed", "Plant a Torchflower"],
    ["Use a Calibrated Sculk Sensor to hear only footsteps", "Calibrate a Sculk Sensor to hear only footsteps"],
    ["(Try to) use a Respawn Anchor in the Overworld", "Get killed by Intentional Game Design in the Overworld"],
    ["Reach the top face of the Nether Roof", "Reach the Nether Roof"],
    ["Launch a Sulfur Cube with a geyser and remove its block", "Launch a filled Sulfur Cube from a Geyser"],
    ["Let a Frost Walker Villager freeze a pond", "Have a villager freeze Water with Frost Walker"],
    ["Collect a Wither Rose produced by a Wither kill", "Wither Rose"],
    ["Collect the Lava Chicken music disc", "Lava Chicken (Music Disc)"],
    ["Hit a target with a Wooden Spear's jab", "Hit a mob with a Wooden Spear's jab"],
    ["Play a hidden Note Block from a tripwire", "Play a Note Block by crossing a Tripwire"],
    ["Make a Campfire send up a signal plume", "Raise a Campfire's smoke with a Hay Bale"],
    ["Get Night Vision from a Poppy without brewing", "Get Night Vision from Suspicious Stew made with a Poppy"],
    ["Put a burning mob out in a Cauldron", "Extinguish a burning mob in a Water Cauldron"],
    ["Make a Candle light from a flaming arrow", "Light a Candle with a flaming arrow"],
    ["Bucket a Sulfur Cube and release it in a minecart", "Release a bucketed Sulfur Cube and put it in a Minecart"],
    ["Make a newly converted Stray earn a music disc", "Get a Music Disc from a Creeper killed by a converted Stray"],
]);
const goals = currentGoals.flatMap((pool, tier) => pool
    .map(goal => ({ name: goal.name, requirement: goal.tooltiptext || "", tier }))
    .sort((a, b) => a.name.localeCompare(b.name)));
const activeTiers = new Map(goals.map(goal => [goal.name, goal.tier]));
const $ = id => document.getElementById(id);
const list = $("goal-list");
const tierFilter = $("tier-filter");
const statusFilter = $("status-filter");
const query = $("goal-search");
const inputs = { suggestedTitle: $("suggested-title"), suggestedTier: $("suggested-tier"), notes: $("review-notes") };
const decisions = Array.from(document.querySelectorAll("[data-decision]"));
const records = new Map();
let current = null;
let visible = [];
let undo = null;

function readBackup(raw) {
    const data = JSON.parse(raw);
    if (data?.version !== 1 || !Array.isArray(data.reviews)) throw new Error("Invalid review file");
    return data.reviews.map(entry => {
        if (!entry || typeof entry.name !== "string" || !entry.name || entry.name.length > 500 ||
            !Number.isInteger(entry.tier) || !tiers[entry.tier] || !Object.hasOwn(labels, entry.status) ||
            !Number.isFinite(entry.updatedAt) ||
            typeof entry.suggestedTitle !== "string" || entry.suggestedTitle.length > 240 ||
            typeof entry.notes !== "string" || entry.notes.length > 4000 ||
            !["", "0", "1", "2", "3", "4"].includes(entry.suggestedTier)) throw new Error("Invalid goal review");
        return {
            name: renamedGoals.get(entry.name) || entry.name, tier: entry.tier, status: entry.status, updatedAt: entry.updatedAt,
            suggestedTitle: entry.suggestedTitle, suggestedTier: entry.suggestedTier, notes: entry.notes
        };
    });
}

function backupText() {
    return JSON.stringify({ version: 1, reviews: [...records.values()] }, null, 2);
}

function save() {
    try {
        localStorage.setItem(storageKey, backupText());
        $("storage-status").textContent = "Progress saves in this browser.";
    } catch {
        $("storage-status").textContent = "Browser storage is unavailable. Export progress to save it.";
    }
}

try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
        for (const entry of readBackup(saved)) {
            if (entry.updatedAt > (records.get(entry.name)?.updatedAt ?? -1)) records.set(entry.name, entry);
        }
    }
} catch {
    $("storage-status").textContent = "Saved progress could not be loaded. You can import a backup.";
}

for (const [index, tier] of tiers.entries()) {
    tierFilter.add(new Option(tier, index));
    inputs.suggestedTier.add(new Option(tier, index));
}

function reviewOf(goal) {
    return records.get(goal.name) || {
        name: goal.name, tier: goal.tier, status: "pending", suggestedTitle: "", suggestedTier: "", notes: ""
    };
}

function updateReview(goal, changes) {
    const entry = { ...reviewOf(goal), ...changes, tier: goal.tier, updatedAt: Date.now() };
    if (entry.status === "pending" && !entry.suggestedTitle && !entry.suggestedTier && !entry.notes) {
        records.delete(goal.name);
    } else {
        records.set(goal.name, entry);
    }
    save();
}

function renderProgress() {
    const totals = { keep: 0, revise: 0, remove: 0 };
    for (const goal of goals) {
        const status = reviewOf(goal).status;
        if (status !== "pending") totals[status]++;
    }
    const reviewed = totals.keep + totals.revise + totals.remove;
    $("progress-label").textContent = reviewed + " of " + goals.length + " reviewed";
    const progress = $("review-progress");
    progress.max = goals.length;
    progress.value = reviewed;
    $("progress-breakdown").textContent = [
        totals.keep + " kept", totals.revise + " need changes", totals.remove + " proposed removals"
    ].join(" · ");
    $("undo-decision").hidden = !undo;
}

function renderSelected() {
    $("goal-review").hidden = !current;
    $("review-empty").hidden = Boolean(current);
    if (!current) return;
    const review = reviewOf(current);
    $("goal-title").textContent = current.name;
    $("goal-tier").textContent = tiers[current.tier];
    const requirement = $("goal-requirement");
    requirement.hidden = !current.requirement;
    requirement.textContent = current.requirement;
    for (const [field, input] of Object.entries(inputs)) input.value = review[field];
    for (const button of decisions) button.setAttribute("aria-pressed", String(button.dataset.decision === review.status));
    $("clear-decision").hidden = review.status === "pending";
}

function select(goal, scroll = false) {
    current = goal;
    for (const button of list.querySelectorAll(".goal-row")) {
        const active = button.dataset.name === goal?.name;
        button.setAttribute("aria-current", String(active));
        if (active && scroll) {
            button.scrollIntoView({ block: "nearest" });
        }
    }
    renderSelected();
    if (goal && scroll) $("goal-title").focus();
}

function render(preferIndex = 0, focus = false) {
    const search = query.value.trim().toLowerCase();
    const tier = tierFilter.value;
    const status = statusFilter.value;
    visible = goals.filter(goal => (tier === "" || goal.tier === Number(tier)) &&
        (status === "" || reviewOf(goal).status === status) &&
        (goal.name + " " + goal.requirement).toLowerCase().includes(search));
    if (!visible.includes(current)) current = visible[Math.min(preferIndex, visible.length - 1)] || null;

    $("filtered-count").textContent = String(visible.length);
    $("list-empty").hidden = visible.length > 0;
    list.replaceChildren(...visible.map(goal => {
        const row = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "goal-row";
        button.dataset.name = goal.name;
        button.setAttribute("aria-current", String(goal === current));
        const name = document.createElement("span");
        name.className = "goal-row-name";
        name.textContent = goal.name;
        const info = document.createElement("small");
        const review = reviewOf(goal);
        info.textContent = review.status === "pending" ? tiers[goal.tier] : labels[review.status];
        button.append(name, info);
        row.append(button);
        return row;
    }));
    renderProgress();
    select(current, focus);
    if (focus && !current) query.focus();
}

function decide(status) {
    if (!current) return;
    const goal = current;
    const previous = reviewOf(goal).status;
    if (status === previous) return;
    const i = visible.indexOf(goal);
    undo = { goal, previous };
    updateReview(goal, { status });
    $("audit-message").textContent = labels[status] + " · " + goal.name;
    render(i, statusFilter.value === "pending");
}

list.addEventListener("click", event => {
    const button = event.target.closest(".goal-row");
    if (button) select(visible.find(goal => goal.name === button.dataset.name), true);
});
query.addEventListener("input", () => render());
tierFilter.addEventListener("change", () => render());
statusFilter.addEventListener("change", () => render());
for (const button of decisions) button.addEventListener("click", () => decide(button.dataset.decision));
$("clear-decision").addEventListener("click", () => decide("pending"));
for (const [field, input] of Object.entries(inputs)) {
    input.addEventListener("input", () => {
        if (current) updateReview(current, { [field]: input.value });
    });
}

$("undo-decision").addEventListener("click", () => {
    if (!undo) return;
    const { goal, previous } = undo;
    undo = null;
    updateReview(goal, { status: previous });
    current = goal;
    $("audit-message").textContent = "Undid the decision for " + goal.name + ".";
    render(0, true);
});

$("export-review").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([backupText()], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "minecraft-bingo-goal-audit.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});

$("import-review").addEventListener("change", async event => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    try {
        if (file.size > 5000000) throw new Error("Review file is too large");
        const entries = readBackup(await file.text());
        let imported = 0;
        for (const entry of entries) {
            if (entry.updatedAt > (records.get(entry.name)?.updatedAt ?? -1)) {
                records.set(entry.name, entry);
                imported++;
            }
        }
        undo = null;
        save();
        render();
        $("audit-message").textContent = "Imported " + imported + " new or newer reviews.";
    } catch {
        $("audit-message").textContent = "Could not import that Minecraft Bingo review file.";
    }
});

$("copy-feedback").addEventListener("click", async () => {
    const feedback = [...records.values()].filter(entry => entry.status === "revise" || entry.status === "remove" ||
        entry.suggestedTitle.trim() || entry.suggestedTier || entry.notes.trim());
    if (!feedback.length) {
        $("audit-message").textContent = "No feedback to copy yet.";
        return;
    }
    const text = feedback.map(entry => {
        const lines = ["- " + entry.name + " (" + tiers[activeTiers.get(entry.name) ?? entry.tier] + ") · " + labels[entry.status]];
        if (entry.suggestedTitle.trim()) lines.push("  Suggested wording: " + entry.suggestedTitle.trim());
        if (entry.suggestedTier) lines.push("  Suggested tier: " + tiers[Number(entry.suggestedTier)]);
        if (entry.notes.trim()) lines.push("  Notes: " + entry.notes.trim().replaceAll("\n", "\n  "));
        return lines.join("\n");
    }).join("\n");
    try {
        await navigator.clipboard.writeText(text);
        $("audit-message").textContent = "Copied feedback for " + feedback.length + " goals.";
    } catch {
        $("audit-message").textContent = "Clipboard access is unavailable. Export progress to share your feedback.";
    }
});

render();
