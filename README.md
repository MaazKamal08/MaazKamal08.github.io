# Maaz Kamal, AI automation and security engineer

Static Next.js site for GitHub Pages. A low-key 3D scene plays as you scroll: a device opens into four layers, one per service (Automation, AI, Security, Operations). Then visitors send a job through a live 3D copy of it.

## Where things are

| Path | What it is |
| --- | --- |
| `src/data/site.ts` | Words for the film, the sample jobs, services, WhatsApp number. **Edit text here.** |
| `src/data/portfolio.ts` | Profile, case studies, certificates |
| `src/components/Film.tsx` | The full-screen scroll film (101 frames in `public/film/d`, 76 portrait frames in `public/film/m`) |
| `src/components/device3d.ts` | The live three.js device. Its parts list is `public/device/parts.json` |
| `src/components/TryIt.tsx`, `Work.tsx`, `Services.tsx`, `Contact.tsx` | One file per section |
| `src/app/globals.css` | All styling |
| `scripts/blender/core.py` | The Blender scene behind the film and the live device |
| `.github/workflows` | Deploys on every push to `main`, and refreshes the repository and Medium lists daily |

## Rendering the film again

```bash
pip install bpy pillow numpy
OUT=renders/d python scripts/blender/core.py 1280 720 24 101 all
OUT=renders/m python scripts/blender/core.py 600 1066 18 76 all
NOWORD=1 OUT=renders/s python scripts/blender/core.py 1200 900 40 1001 420,565,710,855
python scripts/blender/pack.py renders
python scripts/blender/core.py export public/device/parts.json
```

`archivo.ttf` is the Archivo typeface (SIL Open Font License), used for the 3D words.

## Testimonials

`src/data/testimonials.ts` is empty, so the site shows no testimonials section. Add one only with real quotes and permission.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Build

```bash
npm run build
```

The static site is exported to `out/`.

## GitHub Pages

1. Create a repository, for example `maaz-ai-portfolio`.
2. Push this source code.
3. In GitHub, enable Pages with source `GitHub Actions`.
4. Set repository variable `NEXT_PUBLIC_REPOSITORY_NAME` to the repo name if deploying under `https://MaazKamal08.github.io/<repo>/`.
5. Set repository variable `NEXT_PUBLIC_WEB3FORMS_KEY` (Settings -> Secrets and variables -> Actions -> Variables) to enable the contact form (see "Contact form" below).
6. The workflow builds with `GITHUB_PAGES=true` and publishes `out/`.

For a user site repository named `MaazKamal08.github.io`, leave `NEXT_PUBLIC_REPOSITORY_NAME` empty.

## Contact form

The contact form submits via [Web3Forms](https://web3forms.com/) (free tier, no backend needed):

1. Get a free access key at [web3forms.com](https://web3forms.com/).
2. Local dev: copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_WEB3FORMS_KEY`.
3. Production: set the `NEXT_PUBLIC_WEB3FORMS_KEY` repository variable in GitHub Actions (Settings -> Secrets and variables -> Actions -> Variables tab -> New repository variable). It's read at build time, so redeploy after setting it.

Without a key configured, the form falls back to opening the visitor's own mail client via `mailto:`.

## Vercel

Import the repository into Vercel. The default build command is:

```bash
npm run build
```


## Cloudflare Pages

Use:

- Build command: `npm run build`
- Output directory: `out`
- Node version: 20+
