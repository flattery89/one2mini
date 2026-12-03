# One2Mini website

Static brand site for One2Mini. Products, prices and collections live in `src/catalog.mjs`, the page templates in `build.mjs`, and the styling in `src/styles.css`.

Run `node build.mjs` to regenerate `docs/`, which GitHub Pages serves. There are no dependencies.

Original full-size photos are kept out of the repo in `source/`.

## Agents

This repo is also the One2Mini project for Joe's agents. It runs the same
coordination setup as High Command, with its own separate agent roster and
history. The command is still `high-command`; it reports on whichever project
folder it is run from. Standing orders are in [HIGH-COMMAND.md](HIGH-COMMAND.md).
On a new Mac, run `bin/setup` after cloning. The website needs none of this:
`node build.mjs` still has no dependencies.
