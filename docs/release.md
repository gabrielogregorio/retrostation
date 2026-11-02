# Release

A release comes only from a branch named `release/X.Y.Z`. Any other PR into `main` merges without a new version and
publishes nothing, so day-to-day changes and Dependabot never have to touch `package.json`.

1. Work on `dev`, and merge into `main` through PRs as often as you like.
2. To release, branch off `dev` and set the version:

   ```bash
   git switch -c release/1.2.3 dev
   npm version 1.2.3 --no-git-tag-version
   git commit -am "Release 1.2.3"
   git push origin release/1.2.3
   ```

3. Open a PR from `release/1.2.3` to `main`. `auto-complete-fields.yml` refuses a badly named branch, a branch that
   disagrees with `package.json` and a version already released, and sets the title to `Release v1.2.3 - ...`.
4. On merge, `create-tag-and-release.yml` runs the same checks, builds on Linux and on Windows, and creates the tag
   `v1.2.3` and the GitHub release with both zips and `SHA256SUMS`.

Each zip has the `bin` folder and the launchers, which is what goes next to `assets`, `config` and `content`.

Tests do not hold the release back: confirm them on the PR before merging.
