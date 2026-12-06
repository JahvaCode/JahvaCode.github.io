# Minecraft Bingo

Generate a deterministic 5×5 bingo card for a fresh vanilla Minecraft Java survival world. Open [index.html](index.html) for a local card. To try it over HTTP, run this command from the Bingo folder.

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/. For a clickable invite that works on other machines, serve the files at an HTTP or HTTPS address everyone can open. Share the ordinary board link for independent race cards. For shared square marks, the host selects **Options → Open Connection → Copy Invite Link**. Guests open that invite and select **Options → Open Connection**. The host keeps its tab open and a new invitation is generated each time it starts a room. Each guest receives the current marks on joining. The bingo site shares card state through PeerJS. Minecraft world multiplayer is set up in the game.

### Relay-only networks

The default setup uses PeerJS Cloud for signaling and WebRTC for direct connections. Networks that block a direct peer path need a TURN relay. To enable one on a hosted copy, set the `bingo-turn-credentials` meta tag in `index.html` to your credential endpoint. It should return an `iceServers` array in WebRTC `RTCIceServer` format, with TURN URLs and short-lived credentials. Keep permanent TURN secrets on the server. Leave the tag empty for a static deployment that uses direct connections. [PeerJS connection and TURN documentation](https://peerjs.com/client/faq)

## Review the goal catalog

Open [Goal Audit](audit.html) to review the current catalog. The page starts with unreviewed goals and remembers each decision, suggested tier, wording and note in this browser. Filter the list to revisit earlier decisions. Use **Copy feedback** to share suggestions, or **Export progress** and **Import progress** to carry a review to another browser.

## Java 26.3 goal audit

[Goal changelog](GOAL_CHANGELOG.md)

Java 26.3 is the default. Very Easy through Hard are calibrated from a fresh survival spawn. Setup, route reliability, travel, combat, elapsed time and loot variance all count. Very Hard is meant for an ongoing survival world, where you can accumulate gear, build infrastructure and work on several squares over multiple sessions. The time bands for the lower tiers are estimates.

| Tier | Fresh-world effort |
| --- | --- |
| Very Easy | Common gathering, basic crafting or a short interaction with starter gear. Roughly the first 5–10 minutes. |
| Easy | A short detour, first-night combat, an ordinary village or mob, or a few basic prerequisites. Often 10–20 minutes. |
| Medium | A proper excursion, moderate build, search, Nether visit or several chained prerequisites. Often 20–40 minutes. |
| Hard | A specialized structure, major resource investment, difficult fight or substantial timed mechanics. Often 40–75 minutes. |
| Very Hard | Server-lifetime projects such as a complete collection, advanced mob setups, repeated rare rolls or several expeditions. Expect some objectives to span multiple play sessions. |

Random cards put 15–19 squares in the selected tier and the remainder one tier below. Very Easy uses a single tier. Fixed cards place a predictable tier pattern on the grid and shift it with the selected difficulty. Difficulty controls tag caps on both layouts.

The current pool has 667 entries (70 Very Easy, 177 Easy, 282 Medium, 89 Hard and 49 Very Hard). Earlier Java 26.3 catalogs remain selectable for existing seed links. Links from the previous hosted Java 1.21 catalog retain their original board. Select Adam [1.19.2] for the catalog used as the changelog baseline.

### Balance changes

- Several goals use items in unexpected ways. Honey removes Poison. Breaking a Soul Campfire crafted with Soul Sand gives Soul Soil. Kelp turns flowing water into source blocks. A powered group of three Shelves can swap your whole hotbar. [Honey Bottle](https://minecraft.wiki/w/Honey_Bottle) · [Soul Campfire](https://minecraft.wiki/w/Soul_Campfire) · [Kelp](https://minecraft.wiki/w/Kelp) · [Shelf](https://minecraft.wiki/w/Shelf)

- The new interactions start with starter gear and grow into multi-step builds. A wooden Door can make an underwater air pocket, a Poppy stew gives Night Vision, and a Wool colour stays the same when you shear a rainbow Sheep. More involved squares include measuring a Chest Minecart with a Comparator, moving items through a Decorated Pot, training a Sculk Sensor to hear footsteps, and drying a Sponge to fill a Furnace's fuel bucket with water. [Door](https://minecraft.wiki/w/Door) · [Suspicious Stew](https://minecraft.wiki/w/Suspicious_Stew) · [Sheep](https://minecraft.wiki/w/Sheep) · [Comparator](https://minecraft.wiki/w/Comparator) · [Decorated Pot](https://minecraft.wiki/w/Decorated_Pot) · [Calibrated Sculk Sensor](https://minecraft.wiki/w/Calibrated_Sculk_Sensor) · [Sponge](https://minecraft.wiki/w/Sponge)
- Saddle crafting now uses leather and iron. A Lodestone uses iron and chiseled stone bricks. Both moved down. Leashing goals account for leads crafted entirely from string. Name-tag goals account for the paper-and-metal-nugget recipe. [Spring to Life](https://feedback.minecraft.net/hc/en-us/articles/35298208390797-Minecraft-Java-Edition-1-21-5-Spring-to-Life) · [Chase the Skies](https://www.minecraft.net/en-us/article/minecraft-java-edition-1-21-6) · [Tiny Takeover](https://www.minecraft.net/en-us/article/minecraft-java-edition-26-1)
- A single diamond, snow collection and bigger early-game ore goals moved up. Simple jungle or bamboo items moved down when several sources or maps can shorten the search. Silk Touch, structure loot, dimension travel and real-time growth still count toward the tier.
- Buried Trial Chambers, Buried Ancient City, Pale Garden and Dappled Forest routes use structure or camp access tags where maps exist. An `Expedition` tag still captures the cost of finding a map, traveling, and completing the objective. Mushroom islands and other unguided terrain checks retain `RareBiome` where appropriate. [Tricky Trials](https://feedback.minecraft.net/hc/en-us/articles/27547857163917-Minecraft-Java-Edition-1-21-Tricky-Trials) · [Wilderness Bound](https://www.minecraft.net/en-us/article/minecraft-java-edition-26-3)
- Suspicious Sand and Gravel can be collected in Survival by keeping the falling block in motion until its timer expires. A bubble column or a pair of Cobwebs works. A Villager can also deal fatal damage through Thorns armour equipped with a Dispenser. Both goals are back alongside the simpler brushing and Iron Golem goals. [Archaeology](https://minecraft.wiki/w/Archaeology) · [Mojang issue MC-260073](https://bugs.mojang.com/browse/MC-260073) · [Villager equipment](https://minecraft.wiki/w/Villager)
- Very Hard includes collecting all 18 trim patterns or all 23 sherds, a full Netherite kit, a Wither Rose harvest, four chicks from one egg, a Skeleton Horse underwater, and a slimeball from a baby Panda. The sneeze loot table in Java 26.3 gives one Slimeball per 700 sneezes on average. A Golden Dandelion can keep a baby Panda young, and weak babies sneeze more often. The shorter goals for sherds, trims, parrots and chicks stay in the pool. [Panda](https://minecraft.wiki/w/Panda) · [Egg](https://minecraft.wiki/w/Egg) · [Skeleton Horse](https://minecraft.wiki/w/Skeleton_Horse) · [Smithing](https://minecraft.wiki/w/Smithing) · [Pottery Sherd](https://minecraft.wiki/w/Pottery_Sherd)
- Sulfur Caves add cinnabar and sulfur builds, Sulfur Cube transport and geysers. Abandoned Camps add shared route goals, cushions, straw beds and Poplar collection. Other new goals cover copper equipment and golems, archaeology, Trial Chambers, the Pale Garden, Happy Ghasts, Nautilus, spears and the Golden Dandelion. [The Copper Age](https://www.minecraft.net/en-us/article/minecraft-java-edition-1-21-9) · [The Garden Awakens](https://feedback.minecraft.net/hc/en-us/articles/32385811139085-Minecraft-Java-Edition-1-21-4-The-Garden-Awakens) · [Chaos Cubed](https://www.minecraft.net/en-us/article/minecraft-java-edition-26-2) · [Wilderness Bound](https://www.minecraft.net/en-us/article/minecraft-java-edition-26-3)

<details>
<summary>Archived entries and audit reasons</summary>

| Goal | Reason |
| --- | --- |
| Never Pick up Crafting Tables | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Never use a Fishing Rod | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Never wear Chestplates | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Never use Shields | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Never Sleep | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Finish where you spawned using a Compass | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Never use a Boat | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Never use Debug (F3) | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Never use a Sword | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Carnivore | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Never wear any Armour | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Finish by jumping from top to bottom of the world | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Vegetarian | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Finish on top of the world | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Never use Coal | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| (2-3) Ender Pearls | Duplicate of the Ender Pearls goal. |
| Never use an Axe | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Never Craft Sticks | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Never place Torches | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| (5-10) Glow Berries | Duplicate of the Glow Berries goal. |
| Finish by launching Fireworks of (5-10) Different Colours | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Finish on top of a Blaze Spawner | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Finish on top of a stairway to Heaven | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Never wear Armour or use Shields | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Never use Buckets | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Pacifist | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Finish by building a Scaffolding tower, then removing it | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Never smelt with Furnaces | Legacy-only rule or finish condition (previously disabled by a zero cap). |
| Every item Diamonds are used to Craft | The original exhaustive recipe list is obsolete and overlaps other diamond goals. |
| Complete a full size Map in the End | Filling a maximum-scale End map has disproportionate travel and overlaps the map family. |

</details>

## Maintaining the catalog

[goals.js](goals.js) defines the five tiers. Pick a primary type such as `Gather`, `Craft`, `Build` or `Combat`, then add relevant resource and route tags. Tag limits in `goalTags` run from Very Easy through Very Hard. A tag with `separateLines` can occur more than once per card if those squares share no row, column or diagonal. Use `antisynergy` for direct overlaps or dependencies that should be exclusive across the whole card, for example matching wood families, mixed-material tools, multiple vault rewards, or goals that share an expensive boss, structure or resource. Reciprocal `catalyst` and `reactant` keys support incompatible actions. `infrequency` is a relative weight of 1 divided by the value. Use caps for whole families and infrequency for individual goals.

The Java 26.3 catalog gives shared routes like slime, Totems of Undying and End Cities a single square per card. Colour checklists and standalone Dye goals also share one slot. Distinct-item collections can appear twice and bulk grind goals three times, each on separate scoring lines. Colour interactions such as an Evoker changing a Sheep's wool keep their own dependency groups.

[generator.js](generator.js) assembles the current card. [legacy/](legacy/) holds the original catalogs and algorithms so historical seed links still reproduce their boards. When publishing a materially different catalog or algorithm, give it a new version ID and keep the old one available for existing links. Vendored browser libraries and their license notices live in [vendor/](vendor/).

Run the generator regression checks with `node tests/generator.test.cjs`. The checks exercise both layouts and all tiers, goal eligibility, seeded reproducibility, and legacy fixture cards. The optional numeric argument increases the seed count per layout and difficulty. An earlier catalog audit sampled 4,000 cards in Chrome across both layouts and all five difficulty settings. For multiplayer smoke testing, use three browser profiles or private contexts and confirm the joining guests see earlier marks, changes propagate both ways, and the board stops syncing after the host disconnects.

This project is distributed under the GNU Affero General Public License version 3. See [LICENSE.txt](LICENSE.txt).
