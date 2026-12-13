# Contributing to scubatalk.app

Thanks for helping. ScubaTalk is a community project, not affiliated with ScubaBoard. Also read [AGENTS.md](AGENTS.md): its rules on privacy, the CSP, tone and accessibility apply to everyone, not only coding agents.

## Setup

```sh
git clone https://github.com/majani-plus/scubatalk-web
cd scubatalk-web
bun install
bun run dev       # http://localhost:4321
```

You need Bun 1.4.3 and Node 22.23.4 or later. See the [README](README.md) for the other commands.

## Before you open a pull request

- `bun run check`, `bun test` and `bun run build` pass. `bun run format` fixes formatting.
- No analytics, cookies, trackers, third-party embeds, CDNs or remote fonts, and no inline `<script>` or `style=""` (the CSP blocks them).
- Check the page at 320px wide, with keyboard focus visible and text zoomed.
- Names and wording follow the [brand guidelines](https://github.com/majani-plus/scubatalk-app/blob/main/design/brand/BRAND.md): ScubaTalk (one word), always unofficial.
- The privacy policy and terms describe what the app really does. Changes to them need a maintainer, and must stay true to the app.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
