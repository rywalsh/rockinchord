<img src="./RockinChord%20Guitar%20Emblem.png" alt="RockinChord.com" width="640">

# RockinChord

A browser-based SongPro/ChordPro chord sheet editor. Edit the source and preview the formatted chart side by side, switch templates, and print or save the chart as a PDF.

The interface follows the RockinChord style guide in `src/style-guide.md` and uses the supplied logo image. The printable chart remains light and uses the selected section color scheme.

## Getting started

Requires Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Run `npm test` for the test suite and `npm run build` to create the production site.

## Deployment

Run `npm run build` and upload the contents of `dist/` to your site's public directory or a subdirectory. The app is static: Node is only needed to build it, not to host it. It does not currently require PHP or MySQL. Drafts are stored in the browser on the current device; export a `.songpro` file to keep a portable backup or move it to another device. Browser data can be cleared, so it is not a substitute for a backup.

The Terms of Use and Privacy Policy pages are built from `src/terms-of-use.md` and `src/privacy-policy.md`. Upload the `terms/` and `privacy/` directories from `dist/` as well; the host must serve directory index files and redirect directory URLs to their trailing-slash form.

The default song appears when there is no existing browser draft. An existing draft is preserved rather than replaced when the default changes. Use **Load example** to replace the current draft with the default song; export the draft first if you want to keep it.

### GitHub Actions deployment

The [deployment workflow](.github/workflows/deploy.yml) tests and builds on pushes to `main` and can also be started manually from the **Actions** tab. It uploads `dist/` over SSH using `rsync`; the server must have SSH and `rsync` enabled, and the destination directory must already exist and be writable. Files with matching names are overwritten. Other server files are not deleted, so older hashed assets may accumulate.

Add these repository secrets under **Settings > Secrets and variables > Actions** before pushing the workflow or running it:

| Secret | Value |
| --- | --- |
| `DEPLOY_HOST` | SSH hostname or IPv4 address, without a port |
| `DEPLOY_PORT` | SSH port number, for example `22` |
| `DEPLOY_USER` | SSH account name |
| `DEPLOY_PATH` | Absolute destination directory, for example `/home/username/public_html` |
| `DEPLOY_SSH_KEY` | Complete private SSH key for the deployment account |
| `DEPLOY_KNOWN_HOSTS` | Verified SSH `known_hosts` entry for the server |
| `VITE_GTM_ID` | Optional Google Tag Manager ID; analytics is disabled if omitted |

For safe shell handling, the hostname may contain only letters, digits, dots, and hyphens; the user name only letters, digits, underscores, and hyphens; and the absolute path only letters, digits, underscores, hyphens, dots, and slashes, without `.` or `..` path components. The root directory is not accepted. Use a dedicated deployment directory and account with only the access needed for the site.

Generate a dedicated SSH key and authorize its **public** key on the server. Store the complete **private** key only in `DEPLOY_SSH_KEY`; unattended deployment requires a key without a passphrase. For example, choose a new filename and run `ssh-keygen -t ed25519 -f ~/.ssh/rockinchord_deploy`; do not overwrite an existing key.

Obtain a `known_hosts` entry and inspect its fingerprint, replacing `PORT` and `HOST` with the server's values:

```sh
ssh-keyscan -p PORT HOST > ~/.ssh/rockinchord_known_hosts
ssh-keygen -lf ~/.ssh/rockinchord_known_hosts
```

Independently verify each key's fingerprint with the hosting provider and copy only verified entries into `DEPLOY_KNOWN_HOSTS`. Do not trust an unverified scan: the workflow checks the host key strictly and fails if it changes.

Forks must configure their own secrets or disable the workflow. A missing deployment secret fails the deployment; a missing `VITE_GTM_ID` produces a build without analytics. As with all Vite configuration, the analytics ID is public in the built site even when supplied as a secret.

## Analytics

Analytics is disabled unless `VITE_GTM_ID` is set when running Vite. To enable it for production builds, copy `.env.example` to `.env.production.local`, set `VITE_GTM_ID` to your Google Tag Manager container ID (for example, `GTM-XXXXXXX`), and run `npm run build`. The local file is ignored by Git. Alternatively, set `VITE_GTM_ID` in the build environment. Changes require rebuilding the site. To enable analytics during development, use `.env.local` instead and restart the dev server.

Vite embeds this ID in the public site; it is not a secret. Configure and publish the desired tags and triggers in the container—loading it alone does not configure an analytics property. When enabled, analytics runs by default unless the visitor turns it off in **Analytics settings** in the footer. The choice is stored in browser local storage; turning analytics off reloads the page if necessary to stop running tags. Existing analytics cookies are not automatically deleted. If browser storage cannot be read, analytics does not load.

Review the privacy policy, configured tags, and applicable consent requirements before deployment. Do not send private chart contents to analytics.

## Source format

Choose **SongPro** or **ChordPro** above the source editor. Switching formats converts the source text, and the converted draft and selection are saved on this device. Importing a file selects its format without converting it.

In SongPro, use `@title=...`, `@artist=...`, `@key=...`, `@tempo=...`, and `@time=...` for metadata, and `# Verse 1` or `# Chorus` for section headings. Lines beginning with `//` are source comments. A line such as `| [Bbm] | [Ebm] [Fm] |` shows chords and bar lines together.

In ChordPro, use `{title: ...}`, `{artist: ...}`, `{key: ...}`, `{tempo: ...}`, and `{time: ...}` for metadata. Sections can use `{start_of_verse}` / `{end_of_verse}`, `{start_of_chorus}` / `{end_of_chorus}`, `{start_of_bridge}` / `{end_of_bridge}`, or `{start_of_section: Name}` / `{end_of_section}`. Short forms like `{soc}` / `{eoc}` and `{sov}` / `{eov}` work too. `{comment: ...}` adds a performance note; lines beginning with `#` are comments.

Both formats place chords in square brackets immediately before the syllable they belong to, such as `[G]Amazing [D]grace`. Common ChordPro metadata, section, comment, chorus-recall, tab, and grid directives are supported; brace directives also work in SongPro mode. Conversion retains brace directives where needed to preserve section boundaries, chorus recall, tab, grids, and other features without a SongPro equivalent. ChordPro tab and grids are shown as written. Unsupported directives and SongPro attributes are reported and remain in the source. If a line cannot be converted safely, the editor explains the issue and leaves the source unchanged. Comments and parenthetical lyrics are styled as notes using a readable version of the section accent color.

Import accepts `.chordpro`, `.chopro`, `.cho`, `.pro`, `.songpro`, and plain-text files. Recognized extensions select their corresponding format; `.txt` keeps the current selection. **Export source** downloads the current text with the selected format's extension. **Download PDF** creates an image-based PDF locally in your browser, named for the title and artist. **Print / PDF** opens the browser's print dialog and suggests the song title and artist as the document name; actual filename behavior depends on your browser. For printing, enable background graphics and use the default page margins.

## Transposition

Use the preview controls to move up or down by half steps or select a target key. Selecting a key requires a recognized major or minor `@key=...` or `{key: ...}` in the source; half-step controls work without one. The key selector preserves the song's major/minor mode. Chord roots and slash bass notes are transposed, while the source and exported source file remain unchanged. ChordPro tab and grids and unrecognized chord symbols are not transposed and produce a warning. Reset returns the preview and PDF to the original key.

## Sheet colors

Open **Edit colors** beside the preview (or in the preview tab on mobile) to choose a preset and adjust the accent and fill using a color picker or six-digit hex code. Each distinct section name has its own colors; repeated sections with the same name share them. Presets assign colors in section order, and you can adjust individual sections afterward. Save a named scheme to reuse it; schemes and the current color choices are stored in the browser on this device, separately from the exported source file. Color fills also appear in print/PDF output when background graphics are enabled.

## Chart typography

Use **Chart typography** above the preview to select a font and set lyric and chord sizes independently in points. The default is Verdana, 10 pt lyrics, and 8 pt chords; existing saved settings are preserved. Changes apply to the preview and PDF, including chord-bar lines; tablature and ChordPro grids retain their fixed-width formatting. Settings are saved in this browser on this device, not in the exported source. Fonts other than JetBrains Mono use fonts installed on your device, with fallbacks if unavailable.

## Bugs, features, and contributions

Please use [GitHub Issues](https://github.com/rywalsh/rockinchord/issues) to report bugs or suggest features. For bugs, include steps to reproduce, what you expected, what happened, and your browser and device. Avoid posting private song lyrics or other sensitive information.

Contributions are welcome. For substantial changes, open an issue first to discuss the approach. Run `npm test` and `npm run build` before submitting a pull request.

## License and branding

The source code and documentation are available under the [MIT License](./LICENSE), except for the logo image. The RockinChord name and logo are reserved; the MIT license does not grant rights to use the logo or RockinChord trademarks. The hosted site's [Terms of Use](https://rockinchord.com/terms) apply to the hosted service and do not limit the rights granted by the software license.
