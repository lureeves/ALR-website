# Advanced Lighting Resource — Website

Static website for **Advanced Lighting Resource** (Blue Ridge / Fannin County, North Georgia), built for free hosting on **GitHub Pages** at `https://advancedlightingresource.com/` with:

- **Mobile-first design** themed directly from the ALR logo (deep maroon, seafoam teal, and electric yellow)
- **Active GA license display** (`EN218303` — Electrical Contractor – Non Restricted, Russell James Reeves)
- **Project gallery** supporting both **Final Product (1 photo)** and **Before & After (side-by-side 2 photos)** entries with descriptions and a click-to-enlarge lightbox
- **No login button** anywhere on the public site
- **Git-based CMS with GitHub OAuth** via [Pages CMS](https://app.pagescms.org) (configured in `.pages.yml`)
- **Automatic mobile image compression & resizing** to responsive **WebP** (`800w` mobile + `1600w` desktop) during every GitHub Pages deploy

---

## 1. Preview Locally

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

---

## 2. Publish on GitHub Pages

1. Create a new GitHub repository (for example, `ALR-website`) and push these files to the `main` branch.
2. In your repository on GitHub, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` will automatically optimize photos to WebP and publish the site.

---

## 3. Connect `advancedlightingresource.com`

This repo already includes a `CNAME` file set to `advancedlightingresource.com`.

At your domain registrar (GoDaddy, Namecheap, Cloudflare, etc.), add these DNS records:

| Type | Name / Host | Value |
| --- | --- | --- |
| `A` | `@` | `185.199.108.153` |
| `A` | `@` | `185.199.109.153` |
| `A` | `@` | `185.199.110.153` |
| `A` | `@` | `185.199.111.153` |
| `CNAME` | `www` | `<your-github-username>.github.io` |

Back in GitHub (**Settings → Pages**), enter `advancedlightingresource.com` as the custom domain and check **Enforce HTTPS** once DNS finishes propagating.

---

## 4. Owner Photo Uploads (Pages CMS — GitHub OAuth)

Russell never needs to edit code or see a login button on the public website:

1. Create/use a free GitHub account for Russell and invite him as a collaborator on the repo (later you can transfer the entire repository to his GitHub account under **Settings → General → Transfer ownership**).
2. Russell bookmarks **[https://app.pagescms.org](https://app.pagescms.org)** and clicks **Sign in with GitHub**.
3. He selects the `ALR-website` repo → **Project Gallery**.
4. From there he can:
   - Upload photos from his laptop
   - Choose **Final Product (1 Photo)** or **Before & After (Side-by-Side, 2 Photos)**
   - Enter the title, category, location, and description
   - Uncheck **Show "Placeholder" Badge** or delete the sample placeholder entries
   - Click **Save** — GitHub Actions automatically compresses the photos to WebP and republishes the live site in ~1 minute.

---

## 5. Folder Structure

- `index.html` — Main public page
- `styles.css` — ALR brand colors, layout, and responsive styles
- `app.js` — Gallery rendering, filters, lightbox viewer, and responsive WebP support
- `content/projects.json` — All gallery entries (managed via Pages CMS)
- `assets/images/logo.jpg` — ALR logo
- `assets/images/projects/` — Original project photos (including uploaded `commercial-pole-lighting.jpg` and clearly labeled placeholder SVGs)
- `scripts/optimize-images.mjs` — Resizes/compresses photos to WebP for mobile & desktop
- `.pages.yml` — Pages CMS dashboard configuration
- `.github/workflows/deploy.yml` — Automatic image optimization + GitHub Pages deployment
- `CNAME` — Custom domain (`advancedlightingresource.com`)
