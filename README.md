# Detreats website

Static site (HTML, CSS, JavaScript). No install or build step.

## Publish with GitHub Pages
1. Create a **Public** repository, e.g. `detreats`.
2. Click **uploading an existing file** and drag in the **contents** of this folder (including `assets`). Commit.
3. Go to **Settings > Pages**, choose **Deploy from a branch**, **main**, **/ (root)**, then **Save**.
4. After a few minutes the site is at `https://USERNAME.github.io/detreats/`.

## Editing
- `index.html` is the opening tray page; `shop.html` is the full menu. Both share one cart.
- WhatsApp number and prices: `products.js`.
- Also in `shop.html` and `index.html`: the WhatsApp number (footer, partnership button) and the 22k Melted Cheesecake price.
- Photos: replace files in `assets/` using the same names.

## Link previews
Once online, change `og:image` in `index.html` to the full URL of `assets/og.jpg`.
