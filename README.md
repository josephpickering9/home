# Wall dashboard

I wanted to use an old iPad 3 running iOS 9.3.5 with Home Assistant, but it
couldn't run the Home Assistant website. This project is a lightweight version
that it can run.

![The dashboard on an iPad-sized screen, with a clock and weather above cards for lights, plugs, temperatures and speakers](docs/screenshot.png)

*Shown with sample data.*

It's built with Vue 2.7 and TypeScript, compiled to ES5, and served by Home
Assistant from `config/www/dashboard/`.

## Setup

Needs Node 22.12 or newer.

```sh
npm install
cp .env.example .env    # then fill it in
```

| Variable | Meaning |
|---|---|
| `VITE_HA_URL` | e.g. `http://192.168.1.10:8123`. Empty means "the host that served the page". |
| `VITE_HA_TOKEN` | Long-lived access token (below). |
| `DEPLOY_PATH` | e.g. `/Volumes/config/www/dashboard`. |

### Find your Home Assistant address

`<ha-ip>` in this README means the IP address of the machine running Home
Assistant, for example `192.168.1.10`. Don't copy the example; yours will
differ. To find it, either:

- in Home Assistant, open **Settings > System > Network**, or
- look for the Pi in your router's list of connected devices.

Check it by opening `http://<ha-ip>:8123` in a browser. Reserve the address for
the Pi in your router, so it doesn't change and leave the panel disconnected.

### Make a long-lived access token

1. Optional but recommended: under **Settings > People > Users**, add a
   non-administrator user for the panel and log in as them.
2. Click your user name at the bottom of the sidebar, then open **Security**.
3. Under **Long-lived access tokens**, choose **Create token**. Copy it into
   `.env` straight away; it is only shown once.

> **The token is readable by anyone who can reach Home Assistant.** It is
> compiled into the JavaScript, and HA serves everything under `/local/`
> without a login. Only do this if HA is reachable from your local network
> alone. With Nabu Casa remote access or a port forward, the token is
> downloadable from the internet by anyone who knows the path. A non-admin user
> limits the damage but can still control your devices. To revoke a token,
> delete it on the same Security page.

### Choose your cards

Edit [`src/dashboard.config.ts`](src/dashboard.config.ts). The entity IDs there
are mine; find yours under **Developer Tools > States**.

| Type | Use for | Extra options |
|---|---|---|
| `light` | lights (also switches) | |
| `climate` | thermostats and radiator valves | `step` |
| `sensor` | temperature, humidity, other readouts | `humidityEntity` |
| `button` | scenes, scripts, buttons, automations | |
| `media` | speakers and other media players | |

## Develop

```sh
npm run dev
```

Open <http://localhost:5173/local/dashboard/> in a modern browser. It talks to
your real Home Assistant, so taps do real things. The dev server serves ES
modules and **will not run on the iPad**; only the built output does.

## Build and deploy

1. Mount HA's config share. With the Samba add-on running, in Finder choose
   **Go > Connect to Server** and enter `smb://<ha-ip>/config`.
2. Create a `www` folder in it if there isn't one. **If you had to create it,
   restart Home Assistant once** so it starts serving `/local/`.
3. Run:

```sh
npm run build     # type-check, build, then fail if any output isn't ES5
npm run deploy    # copy dist/ to DEPLOY_PATH
```

Deploy never deletes anything, so old hashed files stay in
`dashboard/assets/`. You can clear them out now and then.

## Set up the iPad

1. In Safari, open `http://<ha-ip>:8123/local/dashboard/index.html`.
2. Tap **Share > Add to Home Screen**, then open it from the new icon.
3. Set **Settings > General > Auto-Lock** to **Never** and leave it on power.
4. Optional: turn on **Guided Access** (Settings > General > Accessibility) to
   keep the iPad on the dashboard.

After a deploy, the panel notices within five minutes and reloads itself. This
is needed because HA lets browsers cache `/local/` files for a long time.

## Debug on the iPad

1. iPad: **Settings > Safari > Advanced > Web Inspector**: on.
2. Mac: Safari **Settings > Advanced > Show features for web developers**.
3. Connect by USB and tap **Trust** on the iPad.
4. Open the page on the iPad, then on the Mac choose
   **Develop > (your iPad) > (the page)**.

Current versions of Safari may fail to attach to a device this old (the iPad is
missing from the menu, or the inspector is blank). If so, try an older Safari or
Mac, or [`ios-webkit-debug-proxy`](https://github.com/google/ios-webkit-debug-proxy).

Script errors also appear in a red bar at the top of the page.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| "Disconnected… Retrying" | HA is restarting, Wi-Fi is down, or `VITE_HA_URL` is wrong. |
| "rejected the access token" | Make a new token, rebuild and deploy. If HA has IP banning on, check `ip_bans.yaml`. |
| "VITE_HA_TOKEN was empty" | No `.env` when you built. |
| A card says "Not found" | The entity ID in the config doesn't exist. |
| 404 after first deploy | Restart HA (see above). |
| Old version won't go away | Remove the home screen icon, clear Safari's website data, add it again. |

Use plain `http` on your network. If HA only speaks `https`, iOS 9 may reject
its certificate.
