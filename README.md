# 2C Calculator

2C Trucking's trailer rate calculator: a Google Apps Script web app with a Google Sheets back end.
It prices a trailer trip from Manila Port (MICT), produces the client proposal and the internal cost
sheet as PDFs, saves proposals to Drive and a sheet, emails proposals, and exports CSVs.

## Files

| File | What it is |
|---|---|
| `Code.gs` | Server side: rate card, routing (Google Maps, trailer-only roads), tolls, masterlist, brokerages/clients/addresses, proposals, PDFs, email, settings, team sharing |
| `Index.html` | The web app page: calculator, proposals, dashboard, masterlist, brokerages & clients, driver rate matrix, diesel price, settings |
| `Logo.html` | The 2C Trucking logo (base64), pulled into the page |
| `Signature.html` | The CEO's signature image (base64) printed on client proposals |
| `RouteSeed.gs` | Starting data for the 2C Truck Route Database (routes, destination assignments, island barangays). Used once, to create the routing sheets |
| `PlacesData.html` | Philippine provinces, cities/municipalities and barangays (PSGC, gzipped + base64) for the address dropdowns |
| `appsscript.json` | Apps Script manifest: time zone, web app settings, OAuth scopes |

## Spreadsheets

Set in `Code.gs`:

- `SHEET_ID` – the **Proposals** spreadsheet (saved proposals, dispatch orders).
- `DRIVER_MATRIX_ID` – the **rates and brokerages** spreadsheet. Tabs are created on first use:
  Settings, Masterlist, Driver Rate Matrix, Weekly Diesel Price, Toll Rates (Class 3), Brokers,
  Clients, Client Addresses, Road Advisories, and the truck route database: Destination Index,
  Northbound Routes, Southbound Routes, Non-Expressway Routes, Prohibited Roads.

## 2C Truck Route Database

Coverage is mainland Luzon only (NCR, CAR, Regions I, II, III, IV-A and V), from Manila Port, for a 40-ft
container tractor-trailer (Class 3). Everything below is edited in the sheets; the app reads them every 5 minutes.

- **Destination Index**: one row per province, municipality and (where needed) barangay. Province rows
  (City/Municipality blank) set the *Operational Group* and *Province Display Sequence* of the Province dropdown,
  and the default route and coverage of their municipalities. Municipality rows override the province; barangay rows
  override the municipality. *Service Coverage Status*: Served, For Review (selectable, flagged on the cost sheet) or
  Not Served (hidden: island municipalities and barangays, places with no road access). Provinces not listed are not
  offered (Visayas, Mindanao, Batanes, Mindoro, Marinduque, Palawan, Romblon, Catanduanes, Masbate).
  *Assigned Route ID* is the fixed route; *Alternative Route IDs* add up to two more options. A Barangay cell in
  brackets is a district row: `(San Nicolas)` covers every barangay named "… (San Nicolas)" in that city (City of
  Manila's barangays carry their district). Manila: San Nicolas and Binondo use L01-MANILA-PORT (Delpan Bridge), Port
  Area and Intramuros L01-MANILA-DIRECT (no stops), Ermita, Malate, Paco, Santa Ana and Pandacan L01-MANILA-SOUTH; the
  rest of Manila L01-MANILA (Capulong, Tayuman).
- **Northbound / Southbound / Non-Expressway Routes**: one row per route. *Waypoint Sequence* lists the stops in
  order, separated by `>` (a place Google Maps can find, or `lat, lng`); stop 0 is Manila Port and the last stop is
  the delivery address. Legs between the *Expressway Entry* and *Exit* stops may use toll roads; every other leg is
  looked up toll-free, so Google cannot take the Skyway, NAIAX or another toll road there (`D` as the exit = toll
  roads allowed to the address). *Toll Segments (Class 3)* are what the toll is charged on, with names as in the
  toll sheet (`Expressway: Entry > Exit; …`). *Route Approval Status*: Approved, Proposed (usable, flagged on the
  cost sheet) or Suspended (not used; the destination is flagged for Operations review).
- **Prohibited Roads**: matched against Google's step descriptions (Skyway, NAIAX, Kennon Road, Olalia Road,
  Daang Pari, ferries). A route that uses one is flagged as non-compliant on the cost sheet.
- **Toll Rates (Class 3)**: Skyway Stage 3 and NAIAX rows, and the elevated-Skyway plazas, are removed once and ignored
  if added back. The at-grade SLEX is named `SLEX/MCX` (formerly `SLEX/Skyway/MCX`).
- Saved addresses outside the service area (Visayas, Mindanao, islands) stay in the Client Addresses sheet but are not
  offered in the calculator's Delivery address dropdown; the Brokerages & clients tab marks them.
- In the calculator the delivery address picks its assigned route automatically (option 1); options 2 and 3 can be
  chosen instead. The map, distance and tolls follow the chosen route.
- Run `testRouteDb` once from the Apps Script editor to create the sheets and check that every Route ID exists.
- Stops are best typed as their location on the road (`lat, lng`): a name such as "Karuhatan, Valenzuela City" or
  "SCTEX New Clark City Exit" can be placed by Google off the road the trailer is on, so the route drove to it and back
  or around a block. After each route is found, every stop is checked: when the road after it runs back along the road
  before it (0.3 km or more) or the route loops through it, the stop is replaced by the point where the detour started
  and the route is found again (kept only if it comes out shorter). The cost sheet names the stop to fix.
  Run `checkRouteStops` from the editor to list the stops Google can only place at a town or area.
- `checkRouteDetours` (run from the editor) finds every route on Google Maps to one place it serves and lists, in the
  **Route Check** tab, each stop that makes a loop or dead end and the location on the road to use instead. It stops
  itself before Apps Script's 6-minute limit and carries on the next time it is run. `applyRouteCheck` then writes those
  locations into the route sheets (rows with Apply = Yes, only where the stop still reads the same).

## How the rate is computed

1. **Rate card** (client-facing): basic rate (covers the first N km, per brokerage or standard) +
   variable (excess km × bracket ₱/km) + fuel surcharge (excess km × round-trip multiplier ÷ bracket
   km/L × diesel price above the benchmark).
2. **Trip cost** (internal): fuel, maintenance (fixed + per round-trip km), yard in/out (yard km × 2 ÷ yard km/L × diesel,
   plus the yard toll × 2; all in Settings), driver (matrix), tolls, other.
3. **Target net income**: the rate card is billed in full. When it would earn less than the target
   net income %, a **rate adjustment** tops it up to the target (folded into the basic rate on the
   client proposal, itemised on the internal sheet). No discount is given when it earns more.
4. VAT on top when the proposal is VAT.

## Deploying

1. In the Apps Script project, replace each file with the copy here (file names must match; add any that are
   missing, e.g. `RouteSeed.gs` with **+ → Script**).
   Keep `appsscript.json` as is (enable *Show "appsscript.json" manifest file in editor* in
   Project Settings to see it).
2. **Deploy → Manage deployments → Edit → New version → Deploy.**
3. The app runs as the person using it, so each team member needs edit access to both spreadsheets
   and the Drive folders: open the app as the owner, go to **Settings → Team**, list their Google
   accounts and press **Share with team**.

## One link for the team and the brokerages

The GitHub team page and the portal page both open the Execute-as-me deployment (`…Pojx_/exec`). Google does not say
who is using an Execute-as-me app, so:

- The owner, signed in to Google, gets the team app directly.
- 2C team members (Settings → Team) sign in with their email and a password. **Share with team** emails a temporary
  password to anyone on the list who has none yet; Settings → Team sign-ins shows who has signed in and resets a
  password. They choose their own password the first time and stay signed in on that device for 30 days
  (tab "Team Users" holds the salted password hashes). Every call from a signed-in team member goes through
  `teamCall(token, name, args)`, which runs it as that member (`TEAM_USER_`): proposals show them as preparer,
  and client emails go out from the owner's account with replies to the team member.
- Everyone else gets the brokerage sign-in. On a run-as-the-user deployment, only the owner (remembered in Script
  Properties as `owner_email`, else the owner of the rates spreadsheet) and the Google accounts on Settings → Team get
  the team app; any other Google account gets the brokerage view.
- The brokerage portal page adds `?portal=broker` to the app address, so it always shows the brokerage view, even in a
  browser signed in to the owner's Google account (use it to test a brokerage account) and even when a team sign-in is
  remembered on that device.
- Sign-in emails (team and brokerages) show the username (always the person's email address) and the temporary
  password in a box, and a button that opens the app; the long link is not printed (only the plain-text copy for mail
  apps without HTML carries it). The button goes straight to the app on Google (`…/exec`, brokerages `…/exec?portal=broker`,
  from Settings → Brokerage portal link), not to the GitHub pages: those stop at a "tap to open" screen on iPhones and
  in-app browsers, and don't load on networks that can't reach github.io.

## Proposal emails from the team member's own Gmail (2C Mailer)

The app runs as the owner, so on its own it can only send from the owner's account. `mailer/` is a second, small Apps
Script project, **2C Mailer**, that runs as the person using it and can only send email: team members' proposal emails
go out from their own Gmail through it, while the 2C sheets and Drive files stay private (team members need no access).

How it works: Send email in the app builds the message and the client PDF and keeps it as a one-time job (a private file
in the owner's Drive, under a random key, for 15 minutes) and opens the Mailer in a small window. The Mailer reads the
job from the app (`…/exec?mailjob=key`), sends it with `MailApp` as the person, and reports back
(`?mailjob_done=key`); the app then marks the proposal emailed, with "(from …)" in the Emailed column. If the window is
signed in to a different Google account than the team sign-in, the Mailer asks before sending from it. Without a Mailer
link in Settings, emails go out from the owner's account with replies to the team member, as before.

Set up once (owner):
1. script.google.com → **New project** "2C Mailer". Paste `mailer/Mailer.gs` as Code.gs, add an HTML file **MailerPage**
   with `mailer/MailerPage.html`, and replace its `appsscript.json` with `mailer/appsscript.json`
   (Project Settings → Show "appsscript.json"). Check `APP_URL` in Mailer.gs is the app's …/exec link.
2. **Deploy → New deployment → Web app**: Execute as **User accessing the web app**, Who has access **Anyone with
   Google account**. Copy the …/exec link.
3. In the 2C Calculator: **Settings → Team → 2C Mailer link**, paste it, Save settings.

The first time each person sends, Google asks them to allow 2C Mailer to send email as them (an unverified-app screen:
Advanced → Go to 2C Mailer). Gmail's limit is about 100 recipients a day per gmail.com account.

## App version and "What's new"

`APP_VERSION` and `RELEASE_NOTES` at the top of `Code.gs`. Raise the version with every release and add notes for the
team and for brokerages: each account sees only its own notes (footer → What's new). Open pages check the version every
10 minutes and when they come back into view, and offer **Update now** when a newer version is deployed.

## Brokerage portal

Brokerages add their own clients and delivery addresses, save the proposals they price (the server prices them again
from the same inputs and stores the full record), see only their own proposals under **Your proposals**, and make a
**New version** of one: the next save becomes `-R2`, `-R3`, … and marks the old one as replaced. They only ever get the
client-facing details; the team sees these proposals in Proposals, prepared by "… (brokerage portal)".

A second deployment of the same code lets a brokerage price trips for its own clients and download the client
proposal only (no internal cost sheet, settings, saved proposals or other brokerages):

1. **Deploy → New deployment → Web app**, *Execute as:* **Me**, *Who has access:* **Anyone**. Give that URL to brokerages.
2. In Settings, paste that URL into **Brokerage portal link** (it goes into the sign-in email).
3. In the team app, open **Brokerages & clients → Edit** a brokerage and, under **Brokerage portal users**, add the
   person's email. A temporary password is created, stored as a salted SHA-256 hash in the **Portal Users** tab, and
   emailed to them with the portal link (from the admin's own account). Reset password / Remove are there too.
4. The person opens the portal link, signs in with email + temporary password, and is asked to choose their own
   password. Sessions last 6 hours; 6 wrong passwords lock the email for 15 minutes. They can add their own clients and
   delivery addresses. The proposal uses the portal admin % and target net income % from Settings. Everything else the
   script offers (`teamOnly_()`) refuses calls from the portal.

## ERP API

Saved proposals are sent to 2C's ERP through its API: the app posts JSON to the address in **Settings → ERP API**, with the
ERP developer's key as `Authorization: Bearer <key>` (the key is kept in Script Properties as `erp_api_key`, never in the
sheet). New and changed proposals go every 10 minutes once **Turn on automatic sending** is pressed (a time trigger on
`erpSyncTimer`), or with **Send now**; deleted proposals are reported. What was last sent for each proposal is in the
**ERP Sync** tab of the Proposals spreadsheet, so a failed request is simply sent again on the next run.
`ERP-API.md` is the guide for the ERP developer: the request, every field, the expected answer, a sample and a suggested
MySQL table.

One-time setup: add these two scopes to `oauthScopes` in the project's `appsscript.json` (keep the rest of the file as it is),
then run `authorizeErp` once from the Apps Script editor and allow access:

```
"https://www.googleapis.com/auth/script.external_request",
"https://www.googleapis.com/auth/script.scriptapp"
```

## Metro Manila truck rules

`Code.gs` → *METRO MANILA TRUCK RULES*. Every Google route is checked against the MMDA truck ban:
EDSA (Magallanes–North Ave) is never used; the ban-hour roads (España/Quezon Ave, Recto, Quirino, P. Burgos–Aurora
Blvd, E. Rodriguez, South Superhighway/Nagtahan, Taft, Bonifacio Dr/Roxas Blvd/NAIA Rd, Rizal Ave, Reina
Regente/Abad Santos; 6–10 AM and 5–10 PM Mon–Sat) are flagged on the cost sheet, which says to travel outside the
ban hours. Metro Manila trips run on C-3: R-10 → Harbor Link (exit C-3 Road) → C-3 (Sgt. Rivera St, Araneta Ave),
then roads trucks may use (`C3_VIA`). Eastern cities (San Juan, Mandaluyong, Makati, Pasig, Marikina, Taguig, Pateros)
and Rizal go through San Marcelino St, the Port Area truck route, with no toll roads (`SAN_MARCELINO_VIA`).
Trailers never use the Skyway: when Google's route takes it, the Metro Manila part is looked up toll-free (southbound:
city streets from the NLEX Connector to Osmeña Highway, then SLEX). Skyway use right above Osmeña Highway / SLEX is
kept with a note, since the at-grade road below is the same distance. Makati CBD, Ortigas and BGC deliveries are flagged. Edit the lists there when MMDA rules change.

## Notes

- Route rules for trailers: southbound via P. Burgos, Ayala Blvd, San Marcelino, Quirino Ave and Osmeña Hwy at grade to
  SLEX (never C-3 or the NLEX Connector; Cavite via Roxas Blvd and CAVITEX); northbound via
  R-10 → Harbor Link (Karuhatan); Metro Manila via the Harbor Link (exit C-3 Road) and C-3; eastern cities and Rizal
  via San Marcelino St; Quezon City compares C-3 with the Mindanao Ave corridor (Metro Manila never uses the NLEX
  Connector or Osmeña); Malabon /
  Valenzuela / Caloocan via the Harbor Link (exit Karuhatan); EDSA (Magallanes–North Ave) is avoided.
- Address data: PSGC via github.com/bendlikeabamboo/barangay (MIT).

## App icon

`assets/favicon-192.png` (and the 512 / 32 px versions) is the 2C logo as a square icon. `Code.gs` points
`setFaviconUrl` at the raw GitHub URL of the 192 px file, so it shows in the browser tab and when the app
is added to a phone's home screen. If the repo moves, update `FAVICON_URL` in `Code.gs`.

## GitHub Pages: brokerage portal page

`portal/index.html` is the same installable shell for brokerages. It has no fixed app address: the sign-in email
links to `https://manuobueniii.github.io/2CRateCalculator/portal/#<portal deployment URL>` (built by `portalLink_()`
in `Code.gs` from Settings → Brokerage portal link). The page keeps that address on the device, so the installed
app and later visits open the portal without the link.

## GitHub Pages

`index.html` is an installable web-app shell for GitHub Pages (https://manuobueniii.github.io/2CRateCalculator/):
it shows the calculator inside the page (an iframe of the Apps Script web app, which `doGet` allows with
`setXFrameOptionsMode(ALLOWALL)`), with the 2C logo as the app icon, a manifest and a service worker so it can be
installed on phones and desktops. The calculator itself still runs on Google. On iPhone/iPad, Safari and in-app browsers (Messenger, Facebook…)
Google's sign-in does not work inside a frame (it answers "401 malformed"), so there the shell opens the calculator as
its own page instead; the installed home-screen app on iPhone goes straight to it. If the web app is redeployed under
a new URL, update `APP_URL` and the two links in `index.html`.
