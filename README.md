# Capes & Critters

A phone-first 3D trading card shop game. Run the shop (order stock, fill shelves, set prices, ring up shoppers, decorate), open packs of superpowered critters, build 20-card decks and battle rivals with a Pokémon and Magic style system: one Active creature plus 3 bench, evolutions, an energy pool, blocking and Quick spells.

**Play:** https://steiner007.github.io/capes-critters/ (once the repo is public and GitHub Pages is on). On iPhone, open it in Safari, tap Share, then Add to Home Screen.

**Controls on a phone:** put your thumb anywhere on the left half to walk (push to the edge to run), drag on the right half to look, tap anything to walk to it and use it. Deliveries land by the door: tap a box to pick it up, then tap a shelf to fill it.

Progress saves on the device. Shop > Settings > Backup gives a code that moves a shop to another phone or to the claude.ai copy of the game.

## Files
| File | Holds |
|---|---|
| data.js | All tuning: types, powers, 128 creatures, 26 spells and gear, packs, starter and rival decks, products, upgrades, themes |
| engine.js | Battle rules and the computer player. No drawing. Also runs in Node for simulations |
| cards.js, battle.js | Card faces, battle screen |
| state.js | Save, money, stock, days, goals |
| shop.js | 3D room, furniture, shoppers, pathfinding |
| extras.js | Music, awards, mystery figures, challengers, two players on one phone, posters |
| ui.js, main.js | Menus; controls, edit mode, frame loop |
| carry.js | Carrying delivery boxes: pick up, fill shelf rows, put down, send to the back room, walk marker |
| edit.js | Store editing: floor grid, smart snapping to walls and other pieces, guides, fit outline, nudge arrows, top view |
| fx.js, fx.css | Polish layer: attack orbs, sparks, screen shake, callouts, card tilt and shine, pack reveal rays and confetti |
| art/*.webp | 256 px cells, 8 across and 4 down. c0 to c3 are creatures in list order, s0 is spells |
| ppl/*.json | Shopper models as base64 GLB |
| lib/ | Three.js r128 and its GLTFLoader and SkeletonUtils (MIT), kept here so the game doesn't depend on a CDN |
| tools/ | Battle balance simulations: `node tools/sim.js .`, `node tools/powers.js .` |

When you change a .js or .css file, bump the `?v=` number on its tag in index.html so phones load the new copy.

## Balance (simulated, two equally good players)
- Starter decks win 45 to 55% against each other. Fire, Water and Grass beat each other in a circle, about 60/40 to 80/20.
- Power lines run from about 40% (Frost, Gust) to 63% (Volt, Shade) against the field.
- Rivals beat the starters from about 30% (Benny) up to about 70% (The Curator). Going first wins 51%.

## Credits
Creature, item and shopper models by Quaternius (CC0). Three.js (MIT). Card names, rules and code are original to this game.
