# Master Auto Components – redesigned React website

A separate React and Vite redesign (original project remains unchanged). The homepage includes a manual showcase, manufacturing highlights and category-filtered catalogue links. Design and assets are specific to Master Auto Components.

A React and Vite website built from the 42-page Master Auto Components company presentation. React Router handles navigation. The site is static and can be hosted on Firebase Hosting.

## Run the website

1. Install Node.js 22.12 or later.
2. Open a terminal in this folder and run `npm ci`.
3. Run `npm run dev` and open the URL printed by Vite.
4. Run `npm run build` to generate `dist/`. Run `npm run preview` to check that build locally.

## Where to edit content

| File or directory            | What to edit                                                                  |
| ---------------------------- | ----------------------------------------------------------------------------- |
| `data/global.json`           | Brand, logo, header action, fallback image, breadcrumbs and common labels     |
| `data/navigation.json`       | Shared menu links and their order                                             |
| `data/footer.json`           | Shared contact details, groups and links                                      |
| `data/pages/`                | Page routes, metadata, heroes, text and sections                              |
| `data/products/index.json`   | Categories, collection filenames, listing controls and page size              |
| `data/products/collections/` | Product entries                                                               |
| `public/assets/images/`      | Image files organised by use                                                  |
| `src/components.jsx`         | Shared header, footer, hero, breadcrumb, button, image and section components |
| `src/Catalog.jsx`            | Catalogue listing and detail pages                                            |
| `src/index.css`              | Shared visual styles and responsive layouts                                   |

Every page uses the same header and footer components. Use the JSON files for routine changes. Rebuild and redeploy after editing JSON or adding media.

## Show and hide content

Set `"status": 1` to show a page, section, card, rich text block, image, button, menu item, category, collection or product. Set it to `0` to hide it. An optional object without an explicit status is hidden. Plain fields such as the name or title are controlled by the status of the object containing them. A disabled page also disappears from shared navigation and generated sitemap. Disabling the Products page disables its detail routes.

Sections support standard content, `"layout": "split"` for text and image, and `"layout": "catalog"` for the interactive catalogue. Set `tone` to `muted` or `dark` for alternate section backgrounds. Use `items` for cards, `buttons` for calls to action and `copy` for formatted text.

Rich text is stored as `{"status":1,"html":"<p>Text with <strong>emphasis</strong> and <a href=\"/contact\">a link</a>.</p>"}`. Supported markup includes paragraphs, bold, italic, underline, lists and links. Scripts, event handlers and unsafe link protocols are removed.

## Add a new page

Copy an existing page JSON file in `data/pages/`. Give it a unique lowercase `path` such as `/capabilities` and update its `label`, `seo`, `hero` and `sections`. Use URL-safe letters, digits and hyphens. To add the page to the menu, add `{"status":1,"label":"Capabilities","href":"/capabilities"}` to `data/navigation.json`. The route is discovered automatically.

## Add a product or photo

1. Add a copy of a product entry to the relevant collection's `items` array. Set a unique URL-safe `id`, `name`, `category`, `order` and `status`. Use the matching category ID from `index.json`.
2. Fill in the `code`, `description`, `images`, `specifications` and `features` as available. A specification uses `{"status":1,"label":"Material","value":"Your verified material"}`. A feature uses `{"status":1,"text":"Your verified feature"}`.
3. Copy media into the appropriate folder under `public/assets/images/`. Set an image entry such as `{"status":1,"folder":"products","file":"part.webp","alt":"Description of the part"}`. Filenames are case-sensitive on Hosting. WebP is recommended. Optional responsive variants are a `variants` list of active objects with `file` and intrinsic `width`, plus a `sizes` string on the parent image.
4. Add a collection by creating a JSON file under `data/products/collections/` and registering its filename in `data/products/index.json`.

Product codes and part-specific measurements are blank where the presentation did not provide them. The PDF's unlabelled product photos are grouped into named catalogue families. The enquiry buttons open the published phone or email contact.

## Deploy with Firebase Hosting

1. Create or select a Firebase project and enable Hosting.
2. Install the Firebase CLI with `npm install -g firebase-tools` and run `firebase login`.
3. Copy `.firebaserc.example` to `.firebaserc` and replace `your-firebase-project-id` with the actual project ID.
4. For a custom domain, set `siteUrl` in `data/global.json` to the public HTTPS origin. Otherwise the build uses the configured project's `.web.app` origin. The sitemap contains visible page and product routes after an origin is available.
5. Run `deploy.bat` on Windows. It checks tools and Firebase access, installs locked dependencies, builds, and deploys Hosting. On other systems, run `npm ci`, `npm run build`, then `firebase deploy --only hosting --project default`.

`firebase.json` sets the published directory to `dist`, serves generated metadata for known pretty URLs and rewrites remaining paths to the React application. The sitemap, robots file and route metadata are generated on each build. `firebase.json` supplies the authoritative Hosting ignore rules.

## Replace the dummy image links

The new design uses labelled placeholder image URLs in the JSON content so photographs can be changed without editing React code. The existing brand logo is retained. You can use a hosted HTTPS image URL or a local public image path. For example:

```json
{
  "status": 1,
  "url": "https://placehold.co/800x600/png?text=Product",
  "alt": "Product photograph"
}
```

Replace the `url` with your own image URL, or save your photograph under `public/assets/images/` and set `url` to the corresponding `/assets/images/... ` path. Change `alt` to describe the actual photograph. Local folder/file image entries remain supported. All homepage, page banner, manufacturing, industry and product-gallery links are editable in `data/pages/` and `data/products/collections/`. If an external placeholder fails to load, the site displays a labelled fallback panel. Rebuild after editing.

The responsive layout adapts to mobile (including 320px widths), tablets, laptops, desktops and landscape screens. Test on your actual devices before deployment.
