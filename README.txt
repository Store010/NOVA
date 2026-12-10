NØVA (store) - installable web app (PWA)

Upload every file in this folder to the TOP LEVEL of a new public repo, not into a subfolder.
Then Settings -> Pages -> Deploy from a branch -> main -> / (root) -> Save.
The page appears at https://<your-user>.github.io/<repo>/ - open that on the phone and
use Chrome's menu -> "Add to Home screen" / "Install app".

Open it once online so the service worker can cache everything; after that it opens and
works with no connection.

This app has its own install id and its own cache namespace (pwa-nova-store-*), so it can sit
next to the other apps on the same account without clashing.

Social preview: the file og-image.png in this folder is the picture shown when the link is
shared (WhatsApp / Facebook / Twitter). Its address is written in index.html as
https://zeyadtests.github.io/NOVA/og-image.png - if you rename the repo, edit that line
(and og:url next to it) or the preview picture will stop loading.
