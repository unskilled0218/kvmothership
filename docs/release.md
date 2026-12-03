# Release process

[Prepare](#prepare) · [Publish](#publish)

## Prepare

The release scripts come from [release-template](https://git.l.an/dev/release-template) at `fb9ed14e74eac368b02d381836bf6b1fd3c13235`. Keep `VERSION`, `package.json`, the Compose tag and release notes aligned. Run `npm test`, `docker compose config --quiet` and `./scripts/release.sh --validate`. Confirm the `repository` and `image` targets in `scripts/release.json` before publishing.

## Publish

Use the template’s [operator checklist](https://git.l.an/dev/release-template/src/commit/fb9ed14e74eac368b02d381836bf6b1fd3c13235/docs/release-process.md). Merge and push the release source to the matching `origin/main`. From that clean `main`, with Git authentication, a private Gitea token and a builder for `linux/amd64` and `linux/arm64`, run `./scripts/release.sh`. The script publishes the version and `latest` and verifies the Gitea release and package association.
