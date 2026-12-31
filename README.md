# Shreyash Mishra | Portfolio

**Live site: [shreyash-portfolio-one.vercel.app](https://shreyash-portfolio-one.vercel.app/)**

![A wooden boat at night on a river, with a gate of light bulbs spelling Shreyash Mishra](public/preview.jpg)

You sit at the front of a boat, and scrolling takes you down a river past the places in my story: the ghats of Varanasi, a signal tower for remote work, a steel plant, a hydro dam, and sunrise over the sea at Chennai.

**Built with** React, TypeScript, Vite, Tailwind CSS, Three.js and Framer Motion.

## How the river works

- Everything in the scene is made in code: the buildings, the boat, and the stone, wood and concrete textures. There are no 3D files or photos to download.
- `src/river/world.ts` holds the boat, water, sky and camera route. `src/river/places.ts` builds each place.
- Phones and slower computers draw fewer pixels and skip the lens glow.
- People who turn off motion, or whose device has no 3D, get the same words over a still picture.

## Run it locally

```bash
npm install
npm run dev
```

## Update the content

- Text, projects, skills, links and river stops: `src/data.ts`
- Project pictures: `public/projects`
- Resume: replace `public/Shreyash_Mishra_Resume.pdf`
- Colours: the variables at the top of `src/index.css`

Every push to `main` redeploys the site on Vercel.
