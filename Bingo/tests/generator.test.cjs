const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { readFileSync, existsSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

const root = join(__dirname, "..");
const context = vm.createContext({
    console: { log() {} },
    document: {},
    window: { alert(message) { throw new Error(message); } },
    $: () => ({ click() {}, ready() {} })
});
const scripts = [
    "legacy/generator_v1.js", "legacy/generator_v2.js", "legacy/generator_v3.js",
    "legacy/goals_v1.js", "legacy/goals_v2.js", "legacy/goals_v3.js", "legacy/goals_v4.js",
    "legacy/goals_v5.js", "legacy/goals_public_1_21.js", "legacy/goals_26_3.js", "legacy/goals_26_3b.js", "legacy/goals_26_3c.js", "legacy/goals_26_3d.js", "legacy/goals_26_3e.js", "legacy/goals_26_3f.js", "legacy/goals_26_3g.js", "legacy/goals_26_3h.js", "legacy/goals_26_3i.js", "legacy/goals_26_3j.js", "legacy/goals_26_3k.js", "goals.js", "generator.js", "bingo.js"
];
for (const file of scripts) vm.runInContext(readFileSync(join(root, file), "utf8"), context, { filename: file });

const read = (code, timeout = 10000) => vm.runInContext(code, context, { timeout });
const sampleSeeds = Number(process.argv[2] || 30);
assert(Number.isInteger(sampleSeeds) && sampleSeeds > 0);

test("catalog has valid metadata and existing tooltip art", () => {
    const { tiers, tags } = read("({ tiers: currentGoals, tags: goalTags })");
    const names = new Set();
    const groups = new Map();
    for (const tier of tiers) {
        const objectives = new Set();
        for (const { name } of tier) {
            const objective = name.toLowerCase().normalize("NFKC").replace(/\(\d+-\d+\)/g, "(amount)");
            assert(!objectives.has(objective), "duplicate objective in one tier: " + name);
            objectives.add(objective);
        }
    }
    for (const { name, tags: goalTags, infrequency = 1, antisynergy = [], tooltipimg } of tiers.flat()) {
        assert(!names.has(name), "duplicate goal: " + name);
        names.add(name);
        assert(goalTags.length && new Set(goalTags).size === goalTags.length, name);
        for (const tag of goalTags) assert(Object.hasOwn(tags, tag), tag + ": " + name);
        assert(Number.isFinite(infrequency) && infrequency >= 1, name);
        if (tooltipimg) assert(existsSync(join(root, tooltipimg)), tooltipimg);
        for (const group of antisynergy) groups.set(group, (groups.get(group) || 0) + 1);
    }
    for (const [group, count] of groups) assert(count > 1, "unused antisynergy group: " + group);
});

const sharedRoutes = {
    TotemOfUndying: /Totem of Undying/,
    Slime: /Slimeball|Slime Block|slime-and-honey|Grow a Tadpole into a Green Frog|Froglight colours with Frogs you raised/,
    DyeCollection: /Colours of (Wool|Terracotta|Glazed Terracotta|(?:hardened )?Concrete)$|colours of (?:Wool )?Beds next to each other|^Every colour of Dye$|Different Coloured Shields|different colour Leather Armour|^[A-Z][a-z]+(?: [A-Z][a-z]+)? Dye$/,
    BuildingVariants: /Different (Slabs|Stairs)$/,
    FishingRod: /Fishing Rod|Carrot on a Stick|Warped Fungus on a Stick|Fish a Treasure and a Junk item/
};

test("shared routes cover the expected squares without taking unrelated mechanics out of play", () => {
    const catalog = read("currentGoals.flat()");
    for (const [key, pattern] of Object.entries(sharedRoutes)) {
        const expected = catalog.filter(goal => pattern.test(goal.name)).map(goal => goal.name);
        const tagged = catalog.filter(goal => goal.antisynergy?.includes(key)).map(goal => goal.name);
        assert(expected.length > 1, key);
        assert.deepEqual(tagged, expected, key);
    }
    assert(!catalog.find(goal => goal.name === "Obtain any Froglight").antisynergy.includes("Slime"));
    assert(!catalog.find(goal => goal.name === "Leash a Dolphin to a Fence").antisynergy.includes("Slime"));
});

test("both layouts honor difficulty, tags, and conflicts", () => {
    const covered = read(`(() => {
        const seen = new Set();
        const sharedRoutes = [${Object.values(sharedRoutes).join(", ")}];
        const tiersByName = new Map(currentGoals.flatMap((tier, index) => tier.map(goal => [goal.name, index])));
        for (const layout of ["random", "set"]) {
            for (let difficulty = 1; difficulty <= 5; difficulty++) {
                for (let offset = 0; offset < ${sampleSeeds}; offset++) {
                    const seed = String(10000 + offset);
                    Math.seedrandom(seed);
                    const description = [seed, difficulty, layout].join("/");
                    let board;
                    try {
                        board = generateBoard(layout, difficulty, currentGoals);
                    } catch (error) {
                        throw Error(description + ": " + error.message, { cause: error });
                    }
                    if (board.length !== 25 || board.filter(Boolean).length !== 25) throw Error("short board " + description);
                    for (const route of sharedRoutes) {
                        if (board.filter(goal => route.test(goal.name)).length > 1) throw Error("repeated route: " + route + " / " + description);
                    }
                    const counts = {};
                    const tiers = [0, 0, 0, 0, 0];
                    for (const [index, goal] of board.entries()) {
                        const tier = tiersByName.get(goal.name);
                        tiers[tier]++;
                        if (/\\(\\d+-\\d+\\)/.test(goal.generatedName)) throw Error("unexpanded range: " + goal.name);
                        if (layout === "set" && tier !== Math.max(0, Math.min(4, difficultyLayout[index] + difficulty - 3))) {
                            throw Error("incorrect fixed tier " + description);
                        }
                        if (board.slice(0, index).some((prior, other) => goalsConflict(goal, prior, index, other))) {
                            throw Error("conflicting goals " + description);
                        }
                        for (const tag of goal.tags) {
                            counts[tag] = (counts[tag] || 0) + 1;
                            if (counts[tag] > goalTags[tag].max[difficulty - 1]) throw Error("tag limit: " + tag + " / " + description);
                        }
                        seen.add(goal.name);
                    }
                    if (layout === "random" && difficulty === 1 && tiers[0] !== 25) throw Error("wrong Very Easy tier");
                    if (layout === "random" && difficulty > 1) {
                        const mainTier = tiers[difficulty - 1];
                        if (mainTier < 15 || mainTier > 19 || mainTier + tiers[difficulty - 2] !== 25) {
                            throw Error("wrong random tiers " + description);
                        }
                    }
                }
            }
        }
        return seen.size;
    })()`, Math.max(10000, sampleSeeds * 1000));
    console.log(`${sampleSeeds * 10} cards, ${covered} distinct goals sampled`);
});

test("the same seed reproduces a card and malformed catalogs terminate", () => {
    const card = () => read('Math.seedrandom("37513"); JSON.stringify(generateBoard("set", 3, currentGoals));');
    assert.equal(card(), card());
    assert.throws(() => read('generateBoard("random", 1, [[], [], [], [], []]);'), /Could not make a board/);
});

test("historical seed fixtures match the original catalogs", () => {
    const expected = {
        1: "df8f10706a77a56267e25ecc6e73ef783fd28521bbbb0d27b7f94a3f078f3228",
        2: "d906a01d5e55da9592b55dccdbbcb7a92c81061469f45d36996243a936a70d7b",
        3: "a3e3f793b7720609512c2e4cdf8d9503fc0751faaa21df03e1a55af53360f95d",
        4: "3d4d5bdfdf3e04945129695f0f7456c5fa9b7ebe1807a09733f1408695911fa3",
        dev: "626b0f5b74c849a18f707b504590d315263978ddfb902a0dd98f7195e2e53b0c",
        adam: "626b0f5b74c849a18f707b504590d315263978ddfb902a0dd98f7195e2e53b0c",
        adam19: "c46612e254fabecbc1e2e4aaa808d8a33f58b73e9e532d804fdae5b63bba4a8a",
        "26.3": "12bb3dc83a8eb4a77315a21ce5b20bcd8d130d7c20a46bff0dc983b3e3eb4689",
        "26.3b": "4422d42064ee5042dc44e8b34226d5297c8611cb491646682ddb8321e3ec043c",
        "26.3c": "648ee3fffd3dcfdfdebac8be56f4bfcffb31d8768abca03e0a898a825845a8a7",
        "26.3d": "de09ff6637755d18209cac5c3979fdb92d6c832d97d861945bf1c49c0d2dd6c6",
        "26.3e": "2b7a51e9fdaae253bc7ed4f522de51860a837f4084aaf8ca3f82ff41c6393ab4",
        "26.3f": "a5d5ce0cb82f08d92a8ccbd1627580f7992ff42b79a3177fb876bfc884641265",
        "26.3g": "a6670f968a1e3a580a337a668c8a355ad72d8e07ab3932068af2ac1cf72b9939",
        "26.3h": "45ca815b768486b0df1cb87facadb27957c32e2f078bf91f843b439fc4e28deb",
        "26.3i": "ae0faa260eb43d5e227791561ca3a6febf54034d6a302b3a84893c3b29475aa9",
        "26.3j": "1d33b449a40d21de6d83ea8daba2258478d970c71aa0d4ff6be03a87e849e331",
        "26.3k": "867773bcc5fba028779a92e57846865ab138afacd249732c9643e0a785776c69"
    };
    for (const [id, hash] of Object.entries(expected)) {
        const versionId = JSON.stringify(id);
        const board = read(`(() => {
            Math.seedrandom("77552");
            const version = getVersion(${versionId});
            return JSON.stringify(version.generator("random", 3, version.goals, version.tags).map(goal => goal.generatedName));
        })()`);
        assert.equal(createHash("sha256").update(board).digest("hex"), hash, id);
    }
});
