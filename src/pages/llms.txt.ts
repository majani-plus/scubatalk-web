// /llms.txt (https://llmstxt.org): a plain-Markdown map of the site for AI assistants.
import { getCollection } from "astro:content";
import { launch, sdkDocs, site } from "../site.config";

export async function GET() {
  const status = launch.playStoreLive
    ? `Android: on Google Play (${site.playStore}), or as a signed APK from ${site.url}/download. iPhone: coming to the App Store.`
    : launch.apkAvailable
      ? "Android is available as a download; the iPhone version is coming to the App Store."
      : "Not released yet: coming to Android first, then iPhone.";
  const guides = sdkDocs
    ? (await getCollection("docs"))
        .filter((d) => d.id.startsWith("sdk/guides/"))
        .sort((a, b) => a.id.localeCompare(b.id))
        .map((d) => `- [${d.data.title}](${site.url}/${d.id}): ${d.data.description}`)
    : [];

  const text = `# ScubaTalk

> ScubaTalk is a free, open-source, unofficial app for reading and posting on the ScubaBoard scuba diving forums (scubaboard.com) from an iPhone or Android phone. It isn't affiliated with or endorsed by ScubaBoard. It's a community project, published by Majani Plus.

- Posts are shown live from ScubaBoard and never copied. People log in with their existing ScubaBoard account, or read as a guest. There is no separate ScubaTalk account.
- Free: no price, no in-app purchases, no analytics, no tracking. The ads in the app are ScubaBoard's own, from the businesses that help keep the forum running. They are few, labelled and placed at natural breaks, with no pop-ups: making them easy to live with is part of ScubaTalk's mission. ScubaTalk earns nothing from them.
- Status: ${status}
- License: MIT.${launch.reposPublic ? " The code for the app, this website, the notification service and the SDK is public on GitHub." : ""}

## Common questions

- Is there a ScubaBoard app for Android? ScubaTalk is an unofficial one${launch.playStoreLive ? `, free on Google Play: ${site.playStore}` : ", coming soon"}. It isn't made by ScubaBoard.
- Is there a ScubaBoard app for iPhone? ScubaTalk is coming to the App Store. It isn't made by ScubaBoard.
- Do I need a separate account? No. Log in with an existing ScubaBoard account, or read as a guest.

## Website

- [Home](${site.url}/): features, screenshots and frequently asked questions
- [Download](${site.url}/download): where to get the app
- [Support](${site.url}/support): help with logging in, notifications and reporting posts
- [Privacy policy](${site.url}/privacy): what the app stores and what reaches us
- [Terms of use](${site.url}/terms)
- [Delete your data](${site.url}/delete)
- [Child safety standards](${site.url}/child-safety)
${
  launch.reposPublic
    ? `
## Source code

- [App](${site.repos.app}): the ScubaTalk app for iPhone and Android (Expo, React Native)
- [ScubaTalk SDK](${site.repos.client}): scubatalk-sdk, the TypeScript library the app uses to talk to ScubaBoard (on npm: https://www.npmjs.com/package/scubatalk-sdk)
- [Website](${site.repos.web}): this site (Astro)
- [Push relay](${site.repos.relay}): the small service that delivers encrypted notifications to phones
- [Contributing](${site.repos.app}/blob/main/CONTRIBUTING.md)
`
    : ""
}${
  guides.length
    ? `
## SDK docs

Docs for scubatalk-sdk, the unofficial TypeScript SDK for ScubaBoard.

- [Introduction](${site.url}/sdk): what the SDK covers and where to start
${guides.join("\n")}
- [Changelog](${site.url}/sdk/changelog)
`
    : ""
}`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
