# Tricky Games Studio website

Static website for Tricky Games Studio. Right now it hosts the studio landing page and the Privacy Policy used for store listings (Google Play / App Store).

## Pages

- `index.html` – landing page (Home, About, Games, Contact)
- `privacy.html` – Privacy Policy
- `paint-popper-privacy.html`, `geckofeast-privacy-policy.html`, `merge-cannons-privacy-policy.html` – per-game policies. The games link to these URLs, so do not rename the files.
- `assets/style.css` – shared styles

## Publish with GitHub Pages

1. Repo **Settings → Pages**
2. Source: **Deploy from a branch**, branch `main`, folder `/ (root)`
3. Save. The site will be live at `https://trickygamestudio.github.io/<repo-name>/`
   and the privacy policy at `https://trickygamestudio.github.io/<repo-name>/privacy.html`

Note: GitHub Pages on the free plan requires the repo to be **public**.

## Custom domain later

Add a `CNAME` file containing the domain (e.g. `trickygamestudio.com`), then point the domain's DNS at GitHub Pages.
