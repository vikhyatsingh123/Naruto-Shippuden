# Naruto Shippuden Archive

A free, open-source **Naruto and Naruto Shippuden character database**: bios, power ratings, jutsu, squads, clans, story arcs and nine browser games, built with React, TypeScript, Vite and Tailwind CSS.

There is no doubt that most of our childhood was spent watching anime, especially Naruto. I started this repository for Hacktoberfest 2020 as a friendly place for first-time contributors to open their first pull request, and it has grown one character at a time since.

## What is inside

- **145 characters** with bios, village, clan, techniques, connections and a power tier (S to D). Search them, filter heroes and villains, or view them as a grid, a list or a tier list.
- **Teams and clans**: Team 7, Team 8, Team 10, Akatsuki, the Uchiha, the Hyuga and more, with rosters and a combined power profile.
- **Jutsu index**: every technique by type and element, with who uses it.
- **Story arcs**: Land of Waves to the Fourth Great Ninja War and Boruto, with the characters in each.
- **Versus**: compare any two characters side by side.
- **Nine games**: a "Which Naruto character are you?" quiz, trivia, a guessing game, hand seal memory, memory match, kunai toss, ramen rush and more.

Everything is also published as plain data for programs and AI tools: `/llms.txt`, `/llms-full.txt`, `/data/characters.json`, `/data/techniques.json` and `/data/sagas.json`.

## Running it locally

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

`npm run build` type-checks the project and writes a production build to `dist/`.

## Project layout

```
public/images/characters/   one .webp portrait per character
public/images/hero/         cut-outs and backgrounds for the home page slider
src/data/characters.json    every character profile (name, side, image, bio)
src/data/profiles.ts        village, clan, techniques, connections and ratings for some characters
src/data/ratings.ts         techniques and power ratings for everyone else
src/data/teams.ts           squads, organizations and other groups (clans are built from profiles.ts)
src/data/sagas.ts           the story arcs shown on /sagas, with the characters in each
src/data/jutsu.ts           builds the /jutsu index from every character's techniques
src/data/slides.ts          the characters featured in the home page slider
src/pages/                  one file per route
src/features/               page sections (home slider, character cards, ...)
```

Built with React, TypeScript, Vite, Tailwind CSS, Motion and Lenis. Deployed on Vercel.

## Adding a character

1. Find a portrait (roughly 3:4, at least 600px wide) and save it as `public/images/characters/<slug>.webp`. The slug is the name in lowercase with dashes, e.g. `rock-lee`.
2. Add an entry to `src/data/characters.json`. Keep the list in alphabetical order:

   ```json
   {
     "slug": "rock-lee",
     "name": "Rock Lee",
     "side": "hero",
     "image": "/images/characters/rock-lee.webp",
     "bio": [
       "First paragraph about the character.",
       "A second paragraph if you have more to say."
     ]
   }
   ```

   `side` is either `"hero"` or `"villain"`.
3. Run `npm run dev`, check your character on `/characters`, and open a pull request.

Everything beyond `characters.json` is optional. To give someone techniques, connections or a power profile, add them to `src/data/profiles.ts`. Squads live in `src/data/teams.ts`, where a member is matched to a character by name. Ratings are our own estimates out of 5, in the order ninjutsu, taijutsu, genjutsu, intellect, strength, speed, stamina, seals.

Spotted a wrong fact or a typo in someone's bio? Fixing it is just as welcome.

You can find more characters on [Giant Bomb's friends](https://www.giantbomb.com/naruto-uzumaki/3005-790/friends/) and [enemies](https://www.giantbomb.com/naruto-uzumaki/3005-790/enemies/) lists.

## SEO and discoverability

`npm run build` does more than bundle the app. After Vite finishes, `scripts/prerender.mjs` writes a real HTML file for every route, including one per character, each with its own title, description, canonical URL, social image, structured data (JSON-LD) and readable content. It also writes `sitemap.xml`, `robots.txt`, `llms.txt` and the JSON data files. The React app then takes over in the browser, so visitors still get the full interface.

Page titles and descriptions live in `src/seo/meta.ts`. The prerendered page bodies and structured data are built in `src/seo/pages.ts`.

The site URL for canonical links and the sitemap is read from the `SITE_URL` environment variable. On Vercel it falls back to the project's production URL automatically, so you only need to set `SITE_URL` if you use a custom domain.

## Contributors

<a href="https://github.com/vikhyatsingh123/Naruto-Shippuden/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=vikhyatsingh123/Naruto-Shippuden" alt="Contributors" />
</a>

Naruto © Masashi Kishimoto / Shueisha. This is an unofficial fan project.
