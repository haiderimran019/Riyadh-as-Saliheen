# Riyad as-Salihin

A calm, ad-free web app for reading the hadith collection Riyad as-Salihin and the Quran, with prayer times for where you are.

**Live app:** [riyad-as-salihin.vercel.app](https://riyad-as-salihin.vercel.app/) (reading there needs a Google sign-in; the [about](https://riyad-as-salihin.vercel.app/about) and [sources](https://riyad-as-salihin.vercel.app/sources) pages are open)

![Reading room showing chapter 2, with a hadith in Arabic beside its English translation](docs/screenshot.png)

## What you can do

- Read 364 chapters and 1,892 hadith in Arabic. 1,873 have a paired English translation.
- Read all 114 surahs of the Quran, with six translations in English, Urdu and Bengali.
- Search by word, hadith number or chapter title.
- Save passages in folders, return to your last place, and download saved passages as a text file with their sources.
- See prayer times worked out on your own device, and choose daily or prayer reminders.
- Use the app in English, Urdu, Bengali or Arabic.

## How it works

Import scripts fetch the published text and save it as JSON, with its source and version. React pages are first rendered on a Node server, then run in the browser. MiniSearch handles search. Bookmarks stay in your browser. Accounts and reminders use SQLite locally and Postgres on the live site.

The app never edits source wording. Each text shows its publisher. See [data sources](DATA_SOURCES.md).

## Run it

You need Node 22.13 or newer. The texts are not stored in this repository, so download them first:

```sh
npm ci
npm run data:import:riyad -- --languages=ar,en
npm run data:import:quran-day
npm run data:import:urdu
npm run data:import:quran
npm run data:import:quran-editions
RIYAD_REQUIRE_GOOGLE=0 npm run dev:reader
```

Open http://127.0.0.1:5173. The last line turns off Google sign-in for local use only.

Check your changes with `npm run lint`, `npm test` and `npm run test:e2e`. More commands are in the [development guide](docs/DEVELOPMENT.md).

## Limits

- Urdu covers only 238 hadith, matched from another published collection. Bengali has no hadith translation yet.
- This edition supplies no hadith grades, so the app shows none.
- It needs an internet connection.
- Prayer times are calculated and may differ from your local mosque.
- It is for reading and learning, not for religious rulings.

## Licence

The code is under the [MIT License](LICENSE). The hadith and Quran texts are not: they stay under their publishers' terms, listed in [NOTICE](NOTICE).
