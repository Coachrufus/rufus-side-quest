# Adding games and curriculum

Side Quest keeps one question engine and one pace kit. Games plug in. Lessons are sq-plan/1 packs.

## Add a game

1. Create `src/sq/games/<id>/index.ts`.
2. Export a plugin with `id`, `title`, `tile`, `unlock(progress)`, `teach`, and `start(ctx)`.
3. Add that plugin to the `GAMES` array in `src/sq/games/registry.ts`.

Do not edit the shell to list the game. The shell reads `arcadeListing()` and renders a plugin `Screen` when one is set. `start(ctx)` receives the shared question service and the pace kit (`paceScript`, `botPace`, `paceShare`). It must not import pack JSON or another game's files.

`path_defend` is game 1. It is unlocked at 0 core clears. The six older games stay registered and unlock at 5 core clears, and only then under Arcade "More games".

Core clears live in `sq.v1.ui.coreClears`. First-time teach flags live in `sq.v1.ui.taught`.

## Add a pack

Packs use the existing sq-plan/1 schema (`src/plan/validate.ts`).

1. Put the file at `src/sq/content/packs/<plan_id>.v<plan_version>.sq.json`.
2. Add one line to `PACK_INDEX` in `src/sq/content/packs/index.ts`.
3. Or, in the app, use Import plan file. A valid import is stored and handed to the question service. A bad pack is rejected and does not start a run.

Do not invent a second question format. The question service (`src/sq/content/questions.ts`) is the only way a game receives a question. It uses the live picker (history, bags, miss lock, last type).

## Identity

Seen and progress keys are `packId|check_id|version_id`.

- Progress rows stay in IndexedDB under the existing progress store.
- A copy of seen keys is `sq.v1.content.seen`.
- Do not rename `how-engines-work` ids. Old saves still load.

A run does not serve the same version twice. The pace target for a real path-defend mission, at an 80% player answering in 3 seconds, is a question share of 0.35 to 0.45.

## Checks

`npm run selftest` covers the registry contract, unlocks, the migrated pack, a rejected pack, a fixture pack added only to the pack index, seen-ids, and the path-defend share.

## Do not

- Do not let a game read JSON packs directly.
- Do not touch `src/sync/client.ts`.
- Do not touch the icon files, the manifest, or the icon head tags.
- Do not add a second picker or a second outbox shape.
