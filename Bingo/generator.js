const difficultyLayout = [1, 2, 0, 2, 1, 2, 0, 1, 0, 2, 0, 1, 3, 1, 0, 2, 0, 1, 0, 2, 1, 2, 0, 2, 1];

function generateBoard(layout, difficulty, tiers, tagRules = goalTags) {
    let targetTiers;
    if (layout === "set") {
        targetTiers = difficultyLayout.map(tier => Math.max(0, Math.min(4, tier + difficulty - 3)));
    } else {
        const tier = difficulty - 1;
        const mainCount = tier === 0 ? 25 : getRandomInt(15, 19);
        targetTiers = shuffle(Array.from({ length: 25 }, (_, i) => i < mainCount ? tier : tier - 1));
    }

    // Attempt stricter placements first. Each attempt is bounded, including for an invalid catalog.
    for (let attempt = 0; attempt < 12; attempt++) {
        const board = Array(25).fill(null);
        const tagCounts = new Map();
        const slots = shuffle(Array.from(board.keys())).sort((a, b) => targetTiers[b] - targetTiers[a]);
        let visited = 0;

        function fill(index) {
            if (index === slots.length) return true;
            if (++visited > 500) return false;

            const slot = slots[index];
            const eligible = tiers[targetTiers[slot]].filter(goal => {
                if (goal.tags.some(tag => (tagCounts.get(tag) || 0) >= tagRules[tag].max[difficulty - 1])) {
                    return false;
                }
                return board.every((previous, otherSlot) => !previous || !goalsConflict(goal, previous, slot, otherSlot, tagRules));
            });

            // Exponential ranks sample without replacement using weights of 1 / infrequency.
            const ranked = eligible.map(goal => ({ goal, rank: -Math.log(1 - Math.random()) * (goal.infrequency || 1) }));
            ranked.sort((a, b) => a.rank - b.rank);
            for (const { goal } of ranked) {
                board[slot] = goal;
                for (const tag of goal.tags) tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
                if (fill(index + 1)) return true;
                for (const tag of goal.tags) tagCounts.set(tag, tagCounts.get(tag) - 1);
                board[slot] = null;
                if (visited > 500) break;
            }
            return false;
        }

        if (fill(0)) {
            return board.map(goal => ({
                ...goal,
                generatedName: goal.name.replace(/\((\d+)-(\d+)\)/g, (_, min, max) => getRandomInt(Number(min), Number(max)))
            }));
        }
    }

    throw new Error("Could not make a board with this difficulty and goal catalog.");
}

function goalsConflict(a, b, slotA, slotB, tagRules = goalTags) {
    if (a.name === b.name || shareGoalKey(a.antisynergy, b.antisynergy) ||
        shareGoalKey(a.catalyst, b.reactant) || shareGoalKey(a.reactant, b.catalyst)) return true;

    return isOnSameLine(slotA, slotB) && a.tags.some(tag => tagRules[tag].separateLines && b.tags.includes(tag));
}

function shareGoalKey(first, second) {
    return first && second && first.some(key => second.includes(key));
}
