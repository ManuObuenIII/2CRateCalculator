// ===================== SETTINGS =====================
// 2C Trucking: Trailer Rate Calculator (trailers only)
var SHEET_ID = '1Ib0Kwa0t60TlAoAfGn2OBUKo_qh5q1lBCWcn6HphBqs';
var SHEET_NAME = 'Proposals';   // falls back to the first tab if this name doesn't exist
var TRUCK_TYPE = 'Trailer';

// Every trip starts here. Used for the Google Maps distance and shown on the proposal.
// If Maps picks the wrong spot, replace it with a fuller address; the proposal shows ORIGIN_LABEL.
var ORIGIN = 'Manila Port, Manila, Philippines';
var ORIGIN_LABEL = 'Manila Port';

// ---------- App version and "What's new" ----------
// Raise APP_VERSION with every release. Open pages check it every few minutes and offer "Update now" when it changes.
// Each release has notes for the 2C team and for brokerages; each account sees only its own.
var APP_VERSION = '2026.12.22';
var RELEASE_NOTES = [
  { v: '2026.12.22', date: '2026-12-22',
    team: ['Trailers never use EDSA: routes now stay off all of EDSA (Monumento to Balintawak and the Pasay end too), not only Magallanes to North Ave. Set EDSA_NEVER = false in Code.gs to allow the stretches outside the MMDA ban again.',
           'Route sheets: western Tondo (Barangays 1 to 146) goes over Delpan Bridge (L01-MANILA-PORT); Obando uses the Karuhatan exit; the Novaliches and Fairview route (N02-MINDANAO) now stops at Mindanao Ave corner Quirino Highway.'],
    broker: ['Routes stay off EDSA completely, and trips to Tondo and Obando follow shorter routes.'] },
  { v: '2026.12.21', date: '2026-12-21',
    team: ['City of Manila: San Nicolas and Binondo go straight from the port over Delpan Bridge (route L01-MANILA-PORT) instead of around through Capulong and Tayuman; Ermita, Malate, Paco, Santa Ana and Pandacan use the south route (P. Burgos, Ayala Blvd, San Marcelino); Port Area and Intramuros go direct.',
           'The Destination Index can now set a route for a whole Manila district: put the district in brackets in the Barangay column, e.g. (San Nicolas).'],
    broker: ['Trips to San Nicolas, Binondo and southern Manila follow shorter routes.'] },
  { v: '2026.12.11.3', date: '2026-12-11',
    team: ['New check for the route sheets: checkRouteDetours (run from the Apps Script editor) tests every route and lists stops that cause loops or dead ends in a Route Check tab; applyRouteCheck puts the corrected locations into the route sheets.'],
    broker: [] },
  { v: '2026.12.11.2', date: '2026-12-11',
    team: ['Routes no longer loop around a block or drive to a stop and back (seen at Karuhatan, Navotas and New Clark City): the trailer passes the stop on the road it is already on. The cost sheet names the stop so it can be fixed in the route sheet.'],
    broker: ['Some routes are shorter: loops and dead ends at route stops are taken out.'] },
  { v: '2026.12.11', date: '2026-12-11',
    team: ['Adjust to current rates works again: it re-prices every current proposal (it stopped before any proposal had a revision or a dispatch order).',
           'An opened proposal shows its current status, validity and email log.'],
    broker: [] },
  { v: '2026.12.05', date: '2026-12-05',
    team: ['Proposal emails now go out from your own Gmail: a small 2C Mailer window opens when you press Send email (the first time, allow it to send email as you).',
           'The Emailed record on a proposal shows who sent it.'],
    broker: [] },
  { v: '2026.12.02', date: '2026-12-02',
    team: ['Route N03-BAMBAN (Capas, Bamban): leaves SCTEX at the New Clark City exit and no longer drives into New Clark City and back.',
           'If a route\'s exit stop would send the trailer off the road and back, it is skipped and the cost sheet says which stop to fix.'],
    broker: ['Trips to Capas and Bamban, Tarlac follow the shorter route from the SCTEX New Clark City exit.'] },
  { v: '2026.11.30.4', date: '2026-11-30',
    team: ['ERP API: saved proposals are sent to the ERP every 10 minutes (Settings → ERP API).',
           'Settings saved twice in the sheet now save correctly.'],
    broker: [] },
  { v: '2026.11.30.3', date: '2026-11-30',
    team: ['The button in sign-in emails now opens the app directly (brokerages: straight to the portal sign-in), on any phone or computer.'],
    broker: ['The button in your sign-in email now opens the portal sign-in directly.'] },
  { v: '2026.11.30.2', date: '2026-11-30',
    team: ['The brokerage portal link always opens the brokerage view, even on your own computer: use it to test a brokerage account.',
           'Only the owner and the Google accounts on Settings → Team get the team app; everyone else gets the brokerage sign-in.',
           'The "Source code" link is gone from the app pages.',
           'Sign-in emails (team and brokerages) show the username and password in a box and a button to open the app, instead of the long link.'],
    broker: ['Sign-in emails show your username and password and a button to open the portal.'] },
  { v: '2026.11.30', date: '2026-11-30',
    team: ['Version number at the bottom of the app; you are told when a new version is out, with what changed.',
           'Brokerages can now save their proposals and make updated versions; they appear in Proposals as "brokerage portal".'],
    broker: ['Save your proposals and find them under "Your proposals".',
             'Make an updated version of a saved proposal: it gets the next version number (for example -R2) and replaces the old one.',
             'Version number at the bottom of the portal; you are told when a new version is out.'] },
  { v: '2026.11.29', date: '2026-11-29',
    team: ['One app link for everyone: team members sign in with their email and password (Settings → Team).',
           'Skyway and NAIAX removed from tolls; SLEX is now "SLEX/MCX" (at grade).',
           'Southbound trips go through San Marcelino and Osmeña Highway at grade, never C-3 or the NLEX Connector.',
           'Visayas and Mindanao addresses are no longer offered in the calculator.'],
    broker: ['Delivery addresses: mainland Luzon only, with provinces grouped by trucking route.'] },
  { v: '2026.11.26', date: '2026-11-26',
    team: ['Truck route database: each municipality has a fixed route (Destination Index and the route sheets).',
           'Province dropdown grouped by trucking corridor; island and no-road destinations removed.',
           'Nueva Ecija and Region II via SCTEX exit Tarlac and CLLEX. Trailers never use the Skyway.'],
    broker: ['Add your own clients and delivery addresses from the calculator.'] }
];
// Called by the page: the current version and the notes for this kind of account (team or brokerage)
function getAppInfo(audience) {
  var broker = brokerMode_() || audience === 'broker';
  var teamLink = '';
  try { teamLink = String(settings_().team_app_url || '').trim(); } catch (e) { /* fine */ }
  return {
    version: APP_VERSION,
    audience: broker ? 'broker' : 'team',
    link: broker ? PORTAL_PAGE : (teamLink || TEAM_APP_URL_DEFAULT),   // where "Update now" and Sign out reopen the app
    notes: RELEASE_NOTES.map(function (n) { return { v: n.v, date: n.date, items: (broker ? n.broker : n.team) || [] }; })
      .filter(function (n) { return n.items.length; })
  };
}

// Browser-tab / home-screen icon for the web app: the 2C logo as a square PNG, served from the GitHub repo.
// Apps Script needs a public PNG/ICO URL for this (data: URLs are not accepted).
var FAVICON_URL = 'https://manuobueniii.github.io/2CRateCalculator/assets/favicon-192.png';   // the app pages' copy (no link to the code)
// The brokerage portal page on GitHub Pages (installable on phones). The portal deployment's own address is
// added after the # so the page knows which Apps Script app to open: <PORTAL_PAGE>#<portal_url from Settings>.
var PORTAL_PAGE = 'https://manuobueniii.github.io/2CRateCalculator/portal/';
// The portal deployment's address. Settings → Brokerage portal link overrides it when set.
var PORTAL_URL_DEFAULT = 'https://script.google.com/macros/s/AKfycbwayUIlMOZnLgQ7H-FiThryPfalQtvMfg-D3LUywyMduXx1y00i7pXtSf1e4goPojx_/exec';
// What the sign-in email buttons open: the app itself on Google (script.google.com), which opens on every phone,
// computer and mail app. The GitHub pages are only the installable shells; on iPhones, in-app browsers and networks
// that can't reach github.io they stop at a "tap to open" screen or don't load.
function appDirectUrl_(portal) {
  var url = String(settings_().portal_url || '').trim() || PORTAL_URL_DEFAULT;
  if (!/^https:\/\/script\.google\.com\//.test(url)) return portal ? portalLink_() : (String(settings_().team_app_url || '').trim() || TEAM_APP_URL_DEFAULT);
  url = url.replace(/[?#].*$/, '');
  return portal ? url + '?portal=broker' : url;
}
function portalLink_() {
  var url = String(settings_().portal_url || '').trim() || PORTAL_URL_DEFAULT;
  return url ? PORTAL_PAGE + '#' + url : '';
}

// Trailers don't take the car route. Southbound trips go P. Burgos, Ayala Blvd, San Marcelino, Quirino Ave and
// Osmeña Highway at grade to SLEX: never north through C-3 or the NLEX Connector, never the Skyway. These stops are
// looked up toll-free; tolls are allowed only after Osmeña Highway. (Used when a destination has no route in the
// route sheets; those have their own S01–S03 routes.) Northbound trips use Harbor Link to NLEX.
var SOUTHBOUND_VIA = ['Padre Burgos Avenue, Ermita, Manila, Metro Manila', 'Ayala Boulevard, Ermita, Manila, Metro Manila',
                      'San Marcelino Street, Ermita, Manila, Metro Manila', 'Osmeña Highway corner Quirino Avenue, Manila, Metro Manila'];
var SOUTHBOUND_VIA_LABEL = 'San Marcelino, Quirino Ave and Osmeña Highway at grade, then SLEX';
// Northbound trips take R-10 to Karuhatan (Harbor Link), then NLEX. Never through Osmeña.
var NORTHBOUND_VIA = ['Radial Road 10, Navotas, Metro Manila', 'Karuhatan, Valenzuela City, Metro Manila'];
var NORTHBOUND_VIA_LABEL = 'R-10 and Harbor Link to NLEX (Karuhatan)';

// Pasig area (Pasig and the cities around it: Marikina, Quezon City, San Juan, Mandaluyong, Makati, Taguig,
// Pateros, plus all of Rizal province): the C-3 route, or the Mindanao Avenue corridor.
// Metro Manila trips run on C-3: R-10 to the Harbor Link, exit at C-3 Road, then C-3 (Sgt. Rivera St, Araneta Ave).
// (Fallback only: destinations in the Destination Index use their own route.) The app sends the one picked in the
// toll suggestions; 'auto' tries both and takes the shorter.
var C3_VIA = ['Radial Road 10, Navotas, Metro Manila', 'C-3 Road, Caloocan, Metro Manila',
              'Sergeant Rivera Street, Quezon City, Metro Manila', 'Gregorio Araneta Avenue, Quezon City, Metro Manila'];
var C3_LABEL = 'R-10, Harbor Link (exit C-3 Road) and C-3 (Sgt. Rivera St, Araneta Ave)';
// Eastern Metro Manila (San Juan, Mandaluyong, Makati, Pasig, Marikina, Taguig, Pateros) and Rizal: the Port Area
// truck route through San Marcelino St (Ayala Blvd → San Marcelino → Quirino Ave), then roads trucks may use. No toll roads.
var SAN_MARCELINO_VIA = ['San Marcelino Street, Ermita, Manila, Metro Manila'];
var SAN_MARCELINO_LABEL = 'San Marcelino St (Port Area truck route)';
// tollFree: trailers never use the Skyway. Legs from stop number `from` on (0 = Manila Port, 1 = the first via
// point, …) are looked up toll-free, which keeps Google off the Skyway: always for San Marcelino (no toll roads),
// otherwise only when Google's route used the Skyway.
var PASIG_CORRIDORS = {
  sanmarcelino: {
    via: SAN_MARCELINO_VIA,
    label: SAN_MARCELINO_LABEL,
    tollFree: { from: 0, always: true }
  },
  c3: {
    via: C3_VIA,
    label: C3_LABEL,
    tollFree: { from: 2 }   // after the Harbor Link exit at C-3 Road
  },
  mindanao: {
    via: NORTHBOUND_VIA.concat(['Mindanao Avenue corner Congressional Avenue, Quezon City, Metro Manila',
          'C-5 Road, Libis, Quezon City, Metro Manila']),
    label: 'R-10, Harbor Link, NLEX, Mindanao Avenue and C-5',
    tollFree: { from: 3 }   // after NLEX at Mindanao Ave
  },
  // Malabon, Valenzuela and Caloocan: R-10 to the Harbor Link, exit at Karuhatan, then city streets
  harbor: {
    via: NORTHBOUND_VIA,
    label: 'R-10 and Harbor Link (exit Karuhatan)',
    tollFree: { from: 2 }   // after the Harbor Link exit at Karuhatan
  }
};
// Southbound, when Google's route used the Skyway: toll-free city streets to Osmeña Highway at Quirino Ave,
// then on to SLEX.
var SOUTH_ATGRADE_JOIN = 'Osmeña Highway corner Quirino Avenue, Manila, Metro Manila';
var SOUTH_ATGRADE_LABEL = 'city streets to Osmeña Highway, then SLEX';
// The Skyway runs right above Osmeña Highway and SLEX from Quirino Ave to Alabang. A route that is on the Skyway
// only inside this box is the same distance as the at-grade road below it, so it is kept (with a note).
var SKYWAY_ATGRADE_BOX = { south: 14.400, north: 14.578, west: 120.995, east: 121.060 };
var PASIG_AUTO_CORRIDORS = ['c3', 'mindanao'];   // what 'auto' compares (Quezon City)

// ---------- METRO MANILA TRUCK RULES (MMDA truck ban) ----------
// Every route is checked against these. Check MMDA advisories for changes and edit here.
// 1. EDSA: Magallanes to North Ave is closed to trucks over 4,500 kg all day (EDSA_BAN_BOX below). 2C runs trailers, so with
//    EDSA_NEVER no part of EDSA is used at all.
// 2. Ban-hour roads: closed to trucks during TRUCK_BAN_HOURS. Metro Manila trips run on C-3 (C3_VIA above), eastern
//    cities and Rizal through San Marcelino St (SAN_MARCELINO_VIA); when a route uses one of these roads, the cost
//    sheet says to travel outside those hours.
// 3. Business districts with their own delivery windows: flagged when the destination is inside.
// 4. Skyway: trailers do not use it (Stage 3 included). See tollFree above and getTruckRoute_.
// [name, regex on Google's step text, [south, west, north, east] box the stretch lies in]
var TRUCK_BAN_HOURS = '6–10 AM and 5–10 PM, Monday to Saturday (not Sundays or holidays)';
var TRUCK_WINDOW_DETOUR_MAX = 1.25;
var TRUCK_WINDOW_ROADS = [
  ['España Blvd / Quezon Ave (Echague St to West/South Ave)', /Espa[ñn]a|Quezon Ave/i, [14.598, 120.983, 14.646, 121.036]],
  ['C.M. Recto Ave (Legarda St to Del Pan St)', /Recto/i, [14.596, 120.963, 14.607, 120.993]],
  ['President Quirino Ave (South Superhighway to Roxas Blvd)', /Quirino/i, [14.565, 120.978, 14.585, 121.005]],
  ['P. Burgos / Ayala Blvd / Legarda / Magsaysay Blvd / Aurora Blvd (Roxas Blvd to Boston St)', /Burgos|Ayala B|Legarda|Magsaysay|Aurora B/i, [14.578, 120.974, 14.628, 121.060]],
  ['E. Rodriguez Ave / Bonifacio Ave (Welcome Rotonda to Shoe Ave)', /E\.? ?Rodriguez|(?<!A\. )Bonifacio Ave/i, [14.605, 121.000, 14.640, 121.105]],
  ['South Superhighway / Nagtahan Bridge / A. Mendoza St (EDSA to Dimasalang)', /South Super|Osme[ñn]a|Nagtahan|Mendoza/i, [14.538, 120.990, 14.612, 121.022]],
  ['Taft Ave / Quirino Ave incl. MacArthur, Quezon and Jones bridges (Redemptorist to Lawton)', /Taft|Mac ?Arthur|Quezon Bridge|Jones Bridge/i, [14.530, 120.975, 14.598, 121.000]],
  ['Bonifacio Drive / Roxas Blvd / NAIA Road', /Bonifacio Dr|Roxas B|NAIA R/i, [14.505, 120.965, 14.600, 121.010]],
  ['Rizal Ave / Rizal Ave Extension (Carriedo St to Monumento)', /Rizal Ave/i, [14.598, 120.978, 14.658, 120.990]],
  ['Reina Regente St / Abad Santos Ave (Reina Regente Bridge to Rizal Ave Ext)', /Reina Regente|Abad Santos/i, [14.598, 120.972, 14.625, 120.985]]
];
var TRUCK_DISTRICTS = [
  ['Makati CBD', 'trucks are not allowed from 6 AM to 10 PM; deliver at night', [14.548, 121.012, 14.566, 121.035]],
  ['Ortigas Center', 'truck ban hours apply; deliver outside ' + TRUCK_BAN_HOURS, [14.580, 121.053, 14.592, 121.066]],
  ['Bonifacio Global City', 'truck ban hours apply; deliver outside ' + TRUCK_BAN_HOURS, [14.540, 121.040, 14.560, 121.058]]
];

// Trucks are banned from EDSA between Magallanes (Makati) and North Avenue (Quezon City).
// Each Google route is checked for EDSA inside this stretch. If it uses it, the shortest alternative
// off EDSA is taken; failing that, the route is sent through a truck road for that direction.
var EDSA_BAN_BOX = { south: 14.530, north: 14.662, west: 121.010, east: 121.065 };
// 2C's trucks are trailers: true = no part of EDSA is used (Monumento–Balintawak and the Pasay end included);
// false = only the banned stretch above is avoided.
var EDSA_NEVER = true;
// Route review on the internal cost sheet: trailer travel time is estimated at this average speed
// (Google's drive time is for cars). Change it to match your trucks.
var TRAILER_AVG_KPH = 40;
// Road names that count as expressway / toll road when Google describes a step
var EXPRESSWAY_RE = /\b(NLEX|SLEX|SCTEX|TPLEX|STAR|CALAX|CAVITEX|MCX|Skyway|Expressway|Expwy|Expy|Tollway|Connector|Harbor Link)\b/i;

var TRUCK_DETOUR = {
  south: { via: ['Osmeña Highway corner Quirino Avenue, Manila, Metro Manila'], label: 'Osmeña Highway (South Superhighway)' },
  metro: { via: ['C-5 Road, Bagong Ilog, Pasig City, Metro Manila'], label: 'C-5' }
};

// BILLED RATE: trailer rate card.
//   Excess km      = POD one way − covered km (none if within covered km)
//   Variable       = Excess km × bracket variable rate
//   Liters         = Excess km × distance multiplier ÷ bracket km/L
//   Fuel surcharge = Liters × (current diesel − benchmark), none if diesel ≤ benchmark
// The per-bracket values (variable rate, fuel efficiency, maintenance per km) live in the
// Masterlist tab of the driver matrix spreadsheet, edited from the app's Masterlist tab.
// The base rate, covered km, diesel benchmark, multiplier and VAT live in the Settings tab (see below).
// Bracket is picked from the POD one-way distance.

// Google Drive folder where saved proposal PDFs go. Created on the first save if it doesn't exist.
var PROPOSAL_FOLDER_NAME = '2C Trailer Proposals';

// Spreadsheet that holds the Driver Rate Matrix, Masterlist and Weekly Diesel Price tabs.
var DRIVER_MATRIX_ID = '1Bea7TxkFQyscGI8eLfBPttqzj5eEU4rK0tOW354odSA';
// ====================================================

// ---------- Settings (tab "Settings" in the driver matrix spreadsheet, edited from the app's Settings tab) ----------
// A = Key, B = Value, C = Setting, D = Notes. Missing rows are added with these defaults, so new settings
// appear on their own. Keys never change; values are what the app reads.
var SETTINGS_TAB = 'Settings';
var DEFAULT_TERMS = [
  'Rates are per trip, one way from MICT, and exclude VAT unless stated.',
  'The fuel surcharge follows the diesel price in effect on the booking date.',
  'Free waiting time of 4 hours at loading and 4 hours at unloading; waiting beyond that is charged per hour.',
  'This proposal is valid until the date stated above.'
].join('\n');
// [key, label, default, type, notes]
var SETTING_DEFS = [
  ['company_name', 'Company name', '2C Trucking', 'text', 'Used in sign-offs and emails'],
  ['signatory_name', 'Signatory name', 'Alvin Liu', 'text', 'Signs the client proposal and the email'],
  ['signatory_title', 'Signatory title', 'Chief Executive Officer', 'text', ''],
  ['standard_base_rate', 'Standard base rate (PHP)', 18000, 'number', 'Used when a brokerage has no base rate of its own'],
  ['covered_km', 'Km covered by the base rate', 15, 'number', 'One way'],
  ['fuel_benchmark', 'Diesel benchmark (PHP per liter)', 60, 'number', 'The fuel surcharge applies above this price'],
  ['distance_multiplier', 'Surcharge distance multiplier', 2, 'number', '2 = the excess km counted both ways'],
  ['vat_rate', 'VAT (%)', 12, 'number', ''],
  ['maint_fixed', 'Maintenance, fixed per trip (PHP)', 750, 'number', 'Added once to every trip\'s internal cost'],
  ['maint_per_km', 'Maintenance per km (PHP)', 10, 'number', 'Times the full round-trip distance, including the km covered by the base rate'],
  ['yard_km', 'Yard in/out distance, one way (km)', 15, 'number', 'Trucks enter and leave the yard on every trip, so this is counted twice (back and forth)'],
  ['yard_km_per_liter', 'Yard in/out fuel efficiency (km/L)', 1, 'number', 'Liters = yard km × 2 ÷ this, at the diesel price used for the proposal'],
  ['yard_toll', 'Yard in/out toll, one way (PHP)', 254, 'number', 'Counted twice (back and forth). 0 = no toll'],
  ['validity_days', 'Proposal validity (days)', 15, 'number', 'Valid until = proposal date + this many days'],
  ['terms', 'Terms and conditions', DEFAULT_TERMS, 'textarea', 'Printed on the client proposal, one term per line'],
  ['proposal_folder_id', 'Shared Drive folder ID for proposal PDFs', '', 'text', 'Blank = each person\'s own Drive'],
  ['agreements_folder_id', 'Shared Drive folder ID for MOAs and Truck Agreements', '', 'text', 'Blank = each person\'s own Drive'],
  ['team_emails', 'Team (Google accounts that use the app)', '', 'textarea', 'One email per line. Press "Share with team" to give them access to the spreadsheets and Drive folders'],
  ['portal_admin_pct', 'Brokerage portal: admin %', 5, 'number', 'Used for proposals a brokerage generates in the portal'],
  ['portal_net_pct', 'Brokerage portal: target net income %', 20, 'number', 'Used for proposals a brokerage generates in the portal'],
  ['mailer_url', '2C Mailer link', '', 'text', 'The …/exec link of the 2C Mailer web app. When set, team members\' proposal emails go out from their own Gmail'],
  ['team_app_url', 'Team app link', 'https://manuobueniii.github.io/2CRateCalculator/', 'text', 'The link team members open. Sent in their team sign-in email'],
  ['erp_api_url', 'ERP API address', '', 'text', 'The https:// address the ERP developer gives you. Saved proposals are posted there as JSON'],
  ['portal_url', 'Brokerage portal link', 'https://script.google.com/macros/s/AKfycbwayUIlMOZnLgQ7H-FiThryPfalQtvMfg-D3LUywyMduXx1y00i7pXtSf1e4goPojx_/exec', 'text', 'The portal deployment\'s web app URL. Included in the sign-in email sent to new portal users']
];
var SETTINGS_MEMO_ = null;

function getSettingsSheet_() {
  var ss = dmSs_();
  var sh = ss.getSheetByName(SETTINGS_TAB);
  if (!sh) {
    sh = ss.insertSheet(SETTINGS_TAB);
    sh.getRange(1, 1, 1, 4).setValues([['Key', 'Value', 'Setting', 'Notes']]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(1, 2, sh.getMaxRows(), 1).setNumberFormat('@');   // values stay as typed
    sh.setColumnWidth(2, 420);
    sh.getRange(2, 2, 200, 1).setWrap(true);
  }
  return sh;
}

// All settings as { key: value }, with defaults filled in and missing rows added to the sheet
function settings_() {
  if (SETTINGS_MEMO_) return SETTINGS_MEMO_;
  var cache = CacheService.getScriptCache();
  var hit = cache.get('settings_v2');
  if (hit) { SETTINGS_MEMO_ = JSON.parse(hit); return SETTINGS_MEMO_; }
  var sh = getSettingsSheet_();
  var values = sh.getLastRow() >= 2 ? sh.getRange(2, 1, sh.getLastRow() - 1, 2).getDisplayValues() : [];
  var found = {};
  values.forEach(function (r) { if (r[0]) found[String(r[0]).trim()] = r[1]; });
  dropOldTerms_(sh, values, found);
  var out = {}, missing = [];
  SETTING_DEFS.forEach(function (d) {
    if (Object.prototype.hasOwnProperty.call(found, d[0])) out[d[0]] = found[d[0]];
    else { out[d[0]] = String(d[2]); missing.push([d[0], String(d[2]), d[1], d[4]]); }
  });
  if (missing.length) sh.getRange(sh.getLastRow() + 1, 1, missing.length, 4).setValues(missing);
  SETTINGS_MEMO_ = out;
  try { cache.put('settings_v2', JSON.stringify(out), 300); } catch (e) { /* fine without the cache */ }
  return out;
}

// One-time change: the payment (30 days) and same-day cancellation (50%) terms are taken off the
// client proposal. Only those two exact lines are removed; any other edits to the terms stay.
var DROPPED_TERMS = ['Payment is due within 30 days from receipt of the billing statement.',
                     'Cancellation on the day of dispatch is charged 50% of the trip rate.'];
function dropOldTerms_(sh, values, found) {
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('TERMS_DROP_3_5_V1')) return;
  props.setProperty('TERMS_DROP_3_5_V1', '1');
  if (!Object.prototype.hasOwnProperty.call(found, 'terms')) return;
  var lines = String(found.terms).split('\n');
  var kept = lines.filter(function (t) { return DROPPED_TERMS.indexOf(t.trim()) < 0; });
  if (kept.length === lines.length) return;
  found.terms = kept.join('\n');
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]).trim() === 'terms') { sh.getRange(i + 2, 2).setValue(found.terms); break; }
  }
}

function settingNum_(key, fallback) {
  var n = Number(String(settings_()[key] || '').replace(/[^0-9.\-]/g, ''));
  return isFinite(n) && String(settings_()[key]).trim() !== '' ? n : fallback;
}
function vatRate_() { return settingNum_('vat_rate', 12) / 100; }
function rateCard_() {
  return {
    baseRate: settingNum_('standard_base_rate', 18000),
    coveredKm: settingNum_('covered_km', 15),
    fuelBenchmark: settingNum_('fuel_benchmark', 60),
    distanceMultiplier: settingNum_('distance_multiplier', 2)
  };
}
function signatory_() {
  var s = settings_();
  return { name: String(s.signatory_name || ''), title: String(s.signatory_title || ''), company: String(s.company_name || '') };
}
function termsList_() {
  return String(settings_().terms || '').split('\n').map(function (t) { return t.trim(); }).filter(Boolean);
}

// Called by the app's Settings tab: every setting with its label, type and notes.
function getSettings() {
  var s = settings_();
  if (brokerMode_() && !BROKER_CALL_) {
    // The portal only needs what prints on the client proposal
    var keep = ['company_name', 'signatory_name', 'signatory_title', 'covered_km', 'vat_rate', 'validity_days', 'terms'];
    return { items: SETTING_DEFS.filter(function (d) { return keep.indexOf(d[0]) >= 0; })
      .map(function (d) { return { key: d[0], label: d[1], type: d[3], notes: d[4], value: s[d[0]] }; }), url: '', user: '' };
  }
  return {
    items: SETTING_DEFS.map(function (d) { return { key: d[0], label: d[1], type: d[3], notes: d[4], value: s[d[0]] }; }),
    url: 'https://docs.google.com/spreadsheets/d/' + DRIVER_MATRIX_ID + '/edit#gid=' + getSettingsSheet_().getSheetId(),
    user: currentUserEmail_(),
    teamUsers: (function () { try { return teamUsersStatus_(); } catch (e) { return []; } })(),
    erp: (function () { try { return erpStatus_(); } catch (e) { return null; } })()
  };
}

// values: { key: value }. Numbers are checked; everything else is saved as typed.
function saveSettings(values) {
  teamOnly_();
  values = values || {};
  var sh = getSettingsSheet_();
  settings_();   // makes sure every row exists
  var rows = sh.getRange(2, 1, Math.max(1, sh.getLastRow() - 1), 1).getDisplayValues();
  SETTING_DEFS.forEach(function (d) {
    if (!Object.prototype.hasOwnProperty.call(values, d[0])) return;
    var v = String(values[d[0]] === null || values[d[0]] === undefined ? '' : values[d[0]]);
    if (d[3] === 'number') {
      var n = Number(v.replace(/[^0-9.\-]/g, ''));
      if (v.trim() === '' || !isFinite(n)) throw new Error(d[1] + ' must be a number.');
      if (n < 0) throw new Error(d[1] + ' cannot be negative.');
      v = String(n);
    } else if (d[3] === 'textarea') {
      v = v.replace(/\r/g, '').trim().slice(0, 4000);
    } else {
      v = v.replace(/\s+/g, ' ').trim().slice(0, 200);
    }
    for (var i = 0; i < rows.length; i++) {   // every row with that key (a key can appear twice)
      if (String(rows[i][0]).trim() === d[0]) sh.getRange(i + 2, 2).setValue(v);
    }
  });
  SETTINGS_MEMO_ = null;
  try { CacheService.getScriptCache().remove('settings_v2'); } catch (e) { /* fine */ }
  return getSettings();
}

// Two deployments of the same code:
//   Team app       – Execute as: User accessing, Who has access: Anyone with a Google account. The full app.
//   Brokerage portal – Execute as: Me, Who has access: Anyone. Brokerages sign in with an access code
//                    (set per brokerage in Brokerages & clients) and can only generate the client proposal.
function doGet(e) {
  // The 2C Mailer (see MAILER) reads and reports one-time email jobs here
  if (e && e.parameter && e.parameter.mailjob) return mailJobOut_(e.parameter);
  if (e && e.parameter && e.parameter.mailjob_done) return mailJobDone_(e.parameter);
  var t = HtmlService.createTemplateFromFile('Index');
  // ?portal=broker (the GitHub brokerage page adds it): always the brokerage view, even for the owner's own browser
  var portalPage = !!(e && e.parameter && e.parameter.portal === 'broker');
  t.brokerMode = portalPage || brokerMode_();
  t.portalPage = portalPage;
  t.appVersion = APP_VERSION;
  return t.evaluate()
    .setTitle('2C Calculator · 2C Trucking')
    .setFaviconUrl(FAVICON_URL)
    // Lets the GitHub Pages app (manuobueniii.github.io/2CRateCalculator) show the calculator inside its own window
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// ---------- Brokerage portal ----------
// In the portal deployment the script runs as the owner, so the person using it is not the effective user.
// Team app only for: the owner (Google says the visitor is the owner), team members signed in with their team
// password (TEAM_USER_), and, on a run-as-the-user deployment, Google accounts on Settings → Team.
// Everyone else is a brokerage, however they reached the app.
var BROKER_MODE_MEMO_ = null;
function brokerMode_() {
  if (TEAM_USER_) return false;   // a 2C team member signed in on the shared link (see TEAM SIGN-IN)
  if (BROKER_MODE_MEMO_ !== null) return BROKER_MODE_MEMO_;
  var broker = true;
  try {
    var active = normEmail_(Session.getActiveUser().getEmail());
    var eff = normEmail_(Session.getEffectiveUser().getEmail());
    if (!active || active !== eff) {
      rememberOwner_(eff);   // runs as the owner: the effective user is the owner
    } else {
      // The visitor runs the code as themselves: the owner on the run-as-owner link, or anyone on a run-as-user deployment
      var owner = ownerEmail_();
      broker = owner && active === owner ? false : teamListEmails_().indexOf(active) < 0;
    }
  } catch (err) { broker = true; }   // e.g. a stranger on a run-as-user deployment can't open the settings sheet
  BROKER_MODE_MEMO_ = broker;
  return broker;
}
function rememberOwner_(email) {
  email = normEmail_(email);
  if (!email) return;
  try {
    var props = PropertiesService.getScriptProperties();
    if (props.getProperty('owner_email') !== email) props.setProperty('owner_email', email);
  } catch (e) { /* fine */ }
}
// The app owner: remembered from the run-as-owner link, else the owner of the rates spreadsheet
function ownerEmail_() {
  var owner = '';
  try { owner = PropertiesService.getScriptProperties().getProperty('owner_email') || ''; } catch (e) { /* unknown */ }
  if (owner) return owner;
  try { owner = normEmail_(DriveApp.getFileById(DRIVER_MATRIX_ID).getOwner().getEmail()); } catch (e) { owner = ''; }
  if (owner) rememberOwner_(owner);
  return owner;
}
// Settings → Team, as listed (without the owner)
function teamListEmails_() {
  return String(settings_().team_emails || '').split(/[,;\s]+/).map(normEmail_).filter(Boolean);
}
// Guard on everything a brokerage must not reach (settings, masterlist, saved proposals, other brokerages…)
var BROKER_CALL_ = false;
// ---------- TEAM SIGN-IN (one link for the team and the brokerages) ----------
// On the Execute-as-me deployment Google does not say who is using the app, so 2C team members (Settings → Team)
// sign in with their email and a password, like brokerage users. Every call from a signed-in team member goes through
// teamCall(), which checks the session and runs the requested function as that team member (TEAM_USER_).
// Sessions last 30 days on that device. Emails still go out from the owner's account, with replies to the member.
var TEAM_USER_ = '';
var TEAM_USERS_TAB = 'Team Users';
var TEAM_USER_HEAD = ['Email', 'Password Hash', 'Salt', 'Must Change', 'Created', 'Last Sign-in', 'Added By'];
var TEAM_SESSION_DAYS = 30;
var TEAM_APP_URL_DEFAULT = 'https://manuobueniii.github.io/2CRateCalculator/';
function currentUserEmail_() { return TEAM_USER_ || Session.getActiveUser().getEmail() || ''; }
function teamUsersSheet_() {
  var sh = getListSheet_(TEAM_USERS_TAB, TEAM_USER_HEAD);
  fillHeaders_(sh, TEAM_USER_HEAD);
  return sh;
}
function teamUserRow_(email) {
  email = normEmail_(email);
  if (!email) return null;
  var rows = readList_(teamUsersSheet_(), TEAM_USER_HEAD.length);
  for (var i = 0; i < rows.length; i++) if (normEmail_(rows[i].v[0]) === email) return rows[i];
  return null;
}
// The team: Settings → Team, plus the owner
function teamEmails_() {
  var list = String(settings_().team_emails || '').split(/[,;\s]+/).map(normEmail_).filter(Boolean);
  try { var owner = normEmail_(Session.getEffectiveUser().getEmail()); if (owner && list.indexOf(owner) < 0) list.push(owner); } catch (e) { /* fine */ }
  return list;
}
function teamTokenKey_(token) {
  return 'tses_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(token), Utilities.Charset.UTF_8));
}
function teamSession_(token) {
  var raw = token ? PropertiesService.getScriptProperties().getProperty(teamTokenKey_(token)) : null;
  var s = raw ? JSON.parse(raw) : null;
  if (!s || s.exp < Date.now() || teamEmails_().indexOf(normEmail_(s.email)) < 0) {
    throw new Error('Your team session has ended. Please sign in again.');
  }
  return s;
}
// Team sign-in (called from portalSignIn when the email is on the team)
function teamSignIn_(email, password, cache, fails) {
  var u = teamUserRow_(email);
  if (!u) throw new Error('Your team sign-in has not been set up yet. Ask the admin to press "Share with team" in Settings.');
  if (!password || hashPw_(password, u.v[2]) !== u.v[1]) {
    cache.put('pfail_' + email, String(fails + 1), 900);
    throw new Error('Email or password not recognised.');
  }
  cache.remove('pfail_' + email);
  var props = PropertiesService.getScriptProperties();
  var all = props.getProperties(), now = Date.now();
  Object.keys(all).forEach(function (k) {   // drop expired sessions
    if (k.indexOf('tses_') === 0) { try { if (JSON.parse(all[k]).exp < now) props.deleteProperty(k); } catch (e) { props.deleteProperty(k); } }
  });
  var token = randomCode_(48);
  props.setProperty(teamTokenKey_(token), JSON.stringify({ email: email, exp: now + TEAM_SESSION_DAYS * 864e5 }));
  teamUsersSheet_().getRange(u.row, 6).setValue(Utilities.formatDate(new Date(), 'Asia/Manila', 'yyyy-MM-dd HH:mm'));
  return { team: true, token: token, email: email, mustChange: u.v[3] === 'Y' };
}
function teamChangePassword(token, newPassword) {
  var s = teamSession_(token);
  newPassword = String(newPassword || '');
  if (newPassword.length < 8) throw new Error('Use at least 8 characters.');
  var u = teamUserRow_(s.email);
  if (!u) throw new Error('Sign in again.');
  var salt = randomCode_(16);
  teamUsersSheet_().getRange(u.row, 2, 1, 3).setValues([[hashPw_(newPassword, salt), salt, 'N']]);
  return true;
}
function teamSignOut(token) {
  try { PropertiesService.getScriptProperties().deleteProperty(teamTokenKey_(token)); } catch (e) { /* fine */ }
  return true;
}
// Every server call of a signed-in team member: teamCall(token, 'functionName', [arguments])
function teamCall(token, name, args) {
  var s = teamSession_(token);
  name = String(name || '');
  if (!/^[A-Za-z][A-Za-z0-9]*$/.test(name) || /^(teamCall|doGet|doPost|include|test|authorize)/.test(name)) throw new Error('Not available: ' + name);
  var g = typeof globalThis !== 'undefined' ? globalThis : this;
  var fn = g && g[name];
  if (typeof fn !== 'function') { try { fn = eval(name); } catch (e) { fn = null; } }   // name is a plain identifier (checked above)
  if (typeof fn !== 'function') throw new Error('Not available: ' + name);
  TEAM_USER_ = s.email;
  try { return fn.apply(null, args || []); } finally { TEAM_USER_ = ''; }
}
// Admin: creates the team sign-in of every team member who has none yet (or resets one), and emails it
function sendTeamSignIns_(onlyEmail) {
  var sent = [], failed = [];
  var team = teamEmails_(), owner = '';
  try { owner = normEmail_(Session.getEffectiveUser().getEmail()); } catch (e) { /* fine */ }
  var list = onlyEmail ? [normEmail_(onlyEmail)] : team.filter(function (e) { return e !== owner && !teamUserRow_(e); });
  list.forEach(function (email) {
    if (team.indexOf(email) < 0) { failed.push(email + ': not on the team list'); return; }
    var temp = randomCode_(10), salt = randomCode_(16);
    var now = Utilities.formatDate(new Date(), 'Asia/Manila', 'yyyy-MM-dd HH:mm');
    var found = teamUserRow_(email);
    var row = [email, hashPw_(temp, salt), salt, 'Y', found ? found.v[4] : now, found ? found.v[5] : '', currentUserEmail_()];
    if (found) teamUsersSheet_().getRange(found.row, 1, 1, row.length).setValues([row]);
    else teamUsersSheet_().appendRow(row);
    try { CacheService.getScriptCache().remove('pfail_' + email); } catch (e) { /* fine */ }
    if (sendTeamInvite_(email, temp, !!found)) sent.push(email); else failed.push(email + ': email not sent (temporary password ' + temp + ')');
  });
  return { sent: sent, failed: failed };
}
function resetTeamSignIn(email) {
  teamOnly_();
  return withLock_(function () { var r = sendTeamSignIns_(email); r.settings = getSettings(); return r; });
}
function teamUsersStatus_() {
  var rows = {};
  readList_(teamUsersSheet_(), TEAM_USER_HEAD.length).forEach(function (x) { rows[normEmail_(x.v[0])] = x.v; });
  var owner = '';
  try { owner = normEmail_(Session.getEffectiveUser().getEmail()); } catch (e) { /* fine */ }
  return teamEmails_().filter(function (e) { return e !== owner; }).map(function (e) {
    var v = rows[e];
    return { email: e, status: !v ? 'No sign-in yet' : (v[3] === 'Y' ? 'Sign-in sent ' + (v[4] || '') + ', not used yet' : 'Signed in ' + (v[5] || '')) };
  });
}
function sendTeamInvite_(email, temp, isReset) {
  var who = signatory_();
  var company = who.company || '2C Trucking';
  return sendSignInEmail_({
    to: email, temp: temp, url: appDirectUrl_(false), button: 'Open 2C Calculator',
    subject: '2C Calculator – your team sign-in',
    intro: [(isReset ? 'Your password for the ' : 'You now have a sign-in for the ') + company + ' trailer rate calculator (2C Calculator)' + (isReset ? ' has been reset.' : '.')],
    after: ['Press the button, sign in with the username and password above, and choose your own password the first time. You stay signed in on that device for ' + TEAM_SESSION_DAYS + ' days.',
            'On a phone, after you sign in, add it to your home screen: in Chrome use the ⋮ menu, then "Add to Home screen"; in Safari use Share, then "Add to Home Screen".']
  });
}
// Sign-in emails (team and brokerages): username and password in a box, and a button to open the app (the link itself
// is not printed; only the plain-text copy for mail apps that cannot show HTML carries it)
function sendSignInEmail_(o) {
  var who = signatory_();
  var company = who.company || '2C Trucking';
  var esc = function (x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var para = function (t) { return '<p style="margin:0 0 14px">' + esc(t) + '</p>'; };
  var cell = 'padding:7px 0;font-size:14px;vertical-align:top';
  var logo = null;
  try { logo = brandLogoBlob_(); } catch (e) { logo = null; }
  var html = '<div style="background:#F7F1F0;padding:28px 12px;font-family:Helvetica,Arial,sans-serif;color:#17191D;font-size:14px;line-height:1.55">'
    + '<div style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:16px;border-top:4px solid #D93126;padding:26px 28px">'
    + (logo ? '<img src="cid:logo" alt="' + esc(company) + '" style="display:block;height:48px;width:auto;margin-bottom:18px">'
            : '<div style="font-size:22px;font-weight:bold;color:#D93126;margin-bottom:18px">' + esc(company) + '</div>')
    + para('Hello,') + o.intro.map(para).join('')
    + '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;background:#F7F1F0;border-radius:12px;margin:4px 0 20px">'
    + '<tr><td style="padding:14px 18px">'
    + '<div style="font-size:12px;font-weight:bold;letter-spacing:.06em;text-transform:uppercase;color:#7A2A24;margin-bottom:4px">Your sign-in</div>'
    + '<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse">'
    + '<tr><td style="' + cell + ';color:#454A52;padding-right:14px;width:1%">Username</td><td style="' + cell + ';font-weight:bold;word-break:break-all">' + esc(o.to) + '</td></tr>'
    + '<tr><td style="' + cell + ';color:#454A52;padding-right:18px">Password</td><td style="' + cell + '"><span style="font-family:Menlo,Consolas,monospace;font-size:16px;font-weight:bold;letter-spacing:.04em;background:#FFFFFF;border:1px solid #E3D6D4;border-radius:6px;padding:3px 8px">' + esc(o.temp) + '</span>'
    + '<div style="font-size:12px;color:#454A52;margin-top:4px">Temporary: you choose your own the first time you sign in.</div></td></tr>'
    + '</table></td></tr></table>'
    + (o.url
      ? '<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 22px"><tr><td style="border-radius:10px;background:#D93126">'
        + '<a href="' + esc(o.url) + '" target="_blank" style="display:inline-block;padding:13px 26px;font-size:15px;font-weight:bold;color:#FFFFFF;text-decoration:none;border-radius:10px">' + esc(o.button) + '</a>'
        + '</td></tr></table>'
      : para('Ask ' + company + ' for the link to sign in.'))
    + o.after.map(para).join('')
    + '<p style="margin:22px 0 0">Regards,<br>' + esc(company) + '</p>'
    + '</div></div>';
  var text = ['Hello,', ''].concat(o.intro, ['', 'Your sign-in', '  Username: ' + o.to, '  Password: ' + o.temp + ' (temporary)', '',
    o.url ? o.button + ': ' + o.url : 'Ask ' + company + ' for the link to sign in.', ''],
    o.after.map(function (t) { return t.replace('Press the button', 'Open the link'); }), ['', 'Regards,', company]).join('\n');
  var mail = { to: o.to, subject: o.subject, body: text, htmlBody: html, name: company };
  if (logo) mail.inlineImages = { logo: logo };
  try { MailApp.sendEmail(mail); return true; }
  catch (e) { console.error('Sign-in email not sent to ' + o.to + ': ' + e.message); return false; }
}
function teamOnly_() {
  if (brokerMode_() && !BROKER_CALL_) throw new Error('Not available in the brokerage portal.');
}
// ----- Portal users: email + password, one or more per brokerage -----
// Tab "Portal Users" in the driver matrix spreadsheet. Passwords are stored as salted SHA-256 hashes.
// Adding a user (admin) makes a temporary password and emails it; the user sets their own on first sign-in.
var PORTAL_USERS_TAB = 'Portal Users';
var PORTAL_USER_HEAD = ['Email', 'Broker ID', 'Password Hash', 'Salt', 'Must Change', 'Created', 'Last Sign-in', 'Added By'];
var PORTAL_SESSION_SECS = 21600;   // signed-in sessions last 6 hours (CacheService's maximum)
function portalUsersSheet_() {
  var sh = getListSheet_(PORTAL_USERS_TAB, PORTAL_USER_HEAD);
  fillHeaders_(sh, PORTAL_USER_HEAD);
  return sh;
}
function hashPw_(pw, salt) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + '|' + pw, Utilities.Charset.UTF_8);
  return Utilities.base64Encode(bytes);
}
function randomCode_(n) {
  var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789', out = '';
  for (var i = 0; i < n; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}
function normEmail_(e) { return String(e || '').trim().toLowerCase(); }
function portalUserRow_(email) {
  email = normEmail_(email);
  if (!email) return null;
  var rows = readList_(portalUsersSheet_(), PORTAL_USER_HEAD.length);
  for (var i = 0; i < rows.length; i++) if (normEmail_(rows[i].v[0]) === email) return rows[i];
  return null;
}
// Admin: adds a portal user to a brokerage (or resets an existing one), emails the temporary password.
function addPortalUser(brokerId, email) {
  teamOnly_();
  return withLock_(function () {
    email = normEmail_(email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.');
    var broker = findRow_(brokersSheet_(), BROKER_HEAD.length, brokerId);
    if (!broker) throw new Error('Save the brokerage first.');
    var sh = portalUsersSheet_();
    var found = portalUserRow_(email);
    if (found && found.v[1] !== brokerId) throw new Error(email + ' is already a portal user of another brokerage.');
    var temp = randomCode_(10), salt = randomCode_(16);
    var now = Utilities.formatDate(new Date(), 'Asia/Manila', 'yyyy-MM-dd HH:mm');
    var by = currentUserEmail_() || '';
    var row = [email, brokerId, hashPw_(temp, salt), salt, 'Y', found ? found.v[5] : now, found ? found.v[6] : '', by];
    if (found) sh.getRange(found.row, 1, 1, row.length).setValues([row]);
    else sh.appendRow(row);
    try { CacheService.getScriptCache().remove('pfail_' + email); } catch (e) { /* fine */ }
    var mailed = sendPortalInvite_(email, temp, broker.v[1], !!found);
    return { email: email, tempPassword: temp, mailed: mailed, link: appDirectUrl_(true), users: portalUsersOf_(brokerId) };
  });
}
function removePortalUser(email) {
  teamOnly_();
  return withLock_(function () {
    var found = portalUserRow_(email);
    if (found) portalUsersSheet_().deleteRow(found.row);
    return found ? portalUsersOf_(found.v[1]) : [];
  });
}
function portalUsersOf_(brokerId) {
  return readList_(portalUsersSheet_(), PORTAL_USER_HEAD.length).filter(function (x) { return x.v[1] === brokerId; })
    .map(function (x) { return { email: x.v[0], mustChange: x.v[4] === 'Y', created: x.v[5], lastSignIn: x.v[6] }; });
}
// The sign-in email, from the admin's own account (the team app runs as the person using it)
function sendPortalInvite_(email, temp, brokerName, isReset) {
  var who = signatory_();
  var company = who.company || '2C Trucking';
  return sendSignInEmail_({
    to: email, temp: temp, url: appDirectUrl_(true), button: 'Open the brokerage portal',
    subject: company + ' brokerage portal – your sign-in details',
    intro: [(isReset ? 'Your password for the ' : 'You have been given access to the ') + company + ' brokerage portal for ' + brokerName + (isReset ? ' has been reset.' : '.'),
            'Use it to price trailer trips for your clients and download the client proposal.'],
    after: ['Press the button, sign in with the username and password above, and choose your own password the first time.',
            'On a phone, after you sign in, add the portal to your home screen: in Chrome use the ⋮ menu, then "Add to Home screen"; in Safari use Share, then "Add to Home Screen".']
  });
}
// Portal: email + password → a session token the page sends with every later call
function portalSignIn(email, password) {
  email = normEmail_(email);
  password = String(password || '');
  var cache = CacheService.getScriptCache();
  var fails = Number(cache.get('pfail_' + email) || 0);
  if (fails >= 6) throw new Error('Too many failed sign-ins. Try again in 15 minutes or ask 2C Trucking to reset your password.');
  if (teamEmails_().indexOf(email) >= 0) return teamSignIn_(email, password, cache, fails);
  var u = portalUserRow_(email);
  if (!u || !password || hashPw_(password, u.v[3]) !== u.v[2]) {
    cache.put('pfail_' + email, String(fails + 1), 900);
    throw new Error('Email or password not recognised.');
  }
  cache.remove('pfail_' + email);
  var token = randomCode_(40);
  cache.put('ptok_' + token, JSON.stringify({ email: email, brokerId: u.v[1] }), PORTAL_SESSION_SECS);
  portalUsersSheet_().getRange(u.row, 7).setValue(Utilities.formatDate(new Date(), 'Asia/Manila', 'yyyy-MM-dd HH:mm'));
  var d = brokerData_(findRow_(brokersSheet_(), BROKER_HEAD.length, u.v[1]));
  d.token = token;
  d.email = email;
  d.mustChange = u.v[4] === 'Y';
  return d;
}
// Portal: sets a new password (required on first sign-in)
function portalChangePassword(token, newPassword) {
  var s = portalSession_(token);
  newPassword = String(newPassword || '');
  if (newPassword.length < 8) throw new Error('Use at least 8 characters.');
  var u = portalUserRow_(s.email);
  if (!u) throw new Error('Sign in again.');
  var salt = randomCode_(16);
  portalUsersSheet_().getRange(u.row, 3, 1, 3).setValues([[hashPw_(newPassword, salt), salt, 'N']]);
  return true;
}
function portalSession_(token) {
  var raw = token ? CacheService.getScriptCache().get('ptok_' + String(token)) : null;
  if (!raw) throw new Error('Your session has ended. Please sign in again.');
  return JSON.parse(raw);
}
// The brokerage row for a portal session token, or an error
function brokerFromAuth_(token) {
  var s = portalSession_(token);
  var row = findRow_(brokersSheet_(), BROKER_HEAD.length, s.brokerId);
  if (!row) throw new Error('Your brokerage is no longer in the list. Ask 2C Trucking.');
  return row;
}
// Called by the portal page on reload: this brokerage's clients and addresses for a signed-in session.
function brokerLogin(token) {
  var d = brokerData_(brokerFromAuth_(token));
  d.email = portalSession_(token).email;
  return d;
}
// Called by the portal page: a brokerage adds or edits one of its own clients. c: { id?, name, contactNumber, code? }
function brokerSaveClient(code, c) {
  var row = brokerFromAuth_(code);
  c = c || {};
  if (c.id) brokerOwnsClient_(row.v[0], c.id);
  c.brokerId = row.v[0];
  BROKER_CALL_ = true;
  try { saveClient(c); } finally { BROKER_CALL_ = false; }
  return brokerData_(row);
}
// Called by the portal page: a brokerage adds or edits a delivery address of one of its own clients.
function brokerSaveAddress(code, a) {
  var row = brokerFromAuth_(code);
  a = a || {};
  brokerOwnsClient_(row.v[0], a.clientId);
  BROKER_CALL_ = true;
  try { saveAddress(a); } finally { BROKER_CALL_ = false; }
  return brokerData_(row);
}
// ----- Brokerage portal: saved proposals and versions (revisions) -----
// A brokerage saves what it priced; the server prices it again from the same inputs (so the saved figures can't be
// edited in the browser) and stores the full record. The brokerage only ever gets its own proposals back, with the
// client-facing details (no internal costs).
var BROKER_RECORD_KEEP_ = ['proposalId', 'proposalDate', 'savedAt', 'companyName', 'brokerId', 'clientId', 'clientName',
  'addressId', 'destination', 'destinationArea', 'supersededBy', 'effectiveStatus', 'validUntil', 'clientRoute',
  'brokerContact', 'brokerPosition', 'brokerEmail', 'clientContact', 'includeMoa', 'includeTruck'];
function brokerSaveProposal(code, data, clientHtml) {
  var row = brokerFromAuth_(code);
  var who = portalSession_(code);
  data = data || {};
  brokerOwnsClient_(row.v[0], data.clientId);
  var client = findRow_(clientsSheet_(), CLIENT_HEAD.length, data.clientId);
  var addr = findRow_(addressesSheet_(), ADDRESS_HEAD.length, data.addressId);
  if (!addr || addr.v[1] !== data.clientId) throw new Error('Choose one of your client\'s delivery addresses.');
  var revisionOf = '';
  if (data.revisionOf) {
    var mine = brokerProposals_(row.v[0]).filter(function (p) { return p.id === data.revisionOf; })[0];
    if (!mine) throw new Error('You can only make a new version of one of your own proposals.');
    if (mine.supersededBy) throw new Error(data.revisionOf + ' already has a newer version (' + mine.supersededBy + '). Make the new version from that one.');
    revisionOf = data.revisionOf;
  }
  BROKER_CALL_ = true;
  try {
    var d = {};
    for (var k in data) d[k] = data[k];
    d.brokerId = row.v[0];
    d.adminPct = settingNum_('portal_admin_pct', 5);
    d.incomePct = settingNum_('portal_net_pct', 20);
    d.additionalExpenses = 0;
    d.distanceOverride = '';
    d.revisionOf = revisionOf;
    var rec = calculate_(d);
    var full = composeAddress_({ line: addr.v[5], barangay: addr.v[4], city: addr.v[3], province: addr.v[2] }) || addr.v[6];
    rec.companyName = row.v[1];
    rec.brokerId = row.v[0];
    rec.brokerContact = row.v[2] || '';
    rec.brokerPosition = row.v[5] || '';
    rec.brokerEmail = row.v[6] || '';
    rec.clientId = data.clientId;
    rec.clientName = client ? client.v[2] : '';
    rec.clientContact = client ? client.v[3] : '';
    rec.clientRoute = CLIENT_ROUTE;
    rec.addressId = data.addressId;
    rec.destination = full;
    rec.destinationArea = composeAddress_({ barangay: addr.v[4], city: addr.v[3], province: addr.v[2] });
    rec.proposalDate = data.proposalDate || dateKey_(new Date());
    rec.includeMoa = false;
    rec.includeTruck = false;
    rec.revisionOf = revisionOf;
    rec.preparedBy = who.email + ' (brokerage portal)';
    delete rec.mapImage;
    delete rec.mapImageWide;
    var res = saveToDatabase(rec, clientHtml ? { clientHtml: String(clientHtml) } : null);
    return { id: res.id, savedAt: res.savedAt, status: res.status, pdfClientUrl: res.pdfClientUrl, pdfError: res.pdfError,
             revisionOf: revisionOf, proposals: brokerProposals_(row.v[0]) };
  } finally { BROKER_CALL_ = false; }
}
// One line per proposal of this brokerage, newest first: client-facing details only
function brokerProposals_(brokerId) {
  var was = BROKER_CALL_;
  BROKER_CALL_ = true;
  try {
    return getSavedProposals().filter(function (p) { return p.brokerId === brokerId; }).map(function (p) {
      return { id: p.id, savedAt: p.savedAt, proposalDate: p.proposalDate, clientName: p.clientName, destination: p.destination,
               grossRate: p.grossRate, taxAmount: p.taxAmount, finalRate: p.finalRate, taxType: p.taxType, validUntil: p.validUntil,
               status: p.effectiveStatus, revisionOf: p.revisionOf, supersededBy: p.supersededBy, preparedBy: p.preparedBy,
               pdfClientUrl: p.pdfClientUrl };
    });
  } finally { BROKER_CALL_ = was; }
}
function brokerListProposals(code) {
  return brokerProposals_(brokerFromAuth_(code).v[0]);
}
// One saved proposal of this brokerage, as the client proposal (no internal costs)
function brokerGetProposal(code, id) {
  var row = brokerFromAuth_(code);
  var rec;
  BROKER_CALL_ = true;
  try { rec = getSavedProposal(id); } finally { BROKER_CALL_ = false; }
  if (!rec || rec.brokerId !== row.v[0]) throw new Error('Proposal ' + id + ' was not found.');
  var out = forBroker_(rec, row.v[1]);
  BROKER_RECORD_KEEP_.forEach(function (k) { if (rec[k] !== undefined) out[k] = rec[k]; });
  out.preparedBy = rec.preparedBy || '';
  out.status = rec.status;
  out.pdfClientUrl = rec.pdfClientUrl || '';
  return out;
}
function brokerOwnsClient_(brokerId, clientId) {
  var found = findRow_(clientsSheet_(), CLIENT_HEAD.length, clientId);
  if (!found || found.v[1] !== brokerId) throw new Error('Choose one of your own clients.');
}
function brokerData_(row) {
  BROKER_CALL_ = true;
  try {
    var all = getBrokersClients();
    var broker = all.brokers.filter(function (b) { return b.id === row.v[0]; })[0];
    delete broker.portalUsers;
    var clients = all.clients.filter(function (c) { return c.brokerId === broker.id; });
    var ids = {};
    clients.forEach(function (c) { ids[c.id] = true; });
    return { brokers: [broker], clients: clients, addresses: all.addresses.filter(function (a) { return ids[a.clientId]; }),
             standardBaseRate: all.standardBaseRate, coveredKm: all.coveredKm, clientRoute: all.clientRoute };
  } finally { BROKER_CALL_ = false; }
}
// What a brokerage may see of a calculation: the client proposal only (no costs, margins or route review)
var BROKER_KEEP_ = ['truckType', 'pricingModel', 'validityDays', 'validUntil', 'terms', 'signatory', 'vatRate', 'status', 'source',
  'distance', 'podKm', 'distanceSource', 'routeVia', 'routeMap', 'mapImage', 'mapImageWide', 'fuelPrice', 'fuelPriceDate',
  'rateCard', 'grossRate', 'taxType', 'taxAmount', 'finalRate', 'preparedBy', 'discount', 'adjustment', 'cardRate', 'metroCorridor', 'tollDirection',
  'routeId', 'routeName', 'revisionOf'];
function forBroker_(res, brokerName) {
  var out = {};
  BROKER_KEEP_.forEach(function (k) { if (res[k] !== undefined) out[k] = res[k]; });
  // A target-income top-up is folded into the basic rate, as on the client proposal
  if (out.adjustment > 0 && out.rateCard) {
    out.rateCard = JSON.parse(JSON.stringify(out.rateCard));
    out.rateCard.baseRate += out.adjustment;
    out.rateCard.total = out.grossRate;
    out.cardRate = out.grossRate;
    out.adjustment = 0;
  }
  out.preparedBy = brokerName + ' (brokerage portal)';
  out.brokerPortal = true;
  return out;
}

// Pulls another HTML file (e.g. Logo.html) into Index.html
function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

function calculateRateFromWeb(data) {
  if (brokerMode_() || (data && data.brokerAuth)) return calculateForBroker_(data);   // brokerAuth: sent from the brokerage view
  return calculate_(data);
}
function calculateForBroker_(data) {
  var row = brokerFromAuth_(data && data.brokerAuth);
  BROKER_CALL_ = true;
  try {
    var d = {};
    for (var k in data) d[k] = data[k];
    d.brokerId = row.v[0];
    d.adminPct = settingNum_('portal_admin_pct', 5);
    d.incomePct = settingNum_('portal_net_pct', 20);
    d.additionalExpenses = 0;
    d.distanceOverride = '';
    return forBroker_(calculate_(d), row.v[1]);
  } finally { BROKER_CALL_ = false; }
}
function calculate_(data) {
  var source = ORIGIN;
  var dest = data.destination;
  var taxType = data.taxType;

  // Diesel price: the weekly price in effect on the proposal date (Diesel price tab)
  var fuel = getFuelPriceFor_(data.proposalDate);
  var fuelPrice = fuel.price;
  var tollFee = Number(data.tollFee) || 0;
  var tollRoute = cleanTollRoute_(data.tollRoute);
  var tollDirection = ['metro', 'north', 'south'].indexOf(data.tollDirection) >= 0 ? data.tollDirection : '';
  var additionalExpenses = Number(data.additionalExpenses) || 0;
  var adminPct = Number(data.adminPct) / 100 || 0;
  var netIncomePct = Number(data.incomePct) / 100 || 0;
  var distanceOverride = Number(data.distanceOverride) || 0;

  if (!dest) throw new Error("Destination is required.");

  // Service coverage and the fixed truck route (Destination Index and route sheets)
  var cover = null, dbRoute = null;
  if (data.cityCode) {
    cover = destRule_(data.cityCode, data.barangay);
    if (cover.coverage === 'Not Served') {
      throw new Error(dest + ' is outside the trucking service area' + (cover.land || cover.notes ? ' (' + (cover.land || cover.notes) + ')' : '')
        + '. Deliveries needing a ferry or RORO crossing are arranged separately.');
    }
  }
  var routeId = String(data.routeId || '').toUpperCase().trim();
  if (routeId) {
    dbRoute = routeDb_().routes[routeId] || null;
    if (!dbRoute) throw new Error('Route ' + routeId + ' is not in the route sheets. Check the Assigned Route ID in the Destination Index.');
    if (dbRoute.status === 'Suspended') {
      throw new Error('Route ' + routeId + ' is suspended in the ' + dbRoute.sheet + ' sheet, so this destination is flagged for Operations review. '
        + 'Pick another route option, or ask Operations to approve a route.');
    }
  }

  // Distance (one way): manual override wins, otherwise Google Maps
  var distanceSource = distanceOverride > 0 ? 'Manual' : 'Google Maps';
  var corridor = PASIG_CORRIDORS[data.metroCorridor] || data.metroCorridor === 'auto' ? data.metroCorridor : '';
  var via = corridor && corridor !== 'auto' ? PASIG_CORRIDORS[corridor].via
          : (tollDirection === 'south' ? SOUTHBOUND_VIA : (tollDirection === 'north' ? NORTHBOUND_VIA
          : (tollDirection === 'metro' ? C3_VIA : [])));
  var tollFree = corridor && corridor !== 'auto' ? PASIG_CORRIDORS[corridor].tollFree
          : (tollDirection === 'metro' ? PASIG_CORRIDORS.c3.tollFree
          : (tollDirection === 'south' ? { always: true, free: function (i) { return i < SOUTHBOUND_VIA.length; } } : null));
  var dbPlan = dbRoute ? dbRoutePlan_(dbRoute) : null;
  var findRoute = function (target) {
    if (dbPlan) {
      var fixed = getTruckRoute_(source, target, dbPlan.via, dbPlan.dir, dbPlan.tollFree);
      if (fixed) fixed.target = target;
      return fixed;
    }
    if (corridor !== 'auto') {
      var one = getTruckRoute_(source, target, via, tollDirection, tollFree);
      if (one) one.target = target;
      if (one && corridor) one.corridor = corridor;
      return one;
    }
    // Pasig area, no corridor picked: try both, prefer a route off EDSA, then the shorter one
    var found = [];
    PASIG_AUTO_CORRIDORS.forEach(function (k) {
      var r = getTruckRoute_(source, target, PASIG_CORRIDORS[k].via, 'metro', PASIG_CORRIDORS[k].tollFree);
      if (!r) return;
      r.corridor = k;
      r.target = target;
      r.edsa = r.truckCheck === 'edsa';
      found.push(r);
    });
    return pickTruck_(found);
  };
  var route = null;   // the Google Maps route (checked for EDSA), also drawn on the internal cost sheet
  if (!(distanceOverride > 0)) {
    route = findRoute(dest);
    if (!route && data.destinationArea && data.destinationArea !== dest) {
      route = findRoute(data.destinationArea);   // lot/landmark not found: use the city
    }
  }
  if (dbRoute && !route && !(distanceOverride > 0)) {
    throw new Error('Google Maps could not follow route ' + dbRoute.id + ' to this address. Check its waypoints in the ' + dbRoute.sheet
      + ' sheet (each stop must be a place Google Maps can find, or "lat, lng"), pick another route option, or enter the distance by hand.');
  }
  var distanceKm = distanceOverride > 0 ? distanceOverride : (route ? route.km : 0);
  var routeVia = dbRoute ? dbRoute.name + ' (' + dbRoute.id + ')' : !route ? '' : (route.corridor ? PASIG_CORRIDORS[route.corridor].label
          : (tollDirection === 'south' ? SOUTHBOUND_VIA_LABEL : (tollDirection === 'north' ? NORTHBOUND_VIA_LABEL
          : (tollDirection === 'metro' ? C3_LABEL : ''))));
  var routeMap = route ? { polyline: route.polyline, detail: route.detail, start: route.start, end: route.end } : null;
  if (distanceKm === 0) throw new Error("Route not found on Google Maps. Try a more specific address or enter the distance manually.");
  var podKm = Math.round(distanceKm); // whole km for the rate card, masterlist and driver matrix

  // Masterlist bracket: variable rate, fuel efficiency
  var ml = getMasterlistBracket_(podKm);
  var bracket = ml.bracket;

  // Driver rate: always from the Driver Rate Matrix sheet, by one-way distance
  var driverMatch = getDriverRateFromMatrix_(Math.max(1, podKm));
  var driverSalary = driverMatch.rate;

  // ---- Internal trip cost (round trip, bracket fuel efficiency, maintenance from Settings) ----
  var roundTripKm = distanceKm * 2;
  var fuelConsumption = roundTripKm / bracket.kmPerLiter;
  var totalFuelCost = fuelConsumption * fuelPrice;
  // Maintenance: fixed amount per trip + a rate per round-trip km (both in Settings)
  var maintFixed = settingNum_('maint_fixed', 750);
  var maintPerKm = settingNum_('maint_per_km', 10);
  var maintCost = maintFixed + roundTripKm * maintPerKm;
  // Yard in/out: trucks enter and leave the yard on every trip. Distance and toll are counted back and forth,
  // fuel at the yard km/L and the proposal's diesel price (all in Settings).
  var yardKm = settingNum_('yard_km', 15);
  var yardKmPerLiter = settingNum_('yard_km_per_liter', 1);
  var yardTollOneWay = settingNum_('yard_toll', 254);
  var yardRoundKm = yardKm * 2;
  var yardLiters = yardKmPerLiter > 0 ? yardRoundKm / yardKmPerLiter : 0;
  var yardFuelCost = yardLiters * fuelPrice;
  var yardToll = yardTollOneWay * 2;
  var yardCost = yardFuelCost + yardToll;
  var totalExpenses = totalFuelCost + maintCost + yardCost + driverSalary + tollFee + additionalExpenses;

  // ---- Billed rate: rate card ----
  var brokerRate = brokerBaseRate_(data.brokerId);
  var rateCard = computeTrailerRateCard_(podKm, fuelPrice, ml, brokerRate);
  var cardRate = rateCard.total;   // rate card total before any adjustment

  // Rate that would hit the Admin + Net Income targets exactly
  var expensePct = 1.0 - (adminPct + netIncomePct);
  var targetRate = expensePct > 0 ? totalExpenses / expensePct : 0;

  // Target net income: the rate card is billed in full. If it would earn less than the target net income %,
  // the shortfall is added to the rate (an adjustment). No discount is ever given when it earns more.
  var adjustment = 0;
  if (targetRate > 0 && cardRate < targetRate) adjustment = Math.round((targetRate - cardRate) * 100) / 100;
  var grossRate = cardRate + adjustment;
  var adminCost = grossRate * adminPct;
  var grossProfit = grossRate - totalExpenses;
  var netIncome = grossProfit - adminCost;

  // VAT (rate from Settings) on top of the gross rate
  var taxAmount = 0;
  var finalRate = grossRate;
  if (taxType === "VAT") {
    taxAmount = grossRate * vatRate_();
    finalRate = grossRate + taxAmount;
  }

  // Snapshot of the Settings that print on this proposal, so a saved proposal keeps them as they were
  var validityDays = settingNum_('validity_days', 15);
  var pd = parseDateKey_(data.proposalDate) || new Date();
  var validUntil = new Date(pd.getFullYear(), pd.getMonth(), pd.getDate() + validityDays);
  var revisionOf = /^2C-\d{6}-\d{6}(-R\d+)?$/.test(String(data.revisionOf || '')) ? String(data.revisionOf) : '';

  return {
    truckType: TRUCK_TYPE,
    pricingModel: 'Rate Card',
    preparedBy: currentUserEmail_(),
    validityDays: validityDays,
    validUntil: dateKey_(validUntil),
    terms: termsList_(),
    signatory: signatory_(),
    vatRate: vatRate_(),
    revisionOf: revisionOf,
    status: 'Draft',
    source: ORIGIN_LABEL,
    distance: distanceKm,
    podKm: podKm,
    roundTripKm: roundTripKm,
    distanceSource: distanceSource,
    routeVia: routeVia,
    metroCorridor: route && route.corridor ? route.corridor : '',
    routeMap: routeMap,                      // saved with the proposal, small
    truckCheck: route ? route.truckCheck : '', // clear | alternative | detour | atgrade | edsa | skyway
    truckSkyway: route ? (route.skywayOff ? 'off' : (route.skyway ? 'parallel' : 'none')) : '',
    truckProhibited: route ? (route.prohibited || []) : [],
    routeId: dbRoute ? dbRoute.id : '',
    routeName: dbRoute ? dbRoute.name : '',
    routeCorridor: dbRoute ? dbRoute.corridor : '',
    routeStatus: dbRoute ? dbRoute.status : '',
    routeRoads: dbRoute ? dbRoute.roads : '',
    routeCont: dbRoute ? dbRoute.cont : '',
    routeStops: dbRoute ? dbRoute.stops : [],
    routeNotes: dbRoute ? dbRoute.notes : '',
    routeStopFixes: route && route.stopFixes && route.stopFixes.length ? route.stopFixes : null,   // [{ stop, km }]: stops that made a loop or dead end
    routeSheet: dbRoute ? dbRoute.sheet : '',
    destCoverage: cover ? cover.coverage : '',
    destCoverageNote: cover ? (cover.notes || cover.land) : '',
    truckDetour: route ? (route.detour || '') : '',
    truckWindowRoads: route ? (route.window || []) : [],       // ban-hour roads the route still uses
    truckBanHours: TRUCK_BAN_HOURS,
    truckDistrict: route ? truckDistrictOf_(route.end) : null,
    routeStats: route ? { driveMin: route.driveMin, expresswayKm: route.expresswayKm } : null,   // Google's figures
    trailerAvgKph: TRAILER_AVG_KPH,
    routeAnalysis: route ? analyzeRoute_(route, source, data.proposalDate) : null,   // terrain, traffic, advisories
    mapImage: routeMapImage_(routeMap),      // the picture itself; not saved in the sheet
    mapImageWide: routeMapImage_(routeMap, 640, 170),   // shorter strip for the client proposal (keeps it on one A4 page)
    kmPerLiter: bracket.kmPerLiter,
    fuelConsumption: fuelConsumption,
    fuelPrice: fuelPrice,
    fuelPriceDate: fuel.date,
    fuelCost: totalFuelCost,
    maintFixed: maintFixed,
    maintPerKm: maintPerKm,
    maintCost: maintCost,
    yardKm: yardKm,
    yardRoundKm: yardRoundKm,
    yardKmPerLiter: yardKmPerLiter,
    yardLiters: yardLiters,
    yardFuelCost: yardFuelCost,
    yardTollOneWay: yardTollOneWay,
    yardToll: yardToll,
    yardCost: yardCost,
    driverSalary: driverSalary,
    driverBracket: driverMatch.bracket,
    tollFee: tollFee,
    tollRoute: tollRoute,
    tollDirection: tollDirection,
    additionalExpenses: additionalExpenses,
    totalExpenses: totalExpenses,
    adminPct: adminPct,
    targetNetIncomePct: netIncomePct,
    adminCost: adminCost,
    netIncome: netIncome,
    netIncomePctActual: grossRate > 0 ? netIncome / grossRate : 0,
    grossProfit: grossProfit,
    grossProfitPct: grossRate > 0 ? grossProfit / grossRate : 0,
    targetRate: targetRate,
    rateCard: rateCard,
    cardRate: cardRate,
    discount: 0,
    adjustment: adjustment,
    adjustmentPct: cardRate > 0 ? adjustment / cardRate : 0,
    grossRate: grossRate,
    taxType: taxType,
    taxAmount: taxAmount,
    finalRate: finalRate
  };
}

// ---------- Masterlist (shown in the app's "Masterlist" tab) ----------
// Tab "Masterlist" in the driver matrix spreadsheet:
// A = Min Km, B = Max Km (blank = and above), C = Variable per excess km (PHP),
// D = Fuel efficiency (km/L), E = Maintenance per km (PHP).
// Brackets (A–D) are edited from the app and saved to the sheet. Column E is no longer used.
var MASTERLIST_TAB = 'Masterlist';
// Starting values only, written once when the tab is created. Maintenance per km starts blank.
var MASTERLIST_DEFAULTS = [
  [16, 69, 300, 1.5, ''],
  [70, 199, 250, 2, ''],
  [200, 299, 200, 3, ''],
  [300, 399, 200, 3, ''],
  [400, '', 200, 3, '']
];

// One-time change: "200 km & above" becomes 200–299, 300–399 and 400 & above.
// The two new brackets start with the 200 km bracket's values; edit them in the Masterlist tab.
function splitMasterlist400_(sh) {
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('ML_SPLIT_400_V1')) return;
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (props.getProperty('ML_SPLIT_400_V1')) return;
    var values = sh.getDataRange().getValues();
    var open200 = -1, beyond = false;
    for (var i = 1; i < values.length; i++) {
      var min = cellNum_(values[i][0]);
      if (min === null) continue;
      if (min === 200 && cellNum_(values[i][1]) === null) open200 = i;
      else if (min > 200) beyond = true;
    }
    if (open200 > 0 && !beyond) {
      var v = values[open200];
      sh.getRange(open200 + 1, 2).setValue(299);
      sh.getRange(sh.getLastRow() + 1, 1, 2, 4).setValues([[300, 399, v[2], v[3]], [400, '', v[2], v[3]]]);
      formatMasterlist_(sh);
    }
    props.setProperty('ML_SPLIT_400_V1', '1');
  } finally { lock.releaseLock(); }
}

function getMasterlistSheet_() {
  var ss = dmSs_();
  var sh = ss.getSheetByName(MASTERLIST_TAB);
  if (!sh) sh = ss.insertSheet(MASTERLIST_TAB);
  if (sh.getLastRow() < 2) {
    var rows = [['Min Km (one way)', 'Max Km (blank = and above)', 'Variable per Excess Km (PHP)',
                 'Fuel Efficiency (km/L)', 'Maintenance per Km (PHP)']].concat(MASTERLIST_DEFAULTS);
    sh.getRange(1, 1, rows.length, 5).setValues(rows);
    sh.getRange(1, 1, 1, 5).setFontWeight('bold');
    sh.setFrozenRows(1);
    formatMasterlist_(sh);
  }
  splitMasterlist400_(sh);
  return sh;
}

function formatMasterlist_(sh) {
  var n = Math.max(1, sh.getLastRow() - 1);
  sh.getRange(2, 3, n, 1).setNumberFormat('#,##0.00');
  sh.getRange(2, 4, n, 1).setNumberFormat('0.00');
  sh.getRange(2, 5, n, 1).setNumberFormat('#,##0.00');
}

function cellNum_(v) {
  if (v === '' || v === null || v === undefined) return null;
  var n = Number(v);
  return isNaN(n) ? null : n;
}

// All brackets, lowest Min Km first
function readMasterlist_() {
  var values = getMasterlistSheet_().getDataRange().getValues();
  var out = [];
  for (var i = 1; i < values.length; i++) {
    var min = cellNum_(values[i][0]);
    if (min === null) continue;
    var max = cellNum_(values[i][1]);
    out.push({
      row: i + 1,
      minKm: min,
      maxKm: max,
      label: max ? min + ' – ' + max + ' km' : min + ' km & above',
      variablePerKm: cellNum_(values[i][2]),
      kmPerLiter: cellNum_(values[i][3]),
      maintPerKm: cellNum_(values[i][4])
    });
  }
  out.sort(function (a, b) { return a.minKm - b.minKm; });
  return out;
}

// Highest bracket whose Min Km the trip reaches. Trips below the first bracket
// (within the covered km) use the first bracket's fuel efficiency.
function getMasterlistBracket_(km) {
  var rows = readMasterlist_();
  if (!rows.length) throw new Error('The Masterlist has no km brackets. Add them in the Masterlist sheet, then try again.');
  var b = rows[0];
  for (var i = 0; i < rows.length; i++) {
    if (km >= rows[i].minKm) b = rows[i];
  }
  var missing = [];
  if (b.variablePerKm === null) missing.push('variable rate');
  if (!(b.kmPerLiter > 0)) missing.push('fuel efficiency');
  if (missing.length) {
    throw new Error('The ' + b.label + ' bracket in the Masterlist has no ' + missing.join(' or ')
      + ' set. Fill it in the Masterlist tab, then try again.');
  }
  return { bracket: b, rows: rows };
}

// Called by the app's Masterlist tab.
function getMasterlist() {
  teamOnly_();
  return {
    rows: readMasterlist_(),
    coveredKm: rateCard_().coveredKm,
    url: 'https://docs.google.com/spreadsheets/d/' + DRIVER_MATRIX_ID + '/edit#gid=' + getMasterlistSheet_().getSheetId()
  };
}

function masterCell_(v, name) {
  if (v === '' || v === null || v === undefined) return '';
  var n = Number(v);
  if (isNaN(n) || n < 0) throw new Error(name + ' must be a number of 0 or more.');
  return n;
}

// rows: [{ minKm: 16, maxKm: 69, variablePerKm: 300, kmPerLiter: 1.5 }, ...] — the whole list, any order.
// Max Km blank = "and above" (last bracket only). Brackets must follow on with no gaps or overlaps.
// Everything is checked before anything is written; then the sheet's bracket rows are replaced.
function saveMasterlist(rows) {
  teamOnly_();
  var list = (rows || []).map(function (r) {
    var min = Number(r.minKm);
    var max = r.maxKm === '' || r.maxKm === null || r.maxKm === undefined ? null : Number(r.maxKm);
    if (!(min >= 1) || Math.floor(min) !== min) throw new Error('Each bracket needs a whole-number Min km of 1 or more.');
    if (max !== null && (!(max >= min) || Math.floor(max) !== max)) throw new Error('Max km must be a whole number, at least the Min km (bracket from ' + min + ' km).');
    var b = { minKm: min, maxKm: max,
              variablePerKm: masterCell_(r.variablePerKm, 'Variable rate'),
              kmPerLiter: masterCell_(r.kmPerLiter, 'Fuel efficiency') };
    if (b.kmPerLiter === 0) throw new Error('Fuel efficiency must be greater than 0.');
    return b;
  });
  if (!list.length) throw new Error('Keep at least one bracket.');
  list.sort(function (a, b) { return a.minKm - b.minKm; });
  for (var i = 0; i < list.length; i++) {
    var b = list[i], next = list[i + 1];
    if (!next) break;
    if (b.maxKm === null) throw new Error('Only the last bracket can be "and above". Set a Max km for the ' + b.minKm + ' km bracket.');
    if (next.minKm !== b.maxKm + 1) {
      throw new Error('Brackets must follow on: after ' + b.minKm + '–' + b.maxKm + ' km the next should start at ' + (b.maxKm + 1) + ' km, not ' + next.minKm + ' km.');
    }
  }
  var sh = getMasterlistSheet_();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var last = sh.getLastRow();
    if (last >= 2) sh.getRange(2, 1, last - 1, 5).clearContent();
    sh.getRange(2, 1, list.length, 5).setValues(list.map(function (b) {
      return [b.minKm, b.maxKm === null ? '' : b.maxKm, b.variablePerKm, b.kmPerLiter, ''];
    }));
    formatMasterlist_(sh);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return getMasterlist();
}

// ---------- Driver Rate Matrix (shown in the app's "Driver rate matrix" tab) ----------
var DRIVER_MATRIX_TAB = 'Driver Rate Matrix';
// [min km, max km, default driver rate per trip]
// 1–15 km = ₱1,300; 16–50 km = ₱2,000; then +₱1,250 per bracket, up to 600 km.
// These are starting values only: edit them in the app's Driver rate matrix tab or in the sheet.
var DRIVER_MATRIX_BRACKETS = [
  [1, 15, 1300], [16, 50, 2000], [51, 100, 3250], [101, 150, 4500], [151, 200, 5750],
  [201, 250, 7000], [251, 300, 8250], [301, 350, 9500], [351, 400, 10750],
  [401, 450, 12000], [451, 500, 13250], [501, 550, 14500], [551, 600, 15750]
];

// Finds the matrix tab (renaming the first tab if needed).
// Seeds the brackets if the tab is empty, and fills the default rates only while
// the whole rate column is blank, so rates saved later are never overwritten.
// Brackets beyond the sheet's farthest distance (e.g. 501–600 km) are added at the end.
function getMatrixSheet_() {
  var ss = dmSs_();
  var sh = ss.getSheetByName(DRIVER_MATRIX_TAB);
  if (!sh) {
    sh = ss.getSheets()[0];
    sh.setName(DRIVER_MATRIX_TAB);
  }
  if (sh.getLastRow() < 2) {
    var rows = [['Min Km', 'Max Km', 'Bracket (One Way)', 'Driver Rate (PHP)']];
    DRIVER_MATRIX_BRACKETS.forEach(function (b) { rows.push([b[0], b[1], b[0] + ' - ' + b[1] + ' km', b[2]]); });
    sh.getRange(1, 1, rows.length, 4).setValues(rows);
    sh.getRange(1, 1, 1, 4).setFontWeight('bold');
    sh.getRange(2, 4, rows.length - 1, 1).setNumberFormat('#,##0.00');
    sh.setFrozenRows(1);
    return sh;
  }

  var values = sh.getDataRange().getValues();

  // Add default brackets that start past the farthest bracket already in the sheet
  // (only until the brackets have been edited from the app; after that the app's list is the whole list)
  var farthest = 0;
  if (PropertiesService.getScriptProperties().getProperty('DM_BRACKETS_EDITED')) farthest = Infinity;
  for (var m = 1; m < values.length; m++) farthest = Math.max(farthest, Number(values[m][1]) || 0);
  var extra = DRIVER_MATRIX_BRACKETS.filter(function (b) { return b[0] > farthest; });
  if (farthest > 0 && extra.length) {
    var start = sh.getLastRow() + 1;
    sh.getRange(start, 1, extra.length, 4).setValues(extra.map(function (b) {
      return [b[0], b[1], b[0] + ' - ' + b[1] + ' km', b[2]];
    }));
    sh.getRange(start, 4, extra.length, 1).setNumberFormat('#,##0.00');
    values = sh.getDataRange().getValues();
  }

  var allBlank = true;
  for (var i = 1; i < values.length; i++) {
    if (values[i][3] !== '' && values[i][3] !== null) { allBlank = false; break; }
  }
  if (allBlank) {
    for (var r = 1; r < values.length; r++) {
      var min = Number(values[r][0]), max = Number(values[r][1]);
      for (var k = 0; k < DRIVER_MATRIX_BRACKETS.length; k++) {
        if (DRIVER_MATRIX_BRACKETS[k][0] === min && DRIVER_MATRIX_BRACKETS[k][1] === max) {
          sh.getRange(r + 1, 4).setValue(DRIVER_MATRIX_BRACKETS[k][2]);
        }
      }
    }
    sh.getRange(2, 4, values.length - 1, 1).setNumberFormat('#,##0.00');
  }
  return sh;
}

// Called by the app's Driver rate matrix tab.
function getDriverMatrix() {
  teamOnly_();
  var values = getMatrixSheet_().getDataRange().getValues();
  var out = [];
  for (var i = 1; i < values.length; i++) {
    var min = cellNum_(values[i][0]);
    var max = cellNum_(values[i][1]);
    if (min === null) continue;
    var rate = values[i][3];
    out.push({
      row: i + 1,
      min: min,
      max: max,
      label: matrixLabel_(min, max),
      rate: (rate === '' || rate === null) ? null : Number(rate)
    });
  }
  out.sort(function (a, b) { return a.min - b.min; });
  return { rows: out, url: 'https://docs.google.com/spreadsheets/d/' + DRIVER_MATRIX_ID + '/edit' };
}
function matrixLabel_(min, max) { return max === null ? min + ' km & above' : min + ' – ' + max + ' km'; }

// rows: [{ minKm, maxKm, rate }, ...] — the whole list, any order. Max km blank = "and above" (last bracket only).
// Brackets must follow on with no gaps or overlaps. Blank rate clears the cell.
// Everything is checked before anything is written; then the sheet's bracket rows are replaced.
function saveDriverMatrix(rows) {
  teamOnly_();
  var list = (rows || []).map(function (r) {
    var min = Number(r.minKm);
    var max = r.maxKm === '' || r.maxKm === null || r.maxKm === undefined ? null : Number(r.maxKm);
    if (!(min >= 1) || Math.floor(min) !== min) throw new Error('Each bracket needs a whole-number Min km of 1 or more.');
    if (max !== null && (!(max >= min) || Math.floor(max) !== max)) throw new Error('Max km must be a whole number, at least the Min km (bracket from ' + min + ' km).');
    var rate = (r.rate === '' || r.rate === null || r.rate === undefined) ? '' : Number(r.rate);
    if (rate !== '' && (isNaN(rate) || rate < 0)) throw new Error('Driver rates must be numbers of 0 or more.');
    return { min: min, max: max, rate: rate };
  });
  if (!list.length) throw new Error('Keep at least one bracket.');
  list.sort(function (a, b) { return a.min - b.min; });
  for (var i = 0; i < list.length - 1; i++) {
    var b = list[i], next = list[i + 1];
    if (b.max === null) throw new Error('Only the last bracket can be "and above". Set a Max km for the ' + b.min + ' km bracket.');
    if (next.min !== b.max + 1) {
      throw new Error('Brackets must follow on: after ' + b.min + '–' + b.max + ' km the next should start at ' + (b.max + 1) + ' km, not ' + next.min + ' km.');
    }
  }
  var sh = getMatrixSheet_();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var last = sh.getLastRow();
    if (last >= 2) sh.getRange(2, 1, last - 1, 4).clearContent();
    sh.getRange(2, 1, list.length, 4).setValues(list.map(function (b) {
      return [b.min, b.max === null ? '' : b.max, matrixLabel_(b.min, b.max), b.rate];
    }));
    sh.getRange(2, 4, list.length, 1).setNumberFormat('#,##0.00');
    PropertiesService.getScriptProperties().setProperty('DM_BRACKETS_EDITED', '1');
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return getDriverMatrix();
}

// ---------- Tolls, Class 3 (shown in the Trip costs section of the calculator) ----------
// Stored in the driver matrix spreadsheet, tab "Toll Rates (Class 3)":
// A = Expressway, B = Direction (Northbound / Southbound from Manila), C = Entry, D = Exit, E = Toll (PHP).
// One row covers both directions unless the reverse trip has its own row.
// Seeded from the TRB Class 3 matrices (via expressway.ph, February 2026, VAT included). Edit rates in the sheet.
var TOLL_TAB = 'Toll Rates (Class 3)';
// Trailers never use the elevated Skyway (Stages 1–3) or NAIAX: their rows are removed from the toll sheet once and
// ignored if added back. SLEX rows are the at-grade SLEX; the expressway is named "SLEX/MCX" (was "SLEX/Skyway/MCX").
var SKYWAY_ONLY_PLAZAS = ['Buendia', 'Magallanes (Skyway)', 'Amorsolo', 'C-5', 'Skyway-NAIAX Interchange'];
function tollName_(name) {
  name = String(name || '').trim();
  return /^SLEX\s*\/\s*Skyway\s*\/\s*MCX$/i.test(name) ? 'SLEX/MCX' : name;
}
function isSkywayToll_(name, a, b) {
  name = tollName_(name);
  if (/skyway|naiax|naia expressway/i.test(name)) return true;
  if (name !== 'SLEX/MCX') return false;
  return SKYWAY_ONLY_PLAZAS.indexOf(String(a || '').trim()) >= 0 || SKYWAY_ONLY_PLAZAS.indexOf(String(b || '').trim()) >= 0;
}
// One-time clean-up of the toll sheet and route sheets (Skyway / NAIAX rows out, SLEX/Skyway/MCX renamed)
function removeSkywayTolls_(sh) {
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('tolls_no_skyway_v1')) return;
  var values = sh.getDataRange().getValues();
  if (values.length > 1) {
    var keep = [values[0]], changed = false;
    for (var i = 1; i < values.length; i++) {
      var r = values[i];
      if (String(r[0]).trim() && isSkywayToll_(r[0], r[2], r[3])) { changed = true; continue; }
      if (tollName_(r[0]) !== String(r[0]).trim()) { r[0] = tollName_(r[0]); changed = true; }
      keep.push(r);
    }
    if (changed) {
      sh.getRange(1, 1, values.length, values[0].length).clearContent();
      sh.getRange(1, 1, keep.length, keep[0].length).setValues(keep);
    }
  }
  var ss = dmSs_();
  (typeof ROUTE_TABS !== 'undefined' ? ROUTE_TABS : []).forEach(function (name) {
    var rs = ss.getSheetByName(name);
    if (!rs || rs.getLastRow() < 2) return;
    var rng = rs.getRange(2, 9, rs.getLastRow() - 1, 3);
    var v = rng.getValues(), hit = false;
    v.forEach(function (row) {
      for (var c = 0; c < row.length; c++) {
        var t = String(row[c]).replace(/SLEX\s*\/\s*Skyway\s*\/\s*MCX/gi, 'SLEX/MCX');
        if (t !== String(row[c])) { row[c] = t; hit = true; }
      }
    });
    if (hit) rng.setValues(v);
  });
  props.setProperty('tolls_no_skyway_v1', '1');
}

// n = expressway, d = direction from Manila, o = plazas in order going away from Manila,
// p = [entry index, exit index, Class 3 toll]
var TOLL_SEED = [
  {"n":"NLEX Harbor Link","d":"north","o":["R-10/Port of Manila","Harbor Link Interchange","Malabon/Dagat-Dagatan","C-3 Road/5th Ave.","Karuhatan/Valenzuela"],"p":[[4,3,238],[4,0,238],[4,2,238],[3,1,238],[0,1,238]]},
  {"n":"NLEX/SCTEX","d":"north","o":["Balintawak","Mindanao Ave.","Karuhatan","Valenzuela","Meycauayan","Marilao","Ciudad de Victoria","Bocaue","Tambubong","Balagtas","Tabang","Sta. Rita","Pulilan","San Simon","San Fernando","Mexico","Angeles","Dau","Sta. Ines","Mabalacat (Mabiga)","Clark South","Porac","Floridablanca","Dinalupihan","Tipo/Subic","Clark North","Dolores","Bamban/New Clark City","Concepcion","Hacienda Luisita","Tarlac"],"p":[[0,1,254],[2,1,254],[3,1,254],[4,1,254],[5,1,254],[6,1,288],[7,1,315],[8,1,330],[9,1,408],[11,1,493],[12,1,605],[13,1,797],[14,1,943],[15,1,1059],[16,1,1198],[17,1,1232],[24,1,2569],[23,1,2193],[22,1,1824],[21,1,1555],[20,1,1352],[19,1,1319],[25,1,1400],[26,1,1430],[27,1,1561],[28,1,1635],[29,1,1912],[10,1,471],[18,1,1319],[0,2,254],[3,2,254],[4,2,254],[5,2,254],[6,2,288],[7,2,315],[8,2,330],[9,2,408],[11,2,493],[12,2,605],[13,2,797],[14,2,943],[15,2,1059],[16,2,1198],[17,2,1232],[24,2,2569],[23,2,2193],[22,2,1824],[21,2,1555],[20,2,1352],[19,2,1319],[25,2,1400],[26,2,1430],[27,2,1561],[28,2,1635],[29,2,1912],[10,2,471],[18,2,1319],[0,3,254],[4,3,254],[5,3,254],[6,3,288],[7,3,315],[8,3,330],[9,3,408],[11,3,493],[12,3,605],[13,3,797],[14,3,943],[15,3,1059],[16,3,1198],[17,3,1232],[24,3,2569],[23,3,2193],[22,3,1824],[21,3,1555],[20,3,1352],[19,3,1319],[25,3,1400],[26,3,1430],[27,3,1561],[28,3,1635],[29,3,1912],[10,3,471],[18,3,1319],[0,4,254],[5,4,254],[6,4,288],[7,4,315],[8,4,330],[9,4,408],[11,4,493],[12,4,605],[13,4,797],[14,4,943],[15,4,1059],[16,4,1198],[17,4,1232],[24,4,2569],[23,4,2193],[22,4,1824],[21,4,1555],[20,4,1352],[19,4,1319],[25,4,1400],[26,4,1430],[27,4,1561],[28,4,1635],[29,4,1912],[10,4,471],[18,4,1319],[0,5,254],[6,5,288],[7,5,315],[8,5,330],[9,5,408],[11,5,493],[12,5,605],[13,5,797],[14,5,943],[15,5,1059],[16,5,1198],[17,5,1232],[24,5,2569],[23,5,2193],[22,5,1824],[21,5,1555],[20,5,1352],[19,5,1319],[25,5,1400],[26,5,1430],[27,5,1561],[28,5,1635],[29,5,1912],[10,5,471],[18,5,1319],[0,6,288],[7,6,28],[8,6,43],[9,6,120],[11,6,205],[12,6,317],[13,6,509],[14,6,655],[15,6,771],[16,6,910],[17,6,944],[24,6,2281],[23,6,1905],[22,6,1536],[21,6,1267],[20,6,1064],[19,6,1031],[25,6,1112],[26,6,1142],[27,6,1273],[28,6,1347],[29,6,1624],[10,6,183],[18,6,1031],[0,7,315],[8,7,15],[9,7,93],[11,7,177],[12,7,290],[13,7,481],[14,7,627],[15,7,744],[16,7,882],[17,7,916],[24,7,2253],[23,7,1877],[22,7,1508],[21,7,1239],[20,7,1036],[19,7,1003],[25,7,1084],[26,7,1114],[27,7,1245],[28,7,1319],[29,7,1596],[10,7,155],[18,7,1003],[0,8,330],[9,8,78],[11,8,162],[12,8,275],[13,8,466],[14,8,613],[15,8,729],[16,8,868],[17,8,901],[24,8,2238],[23,8,1862],[22,8,1493],[21,8,1224],[20,8,1021],[19,8,988],[25,8,1069],[26,8,1099],[27,8,1230],[28,8,1304],[29,8,1581],[10,8,140],[18,8,988],[0,9,408],[11,9,85],[12,9,197],[13,9,389],[14,9,535],[15,9,651],[16,9,790],[17,9,824],[24,9,2161],[23,9,1785],[22,9,1416],[21,9,1147],[20,9,944],[19,9,911],[25,9,992],[26,9,1022],[27,9,1153],[28,9,1227],[29,9,1504],[10,9,63],[18,9,911],[0,10,471],[0,11,493],[12,11,112],[13,11,304],[14,11,450],[15,11,566],[16,11,705],[17,11,739],[24,11,2076],[23,11,1700],[22,11,1331],[21,11,1062],[20,11,859],[19,11,826],[25,11,907],[26,11,937],[27,11,1068],[28,11,1142],[29,11,1419],[18,11,826],[0,12,605],[13,12,192],[14,12,338],[15,12,454],[16,12,593],[17,12,626],[24,12,1963],[23,12,1587],[22,12,1218],[21,12,949],[20,12,746],[19,12,713],[25,12,794],[26,12,824],[27,12,955],[28,12,1029],[29,12,1306],[18,12,713],[0,13,797],[14,13,146],[15,13,262],[16,13,401],[17,13,435],[24,13,1772],[23,13,1396],[22,13,1027],[21,13,758],[20,13,555],[19,13,522],[25,13,603],[26,13,633],[27,13,764],[28,13,838],[29,13,1115],[18,13,522],[0,14,943],[15,14,116],[16,14,255],[17,14,289],[24,14,1626],[23,14,1250],[22,14,881],[21,14,612],[20,14,409],[19,14,376],[25,14,457],[26,14,487],[27,14,618],[28,14,692],[29,14,969],[18,14,376],[0,15,1059],[16,15,139],[17,15,172],[24,15,1509],[23,15,1133],[22,15,764],[21,15,495],[20,15,292],[19,15,259],[25,15,340],[26,15,370],[27,15,501],[28,15,575],[29,15,852],[18,15,259],[0,16,1198],[17,16,34],[24,16,1371],[23,16,995],[22,16,626],[21,16,357],[20,16,154],[19,16,121],[25,16,202],[26,16,232],[27,16,363],[28,16,437],[29,16,714],[18,16,121],[0,17,1232],[24,17,1337],[23,17,961],[22,17,592],[21,17,323],[20,17,120],[19,17,87],[25,17,168],[26,17,198],[27,17,329],[28,17,403],[29,17,680],[18,17,87],[0,18,1319],[0,24,2569],[23,24,377],[22,24,745],[21,24,1015],[20,24,1217],[19,24,1250],[25,24,1332],[26,24,1362],[27,24,1493],[28,24,1567],[29,24,1843],[0,23,2193],[22,23,369],[21,23,638],[20,23,841],[19,23,874],[25,23,955],[26,23,985],[27,23,1116],[28,23,1190],[29,23,1467],[0,22,1824],[21,22,269],[20,22,472],[19,22,505],[25,22,587],[26,22,617],[27,22,748],[28,22,821],[29,22,1098],[0,21,1555],[20,21,203],[19,21,236],[25,21,317],[26,21,347],[27,21,478],[28,21,552],[29,21,829],[0,20,1352],[19,20,33],[25,20,114],[26,20,144],[27,20,275],[28,20,349],[29,20,626],[0,19,1319],[25,19,81],[26,19,111],[27,19,242],[28,19,316],[29,19,593],[0,25,1400],[26,25,30],[27,25,161],[28,25,235],[29,25,512],[0,26,1430],[27,26,131],[28,26,205],[29,26,481],[0,27,1561],[28,27,74],[29,27,350],[0,28,1635],[29,28,277],[0,29,1912],[0,30,2008],[1,30,2008],[2,30,2008],[3,30,2008],[4,30,2008],[5,30,2008],[6,30,1720],[7,30,1692],[8,30,1677],[9,30,1600],[11,30,1515],[12,30,1402],[13,30,1211],[14,30,1065],[15,30,948],[16,30,810],[17,30,776],[24,30,1940],[23,30,1563],[22,30,1195],[21,30,925],[20,30,722],[19,30,689],[25,30,608],[26,30,578],[27,30,447],[28,30,373],[29,30,96]]},
  {"n":"NLEX Connector","d":"both","o":["Magsaysay","España","C-3 Road/5th Ave."],"p":[[1,0,418],[1,2,418],[0,2,418]]},
  {"n":"TPLEX","d":"north","o":["La Paz","Victoria","Gerona","Paniqui","Moncada","Carmen","Urdaneta","Binalonan","Pozorrubio","Sison","Rosario/Baguio"],"p":[[0,1,91],[2,1,84],[3,1,146],[4,1,206],[5,1,401],[6,1,557],[7,1,614],[8,1,719],[9,1,781],[0,2,175],[3,2,62],[4,2,122],[5,2,317],[6,2,473],[7,2,530],[8,2,635],[9,2,697],[0,3,237],[4,3,60],[5,3,255],[6,3,411],[7,3,468],[8,3,573],[9,3,635],[0,4,396],[5,4,195],[6,4,351],[7,4,408],[8,4,514],[9,4,575],[0,5,492],[6,5,156],[7,5,213],[8,5,318],[9,5,380],[0,6,648],[7,6,57],[8,6,162],[9,6,224],[0,7,704],[8,7,106],[9,7,167],[0,8,810],[9,8,62],[0,9,871],[0,10,933],[1,10,843],[2,10,759],[3,10,697],[4,10,637],[5,10,442],[6,10,286],[7,10,229],[8,10,124],[9,10,62]]},
  {"n":"SLEX/MCX","d":"south","o":["Buendia","Magallanes","Magallanes (Skyway)","Amorsolo","C-5","Merville","Skyway-NAIAX Interchange","Bicutan","Don Bosco","Sucat","Alabang","Filinvest","MCX","Susana Heights","San Pedro","Southwoods","Carmona","Mamplasan","Sta. Rosa","ABI/Greenfield","Cabuyao","Silangan","Calamba"],"p":[[7,0,218],[6,0,0],[9,0,356],[10,0,493],[12,0,626],[13,0,556],[14,0,577],[15,0,630],[16,0,650],[17,0,685],[18,0,717],[19,0,761],[20,0,790],[21,0,809],[22,0,872],[7,3,218],[6,3,0],[9,3,356],[10,3,493],[12,3,626],[13,3,556],[14,3,577],[15,3,630],[16,3,650],[17,3,685],[18,3,717],[19,3,761],[20,3,790],[21,3,809],[22,3,872],[1,5,147],[7,8,218],[6,8,0],[9,8,356],[10,8,493],[12,8,626],[13,8,556],[14,8,577],[15,8,630],[16,8,650],[17,8,685],[18,8,717],[19,8,761],[20,8,790],[21,8,809],[22,8,872],[1,7,147],[4,7,147],[2,7,218],[6,7,218],[9,7,104],[10,7,208],[11,7,225],[12,7,341],[13,7,271],[14,7,292],[15,7,345],[16,7,365],[17,7,400],[18,7,432],[19,7,476],[20,7,505],[21,7,524],[22,7,587],[6,2,0],[9,2,356],[10,2,493],[12,2,626],[13,2,556],[14,2,577],[15,2,630],[16,2,650],[17,2,685],[18,2,717],[19,2,761],[20,2,790],[21,2,809],[22,2,872],[1,9,252],[4,9,252],[6,9,356],[10,9,104],[11,9,121],[12,9,237],[13,9,167],[14,9,188],[15,9,241],[16,9,261],[17,9,296],[18,9,328],[19,9,372],[20,9,401],[21,9,420],[22,9,483],[1,10,356],[4,10,356],[6,10,493],[11,10,17],[12,10,133],[13,10,63],[14,10,84],[15,10,137],[16,10,157],[17,10,192],[18,10,224],[19,10,268],[20,10,297],[21,10,316],[22,10,379],[1,11,373],[4,11,373],[12,11,116],[13,11,46],[14,11,68],[15,11,120],[16,11,141],[17,11,176],[18,11,207],[19,11,252],[20,11,280],[21,11,300],[22,11,362],[1,12,489],[4,12,489],[6,12,626],[13,12,70],[14,12,91],[15,12,144],[16,12,164],[17,12,199],[18,12,231],[19,12,275],[20,12,304],[21,12,323],[22,12,386],[1,13,419],[4,13,419],[6,13,556],[14,13,21],[15,13,74],[16,13,94],[17,13,129],[18,13,161],[19,13,205],[20,13,234],[21,13,253],[22,13,316],[1,14,440],[4,14,440],[6,14,577],[15,14,52],[16,14,73],[17,14,108],[18,14,139],[19,14,184],[20,14,212],[21,14,232],[22,14,295],[1,15,493],[4,15,493],[6,15,630],[16,15,21],[17,15,56],[18,15,87],[19,15,132],[20,15,160],[21,15,180],[22,15,242],[1,16,513],[4,16,513],[6,16,650],[17,16,35],[18,16,66],[19,16,111],[20,16,139],[21,16,159],[22,16,222],[1,17,548],[4,17,548],[6,17,685],[18,17,31],[19,17,76],[20,17,104],[21,17,124],[22,17,187],[1,18,580],[4,18,580],[6,18,717],[19,18,45],[20,18,73],[21,18,93],[22,18,155],[1,19,624],[4,19,624],[6,19,761],[20,19,28],[21,19,48],[22,19,111],[1,20,653],[4,20,653],[6,20,790],[21,20,20],[22,20,82],[1,21,672],[4,21,672],[6,21,809],[22,21,63],[1,22,735],[4,22,735],[6,22,872]]},
  {"n":"STAR Tollway","d":"south","o":["Calamba","Sto. Tomas","Tanauan","Malvar","Sto. Toribio","Lipa","Ibaan","Batangas"],"p":[[0,1,102],[2,1,40],[3,1,87],[4,1,145],[5,1,179],[6,1,270],[0,2,131],[3,2,47],[4,2,105],[5,2,139],[6,2,230],[0,3,174],[4,3,59],[5,3,92],[6,3,183],[0,4,228],[5,4,34],[6,4,125],[0,5,259],[6,5,92],[0,6,343],[0,7,405],[1,7,337],[2,7,297],[3,7,251],[4,7,193],[5,7,159],[6,7,67]]},
  {"n":"CALAX","d":"south","o":["Greenfield/Mamplasan","Technopark","Laguna Blvd.","Sta. Rosa/Tagaytay","Silang East","Silang Interchange"],"p":[[2,1,45],[3,1,89],[4,1,146],[0,2,91],[3,2,43],[4,2,100],[0,3,134],[4,3,83],[0,4,192],[0,5,244],[1,5,199],[2,5,153],[3,5,136],[4,5,52]]},
  {"n":"CAVITEX","d":"south","o":["Parañaque (Roxas Blvd.)","C5 Rd. Ext./C.P. Garcia","Sucat Rd./Dr. A. Santos Ave.","Bacoor/Zapote","Kawit"],"p":[[0,3,117],[4,3,264],[2,3,114],[0,4,381],[2,4,378],[0,1,114],[3,1,114],[4,1,378]]},
];

// Exits used to suggest toll routes from the destination: [expressway, exit, lat, lng, note].
// A few extra points stand for routes that leave the expressway for a long highway run.
var TOLL_EXITS = [
  ['NLEX/SCTEX', 'Valenzuela', 14.705, 120.976], ['NLEX/SCTEX', 'Meycauayan', 14.736, 120.965],
  ['NLEX/SCTEX', 'Marilao', 14.758, 120.951], ['NLEX/SCTEX', 'Ciudad de Victoria', 14.789, 120.940],
  ['NLEX/SCTEX', 'Bocaue', 14.798, 120.933], ['NLEX/SCTEX', 'Tambubong', 14.812, 120.926],
  ['NLEX/SCTEX', 'Balagtas', 14.822, 120.905], ['NLEX/SCTEX', 'Tabang', 14.840, 120.870],
  ['NLEX/SCTEX', 'Sta. Rita', 14.860, 120.853], ['NLEX/SCTEX', 'Pulilan', 14.905, 120.840],
  ['NLEX/SCTEX', 'San Simon', 14.995, 120.777], ['NLEX/SCTEX', 'San Fernando', 15.035, 120.690],
  ['NLEX/SCTEX', 'Mexico', 15.070, 120.700], ['NLEX/SCTEX', 'Angeles', 15.143, 120.593],
  ['NLEX/SCTEX', 'Dau', 15.178, 120.592], ['NLEX/SCTEX', 'Sta. Ines', 15.210, 120.598],
  ['NLEX/SCTEX', 'Mabalacat (Mabiga)', 15.205, 120.570], ['NLEX/SCTEX', 'Clark South', 15.160, 120.540],
  ['NLEX/SCTEX', 'Porac', 15.073, 120.530], ['NLEX/SCTEX', 'Floridablanca', 14.975, 120.490],
  ['NLEX/SCTEX', 'Dinalupihan', 14.876, 120.460], ['NLEX/SCTEX', 'Tipo/Subic', 14.835, 120.320],
  ['NLEX/SCTEX', 'Clark North', 15.235, 120.560], ['NLEX/SCTEX', 'Dolores', 15.268, 120.565],
  ['NLEX/SCTEX', 'Bamban/New Clark City', 15.300, 120.560], ['NLEX/SCTEX', 'Concepcion', 15.330, 120.600],
  ['NLEX/SCTEX', 'Hacienda Luisita', 15.440, 120.615], ['NLEX/SCTEX', 'Tarlac', 15.480, 120.600],
  ['NLEX/SCTEX', 'Tarlac', 15.490, 120.970, 'then CLLEX (toll-free) to Cabanatuan'],
  ['NLEX/SCTEX', 'Tarlac', 15.790, 120.990, 'then CLLEX (toll-free) and Maharlika Hwy north'],
  ['TPLEX', 'Victoria', 15.578, 120.680], ['TPLEX', 'Gerona', 15.607, 120.600],
  ['TPLEX', 'Paniqui', 15.668, 120.580], ['TPLEX', 'Moncada', 15.733, 120.573],
  ['TPLEX', 'Carmen', 15.880, 120.605], ['TPLEX', 'Urdaneta', 15.976, 120.571],
  ['TPLEX', 'Binalonan', 16.050, 120.594], ['TPLEX', 'Pozorrubio', 16.111, 120.545],
  ['TPLEX', 'Sison', 16.170, 120.515], ['TPLEX', 'Rosario/Baguio', 16.230, 120.487],
  ['SLEX/MCX', 'Bicutan', 14.488, 121.045], ['SLEX/MCX', 'Sucat', 14.463, 121.046],
  ['SLEX/MCX', 'Alabang', 14.420, 121.045], ['SLEX/MCX', 'Filinvest', 14.412, 121.042],
  ['SLEX/MCX', 'MCX', 14.395, 121.045], ['SLEX/MCX', 'Susana Heights', 14.375, 121.050],
  ['SLEX/MCX', 'San Pedro', 14.358, 121.058], ['SLEX/MCX', 'Southwoods', 14.330, 121.066],
  ['SLEX/MCX', 'Carmona', 14.310, 121.070], ['SLEX/MCX', 'Mamplasan', 14.290, 121.077],
  ['SLEX/MCX', 'Sta. Rosa', 14.268, 121.093], ['SLEX/MCX', 'ABI/Greenfield', 14.252, 121.112],
  ['SLEX/MCX', 'Cabuyao', 14.240, 121.130], ['SLEX/MCX', 'Silangan', 14.225, 121.150],
  ['SLEX/MCX', 'Calamba', 14.205, 121.160],
  ['STAR Tollway', 'Sto. Tomas', 14.110, 121.145], ['STAR Tollway', 'Tanauan', 14.085, 121.130],
  ['STAR Tollway', 'Malvar', 14.045, 121.160], ['STAR Tollway', 'Sto. Toribio', 13.990, 121.145],
  ['STAR Tollway', 'Lipa', 13.945, 121.150], ['STAR Tollway', 'Ibaan', 13.830, 121.135],
  ['STAR Tollway', 'Batangas', 13.770, 121.065],
  ['STAR Tollway', 'Sto. Tomas', 13.940, 121.620, 'then Maharlika Hwy to Quezon and Bicol'],
  ['STAR Tollway', 'Sto. Tomas', 13.620, 123.190, 'then Maharlika Hwy to Quezon and Bicol'],
  ['CALAX', 'Laguna Blvd.', 14.250, 121.035],
  ['CALAX', 'Sta. Rosa/Tagaytay', 14.228, 121.012], ['CALAX', 'Silang East', 14.210, 120.990],
  ['CALAX', 'Silang Interchange', 14.218, 120.960],
  ['CAVITEX', 'Bacoor/Zapote', 14.462, 120.962],
  ['CAVITEX', 'Kawit', 14.442, 120.900]
];

// How a trailer gets from Manila Port to an exit on each expressway. '*' is the exit itself.
var TOLL_CHAINS = {
  'NLEX/SCTEX':      [['NLEX Harbor Link', 'R-10/Port of Manila', 'Karuhatan/Valenzuela'], ['NLEX/SCTEX', 'Karuhatan', '*']],
  'TPLEX':           [['NLEX Harbor Link', 'R-10/Port of Manila', 'Karuhatan/Valenzuela'], ['NLEX/SCTEX', 'Karuhatan', 'Tarlac'],
                      ['TPLEX', 'La Paz', '*']],
  // Southbound: San Marcelino and Osmeña Highway at grade (no tolls), then SLEX from Magallanes; Cavite via Roxas Blvd
  'SLEX/MCX': [['SLEX/MCX', 'Magallanes', '*']],
  'STAR Tollway':    [['SLEX/MCX', 'Magallanes', 'Calamba'],
                      ['STAR Tollway', 'Calamba', '*']],
  'CALAX':           [['SLEX/MCX', 'Magallanes', 'Mamplasan'],
                      ['CALAX', 'Greenfield/Mamplasan', '*']],
  'CAVITEX':         [['CAVITEX', 'Parañaque (Roxas Blvd.)', '*']]
};

function getTollSheet_() {
  var ss = dmSs_();
  var sh = ss.getSheetByName(TOLL_TAB);
  if (!sh) sh = ss.insertSheet(TOLL_TAB);
  if (sh.getLastRow() < 2) {
    var rows = [['Expressway', 'Direction from Manila', 'Entry', 'Exit', 'Toll Class 3 (PHP)']];
    TOLL_SEED.forEach(function (x) {
      x.p.forEach(function (p) {
        if (!isSkywayToll_(x.n, x.o[p[0]], x.o[p[1]])) rows.push([x.n, dirLabel_(x.d), x.o[p[0]], x.o[p[1]], p[2]]);
      });
    });
    sh.getRange(1, 1, rows.length, 5).setValues(rows);
    sh.getRange(1, 1, 1, 5).setFontWeight('bold');
    sh.getRange(2, 5, rows.length - 1, 1).setNumberFormat('#,##0.00');
    sh.setFrozenRows(1);
    sh.autoResizeColumns(1, 4);
  }
  return sh;
}

// Called by the app when it opens: all Class 3 toll rates, plus the data for route suggestions.
// Sent as JSON text, which google.script.run passes through reliably whatever the content.
function getTollRates() {
  return JSON.stringify(readTollRates_());
}

// RUN THIS from the Apps Script editor to check the toll database (select testTolls, then Run).
// It creates the "Toll Rates (Class 3)" tab if needed and logs what it found.
function testTolls() {
  var d = readTollRates_();
  var count = 0;
  d.expressways.forEach(function (x) { count += Object.keys(x.rates).length; });
  Logger.log('Toll rates OK: ' + d.expressways.length + ' expressways, ' + count + ' rates. Sheet: ' + d.url);
}

function dirLabel_(d) { return d === 'south' ? 'Southbound' : (d === 'both' ? 'Both directions' : 'Northbound'); }

function readTollRates_() {
  var sh = getTollSheet_();
  try { removeSkywayTolls_(sh); } catch (e) { console.error('Skyway toll clean-up: ' + e.message); }
  var values = sh.getDataRange().getValues();
  // Sheets seeded before the trailer route change list the NLEX Connector as northbound only: fix once
  for (var r = 1; r < values.length; r++) {
    if (String(values[r][0]).trim() === 'NLEX Connector' && !/both/i.test(String(values[r][1]))) {
      sh.getRange(r + 1, 2).setValue('Both directions');
      values[r][1] = 'Both directions';
    }
  }
  var byName = {}, list = [];
  for (var i = 1; i < values.length; i++) {
    var name = tollName_(values[i][0]);
    var a = String(values[i][2] || '').trim();
    var b = String(values[i][3] || '').trim();
    if (isSkywayToll_(name, a, b)) continue;   // trailers never use the Skyway or NAIAX
    var t = values[i][4];
    if (!name || !a || !b || a === b || t === '' || t === null || isNaN(Number(t))) continue;
    var x = byName[name];
    if (!x) {
      var dirText = String(values[i][1]);
      x = byName[name] = { name: name, dir: /both/i.test(dirText) ? 'both' : (/south/i.test(dirText) ? 'south' : 'north'),
                           points: [], rates: {} };
      list.push(x);
    }
    x.rates[a + '|' + b] = Number(t);
    if (x.points.indexOf(a) < 0) x.points.push(a);
    if (x.points.indexOf(b) < 0) x.points.push(b);
  }
  // Plazas in order going away from Manila; plazas added in the sheet go at the end
  list.forEach(function (x) {
    var seed = null;
    for (var k = 0; k < TOLL_SEED.length; k++) if (TOLL_SEED[k].n === x.name) seed = TOLL_SEED[k];
    if (!seed) return;
    var ordered = seed.o.filter(function (p) { return x.points.indexOf(p) >= 0; });
    x.points = ordered.concat(x.points.filter(function (p) { return seed.o.indexOf(p) < 0; }));
  });
  return {
    expressways: list,
    suggest: { exits: TOLL_EXITS, chains: TOLL_CHAINS },
    url: 'https://docs.google.com/spreadsheets/d/' + DRIVER_MATRIX_ID + '/edit#gid=' + sh.getSheetId()
  };
}

// Called by the app when the destination changes: where it is, for the toll suggestions.
function locateDestination(dest) {
  dest = String(dest || '').trim();
  if (!dest) return null;
  var res;
  try {
    res = Maps.newGeocoder().setRegion('ph').geocode(dest);
  } catch (e) {
    throw new Error('Google Maps lookup failed: ' + e.message);
  }
  if (!res || res.status !== 'OK' || !res.results || !res.results.length) return null;
  var r = res.results[0];
  return { lat: r.geometry.location.lat, lng: r.geometry.location.lng, address: r.formatted_address };
}

// Keeps only well-formed toll segments sent by the app.
function cleanTollRoute_(route) {
  if (!Array.isArray(route)) return [];
  return route.slice(0, 12).map(function (s) {
    return {
      expressway: String(s.expressway || '').slice(0, 60),
      entry: String(s.entry || '').slice(0, 60),
      exit: String(s.exit || '').slice(0, 60),
      oneWay: Number(s.oneWay) || 0,
      back: Number(s.back) || 0
    };
  }).filter(function (s) { return s.expressway && s.entry && s.exit; });
}

function tollRouteText_(route) {
  return (route || []).map(function (s) {
    return s.expressway + ': ' + s.entry + ' to ' + s.exit + ' (' + s.oneWay + (s.back !== s.oneWay ? ' / back ' + s.back : '') + ')';
  }).join('; ');
}

// ---------- Brokers, clients and delivery addresses (Brokers & clients tab) ----------
// Tabs in the driver matrix spreadsheet:
//   Brokers:          A = Broker ID, B = Brokerage, C = Contact Person, D = Contact Number, E = Base Rate (PHP),
//                     F = Position, G = Email, H–I = MOA file ID and name, J–K = Truck Agreement file ID and name
//   Clients:          A = Client ID, B = Broker ID, C = Client, D = Contact Number, E = Type, F = Condition, G = Movement,
//                     H = Route (always CLIENT_ROUTE; E–G are no longer used)
//   Client Addresses: A = Address ID, B = Client ID, C = Province, D = City/Municipality, E = Barangay,
//                     F = Lot # / Street / Landmark, G = Full Address, H = City PSGC code
// A client belongs to one brokerage and can have any number of delivery addresses.
// Columns added later (F onwards on Brokers, E onwards on Clients) are filled in on older sheets automatically.
var BROKERS_TAB = 'Brokers';
var CLIENTS_TAB = 'Clients';
var ADDRESSES_TAB = 'Client Addresses';
var BROKER_HEAD = ['Broker ID', 'Brokerage', 'Contact Person', 'Contact Number', 'Base Rate (PHP)',
                   'Position', 'Email', 'MOA File ID', 'MOA File Name', 'Truck Agreement File ID', 'Truck Agreement File Name'];
// Brokerage documents: the column that holds the Drive file ID (the file name is in the next column)
var BROKER_DOCS = { moa: { col: 8, label: 'MOA' }, truck: { col: 10, label: 'Truck Agreement' } };
var MAX_DOC_BYTES = 10 * 1024 * 1024;   // 10 MB per uploaded document
// Google Drive folder for uploaded MOAs and Truck Agreements. Created on the first upload.
var AGREEMENT_FOLDER_NAME = '2C Brokerage Agreements';
var CLIENT_HEAD = ['Client ID', 'Broker ID', 'Client', 'Contact Number', 'Type', 'Condition', 'Movement', 'Route', 'Client Code'];
// Every client's trips are Port to Warehouse, so the client form has no type, condition or movement.
// Columns E–G (Type, Condition, Movement) are left blank; column H holds the route.
var CLIENT_ROUTE = 'Port to Warehouse';
var ADDRESS_HEAD = ['Address ID', 'Client ID', 'Province', 'City/Municipality', 'Barangay',
                    'Lot # / Street / Landmark', 'Full Address', 'City PSGC Code'];

// The driver matrix spreadsheet, opened once per server call (opening it is the slowest step)
var DM_SS_ = null;
function dmSs_() {
  if (!DM_SS_) DM_SS_ = openShared_(DRIVER_MATRIX_ID, 'rates and brokerages');
  return DM_SS_;
}

// ---------- Team access ----------
// The app runs as the person using it, so their emails go out from their own Gmail.
// That also means each person needs edit access to the two spreadsheets and the shared Drive folders.
function openShared_(id, label) {
  try { return SpreadsheetApp.openById(id); }
  catch (e) {
    if (/permission|access/i.test(e.message)) {
      throw new Error('Your Google account (' + (currentUserEmail_() || 'this account')
        + ') does not have access to the 2C ' + label + ' spreadsheet yet. Ask the app owner to add you in Settings → Team, then press Share with team.');
    }
    throw e;
  }
}

// Called by the app's Settings tab (run by the owner): saves the team list, then gives every
// listed account edit access to both spreadsheets and the shared proposal and agreement folders.
// If the folder IDs are blank, the owner's own folders become the shared ones.
function shareWithTeam(teamText) {
  teamOnly_();
  var emails = cleanEmails_(teamText);
  var lower = {};
  emails = emails.filter(function (e) { var k = e.toLowerCase(); if (lower[k]) return false; lower[k] = 1; return true; });
  var updates = { team_emails: emails.join('\n') };
  var s = settings_();
  if (!String(s.proposal_folder_id || '').trim()) updates.proposal_folder_id = namedFolder_('PROPOSAL_FOLDER_ID', PROPOSAL_FOLDER_NAME).getId();
  if (!String(s.agreements_folder_id || '').trim()) updates.agreements_folder_id = namedFolder_('AGREEMENT_FOLDER_ID', AGREEMENT_FOLDER_NAME).getId();
  saveSettings(updates);
  SETTINGS_MEMO_ = null;
  try { CacheService.getScriptCache().remove('settings_v2'); } catch (e) { /* fine */ }
  if (!emails.length) return { shared: [], failed: [], signIns: { sent: [], failed: [] }, settings: getSettings() };
  var signIns = { sent: [], failed: [] };
  try { signIns = withLock_(function () { return sendTeamSignIns_(''); }); } catch (e) { signIns.failed.push('Team sign-ins: ' + e.message); }

  var targets = [
    ['Proposals spreadsheet', function () { return SpreadsheetApp.openById(SHEET_ID); }],
    ['Rates and brokerages spreadsheet', function () { return SpreadsheetApp.openById(DRIVER_MATRIX_ID); }],
    ['Proposal PDFs folder', function () { return getProposalFolder_(); }],
    ['Agreements folder', function () { return getAgreementFolder_(); }]
  ];
  var failed = [];
  targets.forEach(function (t) {
    var item;
    try { item = t[1](); } catch (e) { failed.push(t[0] + ': ' + e.message); return; }
    var already = {};
    try { item.getEditors().forEach(function (u) { already[String(u.getEmail()).toLowerCase()] = 1; }); } catch (e) { /* fine */ }
    var add = emails.filter(function (e) { return !already[e.toLowerCase()]; });
    if (!add.length) return;
    try { item.addEditors(add); }
    catch (e) {   // one bad address should not stop the rest
      add.forEach(function (one) {
        try { item.addEditor(one); } catch (e2) { failed.push(t[0] + ' → ' + one + ': ' + e2.message); }
      });
    }
  });
  return { shared: emails, failed: failed, signIns: signIns, settings: getSettings() };
}

function getListSheet_(name, head) {
  var ss = dmSs_();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, sh.getMaxRows(), head.length).setNumberFormat('@');   // keep IDs and codes as plain text
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function readList_(sh, width) {
  var last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, width).getDisplayValues().map(function (r, i) {
    return { row: i + 2, v: r };
  }).filter(function (x) { return String(x.v[0]).trim() !== ''; });
}

var ID_SEQ_ = 0;
function newId_(prefix) {
  ID_SEQ_++;
  return prefix + Utilities.formatDate(new Date(), 'Asia/Manila', 'yyMMddHHmmss') + (ID_SEQ_ < 10 ? '0' : '') + ID_SEQ_
    + Math.floor(Math.random() * 90 + 10);
}

function clean_(v, max) {
  return String(v === null || v === undefined ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max || 120);
}

function composeAddress_(c) {
  return [c.line, c.barangay, c.city, c.province === 'Metro Manila (NCR)' ? 'Metro Manila' : c.province]
    .filter(function (x) { return x; }).join(', ');
}

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}

function findRow_(sh, width, id) {
  if (!id) return null;
  var rows = readList_(sh, width);
  for (var i = 0; i < rows.length; i++) if (rows[i].v[0] === id) return rows[i];
  return null;
}

function clientsSheet_() {
  var sh = getListSheet_(CLIENTS_TAB, CLIENT_HEAD);
  if (String(sh.getRange(1, 4).getDisplayValue()) === 'Province') migrateClients_(sh);
  fillHeaders_(sh, CLIENT_HEAD);   // older sheets: adds the Type, Condition and Movement headers
  return sh;
}

// Adds any header the tab is missing (columns added since the tab was created)
function fillHeaders_(sh, head) {
  if (sh.getMaxColumns() < head.length) sh.insertColumnsAfter(sh.getMaxColumns(), head.length - sh.getMaxColumns());
  var cur = sh.getRange(1, 1, 1, head.length).getDisplayValues()[0];
  for (var i = 1; i < head.length; i++) {
    if (!cur[i]) sh.getRange(1, i + 1).setValue(head[i]).setFontWeight('bold');
  }
}

function splitList_(s) {
  return String(s || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
}

// Keeps only values from the allowed list, in the list's order
function pickList_(values, allowed) {
  var v = Array.isArray(values) ? values.map(String) : splitList_(values);
  return allowed.filter(function (a) { return v.indexOf(a) >= 0; });
}

// { id, name, url } for a document stored in Drive, or null when none is uploaded
function fileRef_(id, name) {
  id = String(id || '').trim();
  return id ? { id: id, name: String(name || '').trim() || 'Document.pdf', url: 'https://drive.google.com/file/d/' + id + '/view' } : null;
}
function addressesSheet_() {
  var sh = getListSheet_(ADDRESSES_TAB, ADDRESS_HEAD);
  // Keep the PSGC code column as text, or Sheets drops the leading 0 (0105532000 → 105532000)
  // and a Luzon address reads as Mindanao, which made northbound trips come out southbound.
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('ADDR_CODE_TEXT_V1')) {
    var col = sh.getRange(1, 8, sh.getMaxRows(), 1);
    var vals = col.getValues();
    col.setNumberFormat('@');
    for (var i = 1; i < vals.length; i++) if (vals[i][0] !== '') vals[i][0] = psgc_(vals[i][0]);
    col.setValues(vals);
    props.setProperty('ADDR_CODE_TEXT_V1', '1');
  }
  return sh;
}

// A PSGC city code as its full 10 digits ("105532000" → "0105532000")
function psgc_(v) {
  var s = String(v === null || v === undefined ? '' : v).replace(/\D/g, '');
  return s ? ('0000000000' + s).slice(-10) : '';
}

// One-time change from the old layout (one address stored on the client row) to the new one:
// each client keeps its ID, name and broker, and its address moves to the Client Addresses tab.
function migrateClients_(sh) {
  withLock_(function () {
    if (String(sh.getRange(1, 4).getDisplayValue()) !== 'Province') return;   // already done by another run
    var last = sh.getLastRow();
    var old = last >= 2 ? sh.getRange(2, 1, last - 1, 9).getDisplayValues() : [];
    var addr = addressesSheet_();
    var moved = old.filter(function (r) { return r[0] && r[4] && r[5]; }).map(function (r) {
      return [newId_('AD-'), r[0], r[3], r[4], r[5], r[6],
              r[7] || composeAddress_({ line: r[6], barangay: r[5], city: r[4], province: r[3] }), r[8]];
    });
    if (moved.length) addr.getRange(addr.getLastRow() + 1, 1, moved.length, ADDRESS_HEAD.length).setValues(moved);
    sh.getRange(1, 1, Math.max(1, last), 9).clearContent();
    sh.getRange(1, 1, 1, CLIENT_HEAD.length).setValues([CLIENT_HEAD]).setFontWeight('bold');
    if (old.length) sh.getRange(2, 1, old.length, 4).setValues(old.map(function (r) { return [r[0], r[1], r[2], '']; }));
  });
}

function brokersSheet_() {
  var sh = getListSheet_(BROKERS_TAB, BROKER_HEAD);
  fillHeaders_(sh, BROKER_HEAD);   // older sheets: adds base rate, position, email and the document columns
  if (sh.getRange(1, 2).getDisplayValue() === 'Broker') sh.getRange(1, 2).setValue(BROKER_HEAD[1]);
  return sh;
}

function rateNum_(v) { var n = Number(String(v || '').replace(/[^0-9.]/g, '')); return n > 0 ? n : null; }

// Called by the app: every brokerage, client and delivery address.
function getBrokersClients() {
  teamOnly_();
  var brokers = readList_(brokersSheet_(), BROKER_HEAD.length).map(function (x) {
    return { id: x.v[0], name: x.v[1], contactPerson: x.v[2], contactNumber: x.v[3], baseRate: rateNum_(x.v[4]),
             position: x.v[5], email: x.v[6], moa: fileRef_(x.v[7], x.v[8]), truck: fileRef_(x.v[9], x.v[10]),
             portalUsers: [] };
  });
  var clients = readList_(clientsSheet_(), CLIENT_HEAD.length).map(function (x) {
    return { id: x.v[0], brokerId: x.v[1], name: x.v[2], contactNumber: x.v[3], route: CLIENT_ROUTE, code: x.v[8] };
  });
  var addresses = readList_(addressesSheet_(), ADDRESS_HEAD.length).map(function (x) {
    // An address is the city/municipality and province, plus an optional barangay and Lot # / Street / Landmark.
    var a = { id: x.v[0], clientId: x.v[1], province: x.v[2], city: x.v[3], barangay: x.v[4], line: x.v[5],
              cityCode: psgc_(x.v[7]) };
    a.area = composeAddress_({ barangay: a.barangay, city: a.city, province: a.province });
    a.address = composeAddress_(a) || x.v[6];
    // Outside the trucking service area (Visayas, Mindanao, islands): kept in the sheet, left out of the calculator
    try { a.coverage = addressCoverage_(a); } catch (e) { a.coverage = ''; }
    return a;
  });
  if (!BROKER_CALL_) {   // admins see who can sign in to the portal for each brokerage
    var pu = readList_(portalUsersSheet_(), PORTAL_USER_HEAD.length);
    brokers.forEach(function (bk) {
      bk.portalUsers = pu.filter(function (x) { return x.v[1] === bk.id; })
        .map(function (x) { return { email: x.v[0], mustChange: x.v[4] === 'Y', created: x.v[5], lastSignIn: x.v[6] }; });
    });
  }
  var byName = function (a, b) { return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1; };
  brokers.sort(byName);
  clients.sort(byName);
  addresses.sort(function (a, b) { return (a.city + a.address).toLowerCase() < (b.city + b.address).toLowerCase() ? -1 : 1; });
  return { brokers: brokers, clients: clients, addresses: addresses, clientRoute: CLIENT_ROUTE,
           standardBaseRate: rateCard_().baseRate, coveredKm: rateCard_().coveredKm };
}

// b: { id?, name, baseRate, contactPerson, position, contactNumber, email }. No id = new brokerage.
// The MOA and Truck Agreement columns are left as they are; uploadBrokerFile handles those.
function saveBroker(b) {
  teamOnly_();
  return withLock_(function () {
    b = b || {};
    var sh = brokersSheet_();
    var name = clean_(b.name);
    var base = b.baseRate === '' || b.baseRate === null || b.baseRate === undefined ? '' : Number(b.baseRate);
    if (base !== '' && !(base > 0)) throw new Error('Enter a base rate greater than 0, or leave it blank to use the standard rate.');
    if (!name) throw new Error('Enter the brokerage name.');
    var email = clean_(b.email, 120);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address, e.g. name@company.com.');
    var dupe = readList_(sh, BROKER_HEAD.length).filter(function (x) {
      return x.v[1].toLowerCase() === name.toLowerCase() && x.v[0] !== b.id;
    });
    if (dupe.length) throw new Error('There is already a brokerage named ' + name + '.');
    var found = findRow_(sh, BROKER_HEAD.length, b.id);
    if (b.id && !found) throw new Error('That brokerage was not found. It may have been removed.');
    var row = [b.id || newId_('BR-'), name, clean_(b.contactPerson), clean_(b.contactNumber, 40), base,
               clean_(b.position), email];
    if (found) sh.getRange(found.row, 1, 1, row.length).setValues([row]);
    else sh.appendRow(row.concat(['', '', '', '']));
    return getBrokersClients();
  });
}

function deleteBroker(id) {
  teamOnly_();
  clientsSheet_();
  return withLock_(function () {
    var clients = readList_(clientsSheet_(), CLIENT_HEAD.length).filter(function (x) { return x.v[1] === id; });
    if (clients.length) throw new Error('This brokerage still has ' + clients.length + ' client(s). Remove them first.');
    var sh = brokersSheet_();
    var found = findRow_(sh, BROKER_HEAD.length, id);
    if (found) {
      // Its uploaded documents go to the Drive trash with it
      [found.v[7], found.v[9]].forEach(function (fid) {
        if (fid) { try { DriveApp.getFileById(fid).setTrashed(true); } catch (e) { /* already gone */ } }
      });
      sh.deleteRow(found.row);
    }
    return getBrokersClients();
  });
}

// ----- brokerage documents: MOA and Truck Agreement (PDF, stored in Drive) -----
function getAgreementFolder_() { return sharedOrOwnFolder_('agreements_folder_id', 'AGREEMENT_FOLDER_ID', AGREEMENT_FOLDER_NAME); }

// Called by the app's brokerage form. kind: 'moa' | 'truck'. file: { name, mimeType, data (base64) }.
// Replaces the brokerage's current document of that kind (the old file goes to the Drive trash).
function uploadBrokerFile(brokerId, kind, file) {
  teamOnly_();
  var doc = BROKER_DOCS[kind];
  if (!doc) throw new Error('Unknown document type.');
  if (!file || !file.data) throw new Error('No file was received. Try again.');
  var bytes;
  try { bytes = Utilities.base64Decode(file.data); } catch (e) { throw new Error('The file could not be read. Try again.'); }
  if (bytes.length > MAX_DOC_BYTES) throw new Error('The file is larger than 10 MB. Compress the PDF, then upload it again.');
  var name = clean_(file.name, 120);
  if (!/pdf/i.test(String(file.mimeType || '')) && !/\.pdf$/i.test(name)) {
    throw new Error('Upload the ' + doc.label + ' as a PDF file, so it can be added to the proposal PDF.');
  }
  return withLock_(function () {
    var sh = brokersSheet_();
    var found = findRow_(sh, BROKER_HEAD.length, brokerId);
    if (!found) throw new Error('That brokerage was not found. It may have been removed.');
    var safe = String(found.v[1]).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
    var saved = getAgreementFolder_().createFile(Utilities.newBlob(bytes, MimeType.PDF, safe + ' - ' + doc.label + '.pdf'));
    shareForApp_(saved);
    var oldId = found.v[doc.col - 1];
    if (oldId) { try { DriveApp.getFileById(oldId).setTrashed(true); } catch (e) { /* already gone */ } }
    sh.getRange(found.row, doc.col, 1, 2).setValues([[saved.getId(), saved.getName()]]);
    return getBrokersClients();
  });
}

// Called by the app's brokerage form: removes the document and clears its cells.
function removeBrokerFile(brokerId, kind) {
  teamOnly_();
  var doc = BROKER_DOCS[kind];
  if (!doc) throw new Error('Unknown document type.');
  return withLock_(function () {
    var sh = brokersSheet_();
    var found = findRow_(sh, BROKER_HEAD.length, brokerId);
    if (!found) throw new Error('That brokerage was not found. It may have been removed.');
    var fid = found.v[doc.col - 1];
    if (fid) { try { DriveApp.getFileById(fid).setTrashed(true); } catch (e) { /* already gone */ } }
    sh.getRange(found.row, doc.col, 1, 2).clearContent();
    return getBrokersClients();
  });
}

// c: { id?, brokerId, name, contactNumber }. The route is always CLIENT_ROUTE.
function saveClient(c) {
  teamOnly_();
  clientsSheet_();
  return withLock_(function () {
    c = c || {};
    var name = clean_(c.name);
    if (!name) throw new Error('Enter the client name.');
    var broker = findRow_(brokersSheet_(), BROKER_HEAD.length, c.brokerId);
    if (!broker) throw new Error('Choose a brokerage first.');
    var sh = clientsSheet_();
    var dupe = readList_(sh, CLIENT_HEAD.length).filter(function (x) {
      return x.v[1] === c.brokerId && x.v[2].toLowerCase() === name.toLowerCase() && x.v[0] !== c.id;
    });
    if (dupe.length) throw new Error(broker.v[1] + ' already has a client named ' + name + '.');
    var found = findRow_(sh, CLIENT_HEAD.length, c.id);
    if (c.id && !found) throw new Error('That client was not found. It may have been removed.');
    var row = [c.id || newId_('CL-'), c.brokerId, name, clean_(c.contactNumber, 40), '', '', '', CLIENT_ROUTE,
               clean_(c.code, 20).toUpperCase()];
    if (found) sh.getRange(found.row, 1, 1, row.length).setValues([row]);
    else sh.appendRow(row);
    return getBrokersClients();
  });
}

// Removes the client and all of its delivery addresses
function deleteClient(id) {
  teamOnly_();
  clientsSheet_();
  return withLock_(function () {
    var addr = addressesSheet_();
    readList_(addr, ADDRESS_HEAD.length).filter(function (x) { return x.v[1] === id; })
      .sort(function (a, b) { return b.row - a.row; })
      .forEach(function (x) { addr.deleteRow(x.row); });
    var sh = clientsSheet_();
    var found = findRow_(sh, CLIENT_HEAD.length, id);
    if (found) sh.deleteRow(found.row);
    return getBrokersClients();
  });
}

// a: { id?, clientId, cityCode, barangay?, line? } (barangay and Lot # / Street / Landmark are optional). Province and city names come from the PSGC list.
function saveAddress(a) {
  teamOnly_();
  clientsSheet_();
  return withLock_(function () {
    a = a || {};
    var client = findRow_(clientsSheet_(), CLIENT_HEAD.length, a.clientId);
    if (!client) throw new Error('Choose a client first.');
    // Uses the same cached lists as the dropdowns, so the full address file is not unpacked on every save
    var places = JSON.parse(getPlaces());
    var city = null;
    for (var i = 0; i < places.cities.length; i++) if (places.cities[i][0] === a.cityCode) city = places.cities[i];
    if (!city) {
      var all = getPlacesData_().c.filter(function (c) { return c[0] === a.cityCode; })[0];
      if (all) throw new Error(all[1] + ' is outside the trucking service area (sea crossing or no road access). '
        + 'Deliveries needing a ferry or RORO are arranged separately.');
      throw new Error('Choose the city or municipality.');
    }
    var province = '';
    places.provinces.forEach(function (p) { if (p[0] === city[2]) province = p[1]; });
    var barangay = clean_(a.barangay);
    if (barangay && getBarangays(city[0]).indexOf(barangay) < 0) throw new Error('That barangay is not in ' + city[1] + ' or is outside the trucking service area. Choose it from the list, or leave it blank.');
    var rec = { line: clean_(a.line, 200), barangay: barangay, city: city[1], province: province };
    var full = composeAddress_(rec);
    var sh = addressesSheet_();
    var dupe = readList_(sh, ADDRESS_HEAD.length).filter(function (x) {
      return x.v[1] === a.clientId && psgc_(x.v[7]) === city[0]
        && String(x.v[4] || '').toLowerCase() === barangay.toLowerCase()
        && String(x.v[5] || '').replace(/\s+/g, ' ').trim().toLowerCase() === rec.line.toLowerCase() && x.v[0] !== a.id;
    });
    if (dupe.length) throw new Error(client.v[2] + ' already has the address ' + full + '.');
    var found = findRow_(sh, ADDRESS_HEAD.length, a.id);
    if (a.id && !found) throw new Error('That address was not found. It may have been removed.');
    var row = [a.id || newId_('AD-'), a.clientId, province, city[1], barangay, rec.line, full, city[0]];
    if (found) sh.getRange(found.row, 1, 1, row.length).setValues([row]);
    else sh.appendRow(row);
    return getBrokersClients();
  });
}

function deleteAddress(id) {
  teamOnly_();
  return withLock_(function () {
    var sh = addressesSheet_();
    var found = findRow_(sh, ADDRESS_HEAD.length, id);
    if (found) sh.deleteRow(found.row);
    return getBrokersClients();
  });
}

// ---------- Philippine addresses (PSGC masterlist, October 2026) ----------
// PlacesData.html holds the provinces, cities/municipalities and barangays, gzipped and base64-encoded.
// Source: Philippine Statistics Authority PSGC, via github.com/bendlikeabamboo/barangay (MIT licence).
var PLACES_CACHE_ = null;
function getPlacesData_() {
  if (PLACES_CACHE_) return PLACES_CACHE_;
  var b64 = HtmlService.createHtmlOutputFromFile('PlacesData').getContent().replace(/[^A-Za-z0-9+\/=]/g, '');
  var blob = Utilities.newBlob(Utilities.base64Decode(b64), 'application/x-gzip');
  PLACES_CACHE_ = JSON.parse(Utilities.ungzip(blob).getDataAsString('UTF-8'));
  return PLACES_CACHE_;
}

// Called by the app: provinces and cities/municipalities for the address dropdowns (JSON text).
// Only what the Destination Index serves: provinces in display order under their Operational Group, and the
// municipalities that are not "Not Served". cities: [code, name, province key, 'R' when For Review].
function getPlaces() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('places_v2');
  if (hit) return hit;
  var d = getPlacesData_();
  var db = routeDb_();
  var groups = [], groupOf = {}, provinces = [];
  db.provinces.forEach(function (key) {
    var p = db.prov[key];
    if (p.c === 'Not Served') return;
    var name = '';
    for (var i = 0; i < d.p.length; i++) if (d.p[i][0] === key) name = d.p[i][1];
    if (!name) return;
    if (!groupOf[p.g]) { groupOf[p.g] = [p.g, []]; groups.push(groupOf[p.g]); }
    groupOf[p.g][1].push(key);
    provinces.push([key, name, p.g]);
  });
  var served = {};
  provinces.forEach(function (p) { served[p[0]] = db.prov[p[0]]; });
  var cities = d.c.filter(function (c) { return served[c[2]]; }).map(function (c) {
    var rec = db.city[c[0]];
    var cov = (rec && rec.c) || served[c[2]].c;
    return cov === 'Not Served' ? null : [c[0], c[1], c[2], cov === 'For Review' ? 'R' : ''];
  }).filter(Boolean);
  var json = JSON.stringify({ version: d.v, provinces: provinces, groups: groups, cities: cities });
  try { cache.put('places_v2', json, 300); } catch (e) { /* too big for the cache: fine, just slower */ }
  return json;
}

// Called by the app: barangays of one city/municipality.
function getBarangays(cityCode) {
  var cache = CacheService.getScriptCache();
  var key = 'brgy_' + cityCode;
  var hit = cache.get(key);
  if (hit) return servedBarangays_(cityCode, hit.split('|'));
  var list = String(getPlacesData_().b[cityCode] || '');
  if (!list) return [];
  try { cache.put(key, list, 21600); } catch (e) { /* fine without the cache */ }
  return servedBarangays_(cityCode, list.split('|'));
}
// Drops barangays the Destination Index marks Not Served (island barangays)
function servedBarangays_(cityCode, list) {
  var db;
  try { db = routeDb_(); } catch (e) { return list; }
  var code = psgc_(cityCode);
  return list.filter(function (b) { var r = brgyRule_(db, code, b); return !(r && r.c === 'Not Served'); });
}

// RUN THIS from the Apps Script editor to check the address list (select testPlaces, then Run).
function testPlaces() {
  var d = getPlacesData_();
  var count = 0;
  for (var k in d.b) count += d.b[k].split('|').length;
  Logger.log('Address list OK (PSGC ' + d.v + '): ' + d.p.length + ' provinces, ' + d.c.length
    + ' cities/municipalities, ' + count + ' barangays.');
}

// ---------- 2C TRUCK ROUTE DATABASE (driver matrix spreadsheet; editable without changing the code) ----------
// "Destination Index": which provinces, municipalities and barangays are served, and the fixed route of each.
//   Province rows (City/Municipality blank) set the Operational Group and Province Display Sequence of the Province
//   dropdown, and the default route and coverage of their municipalities. A municipality row overrides its province;
//   a barangay row overrides its municipality (used for island barangays). Service Coverage Status:
//   Served | For Review (selectable, flagged on the cost sheet) | Not Served (hidden from the dropdowns).
//   Provinces that are not listed are not offered at all (Visayas, Mindanao, island provinces).
// "Northbound Routes", "Southbound Routes", "Non-Expressway Routes": one row per route. Waypoint Sequence = the stops in
//   order, separated by " > " (a place Google Maps can find, or "lat, lng"). Stop 0 is Manila Port, the last stop is the
//   delivery address. Legs between the Expressway Entry and Exit stops may use toll roads; every other leg is looked
//   up toll-free, which keeps Google off the Skyway, NAIAX and other toll roads. Exit "D" = toll roads allowed up to
//   the delivery address. Toll Segments are what the Class 3 toll is charged on (names as in the toll sheet).
//   Route Approval Status: Approved | Proposed (usable, flagged on the cost sheet) | Suspended (not used).
// "Prohibited Roads": roads a route must never use, matched against Google's step descriptions.
// The app reads these sheets every 5 minutes (cached).
var DEST_TAB = 'Destination Index';
var DEST_HEAD = ['Official Region', 'Operational Group', 'Province', 'Province Display Sequence', 'City/Municipality',
  'City Code (PSGC)', 'Barangay', 'Land Accessibility', 'Service Coverage Status', 'Assigned Route ID', 'Alternative Route IDs', 'Notes'];
var ROUTE_TABS = ['Northbound Routes', 'Southbound Routes', 'Non-Expressway Routes'];
var ROUTE_HEAD = ['Route ID', 'Route Name', 'Corridor', 'Direction', 'Mandatory Roads', 'Waypoint Sequence', 'Expressway Entry Stop #',
  'Expressway Exit Stop #', 'Toll Segments (Class 3)', 'Entry Toll Plaza', 'Exit Toll Plaza', 'Continuing Highway', 'Conditional Roads',
  'Truck-Ban Schedule', 'Height Restriction', 'Weight Restriction', 'Route Approval Status', 'Approved By', 'Last Updated Date', 'Notes'];
var PROHIBITED_TAB = 'Prohibited Roads';
var PROHIBITED_HEAD = ['Road', 'Match Words (as Google Maps names the road, comma-separated)', 'Status', 'Notes'];
var PROHIBITED_SEED = [
  ['Skyway Stage 1, 2 and 3 (elevated) and their ramps', 'Skyway', 'Prohibited',
   'Ground-level Osmeña Highway and SLEX are allowed. Google steps on the Skyway right above Osmeña Hwy / SLEX (Quirino Ave to Alabang) are noted on the cost sheet, since the at-grade road below is the same distance.'],
  ['NAIA Expressway (NAIAX) and its ramps', 'NAIA Expressway, NAIAX, NAIA Expy', 'Prohibited', 'Ground-level NAIA Road is allowed.'],
  ['Kennon Road', 'Kennon', 'Prohibited', 'Baguio deliveries use Marcos Highway.'],
  ['Olalia Road (Antipolo)', 'Olalia', 'Prohibited', 'Excluded from automatic routing pending verification of truck restrictions.'],
  ['Daang Pari (Antipolo)', 'Daang Pari', 'Prohibited', 'Excluded from automatic routing pending verification of truck restrictions.'],
  ['Ferry and RORO crossings', 'ferry, RoRo', 'Prohibited', 'Sea crossings are outside the trucking service; they need separate domestic shipping.']
];
var COVERAGE_LIST = ['Served', 'For Review', 'Not Served'];
var LAND_LIST = ['Road', 'Bridge-connected island', 'Island (sea crossing)', 'No road access'];
var ROUTE_STATUS_LIST = ['Approved', 'Proposed', 'Suspended'];
var ROUTE_DB_MEMO_ = null;

function officialRegion_(provKey) {
  if (provKey === 'NCR') return 'NCR';
  return ({ '01': 'Region I', '02': 'Region II', '03': 'Region III', '04': 'Region IV-A', '05': 'Region V', '14': 'CAR' })[String(provKey).slice(0, 2)] || '';
}

// "NLEX Harbor Link: R-10/Port of Manila > Karuhatan/Valenzuela; NLEX/SCTEX: Karuhatan > Balagtas" → [{ x, a, b }]
function parseSegs_(text) {
  return String(text || '').split(';').map(function (part) {
    var i = part.indexOf(':');
    if (i < 0) return null;
    var ab = part.slice(i + 1).split('>');
    if (ab.length !== 2) return null;
    var s = { x: tollName_(part.slice(0, i)), a: ab[0].trim(), b: ab[1].trim() };
    return s.x && s.a && s.b ? s : null;
  }).filter(Boolean);
}
function splitIds_(text) {
  return String(text || '').split(/[,;\s]+/).map(function (s) { return s.trim().toUpperCase(); }).filter(Boolean);
}
function normCoverage_(v) {
  var s = String(v || '').toLowerCase();
  if (/not|no |exclud/.test(s)) return 'Not Served';
  if (/review|pending|check/.test(s)) return 'For Review';
  return s ? 'Served' : '';
}
function normRouteStatus_(v) {
  var s = String(v || '').toLowerCase();
  if (/suspend|inactive|disable|reject/.test(s)) return 'Suspended';
  if (/approv|active/.test(s)) return 'Approved';
  return 'Proposed';
}
function normDir_(v) {
  var s = String(v || '').toLowerCase();
  return /south/.test(s) ? 'south' : (/north/.test(s) ? 'north' : 'metro');
}
// Expressway entry/exit stop: a number, or "D" for the delivery address
function stopNum_(v) {
  var s = String(v || '').trim();
  if (/^d/i.test(s)) return 'D';
  var n = parseInt(s, 10);
  return n > 0 ? n : 0;
}

// Writes a seeded table: plain-text cells, bold frozen header, optional dropdowns { columnIndex: [values] }
function writeSeedTable_(sh, head, rows, lists, widths) {
  var n = Math.max(rows.length + 1, 2);
  if (sh.getMaxRows() < n + 50) sh.insertRowsAfter(sh.getMaxRows(), n + 50 - sh.getMaxRows());
  if (sh.getMaxColumns() < head.length) sh.insertColumnsAfter(sh.getMaxColumns(), head.length - sh.getMaxColumns());
  sh.getRange(1, 1, sh.getMaxRows(), head.length).setNumberFormat('@');
  sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setWrap(true);
  if (rows.length) sh.getRange(2, 1, rows.length, head.length).setValues(rows);
  sh.setFrozenRows(1);
  Object.keys(lists || {}).forEach(function (c) {
    var rule = SpreadsheetApp.newDataValidation().requireValueInList(lists[c], true).setAllowInvalid(true).build();
    sh.getRange(2, Number(c) + 1, sh.getMaxRows() - 1, 1).setDataValidation(rule);
  });
  (widths || []).forEach(function (w, i) { if (w) sh.setColumnWidth(i + 1, w); });
}

// Creates any routing sheet that is missing, from RouteSeed.gs. Existing sheets are never overwritten.
var SEED_MISSING_ = 'RouteSeed.gs is missing from the Apps Script project. Add it (+ → Script, name it RouteSeed) and paste the file in.';
function seedRouteDb_() {
  var ss = dmSs_();
  var need = ROUTE_TABS.concat([PROHIBITED_TAB, DEST_TAB]).some(function (n) { return !ss.getSheetByName(n); });
  if (need && typeof ROUTE_SEED === 'undefined') throw new Error(SEED_MISSING_);
  var today = dateKey_(new Date());
  ROUTE_TABS.forEach(function (name) {
    if (ss.getSheetByName(name)) return;
    var rows = ROUTE_SEED.filter(function (r) { return r[0] === name; }).map(function (r) {
      var segs = parseSegs_(r[9]);
      return [r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], segs.length ? segs[0].a : '', segs.length ? segs[segs.length - 1].b : '',
              r[10], r[11], r[12], '', '', 'Proposed', '', today, r[13]];
    });
    writeSeedTable_(ss.insertSheet(name), ROUTE_HEAD, rows, { 3: ['Metro', 'North', 'South'], 16: ROUTE_STATUS_LIST },
      [150, 260, 190, 70, 280, 420, 90, 90, 360, 130, 130, 220, 220, 220, 100, 100, 110, 120, 110, 300]);
  });
  if (!ss.getSheetByName(PROHIBITED_TAB)) {
    writeSeedTable_(ss.insertSheet(PROHIBITED_TAB), PROHIBITED_HEAD, PROHIBITED_SEED, { 2: ['Prohibited', 'Inactive'] }, [300, 260, 100, 480]);
  }
  if (!ss.getSheetByName(DEST_TAB)) {
    var places = getPlacesData_();
    var keyOf = {};
    places.p.forEach(function (p) { keyOf[p[1]] = p[0]; });
    var rows = [];
    DEST_PROVINCE_SEED.forEach(function (p) {
      var key = keyOf[p[0]];
      if (!key) return;
      var region = officialRegion_(key);
      rows.push([region, p[1], p[0], String(p[2]), '', '', '', 'Road', p[5], p[3], p[4], 'Province row: sets the group, order, default route and coverage']);
      places.c.filter(function (c) { return c[2] === key; }).forEach(function (c) {
        var o = DEST_CITY_SEED[p[0] + '|' + c[1]];
        rows.push([region, '', p[0], '', c[1], c[0], '', (o && o[3]) || 'Road', (o && o[2]) || p[5],
                   o ? o[0] : p[3], o ? o[1] : p[4], (o && o[4]) || '']);
        DEST_BARANGAY_SEED.filter(function (b) { return b[0] === p[0] && b[1] === c[1]; }).forEach(function (b) {
          rows.push([region, '', p[0], '', c[1], c[0], b[2], b[3], b[4], '', '', b[5]]);
        });
      });
    });
    var sh = ss.insertSheet(DEST_TAB);
    writeSeedTable_(sh, DEST_HEAD, rows, { 7: LAND_LIST, 8: COVERAGE_LIST },
      [100, 260, 150, 90, 190, 110, 170, 150, 120, 170, 230, 330]);
    sh.getRange(1, 2).setNote('Set on the province row (City/Municipality blank). Municipalities follow their province.');
    sh.getRange(1, 4).setNote('Set on the province row. The Province dropdown lists provinces in this order, under their Operational Group.');
    sh.getRange(1, 10).setNote('A Route ID from the Northbound, Southbound or Non-Expressway Routes sheet. Blank on a municipality = the province\'s route.');
    sh.getRange(1, 11).setNote('Up to two more Route IDs, comma-separated, offered as options 2 and 3.');
  }
}

// The whole routing database, cached for 5 minutes:
// { provinces: [key…] in dropdown order, prov: { key: rec }, city: { code: rec }, brgy: { 'code|name': rec },
//   routes: { id: route }, prohibited: [{ road, words }], urls }
function routeDb_() {
  if (ROUTE_DB_MEMO_) return ROUTE_DB_MEMO_;
  var cache = CacheService.getScriptCache();
  var hit = cache.getAll(['routedb_dest_v1', 'routedb_routes_v1']);
  if (hit.routedb_dest_v1 && hit.routedb_routes_v1) {
    try {
      var a = JSON.parse(hit.routedb_dest_v1), b = JSON.parse(hit.routedb_routes_v1);
      for (var k in b) a[k] = b[k];
      ROUTE_DB_MEMO_ = a;
      return a;
    } catch (e) { /* rebuild */ }
  }
  try {
    ROUTE_DB_MEMO_ = routeDbFromSheets_(cache);
  } catch (e) {
    // The sheets could not be created or read (e.g. no edit access): use the starting data so the app keeps working
    console.error('Route database sheets: ' + e.message);
    ROUTE_DB_MEMO_ = routeDbFromSeed_();
  }
  return ROUTE_DB_MEMO_;
}

function routeDbFromSheets_(cache) {
  seedRouteDb_();
  var ss = dmSs_();
  var places = getPlacesData_();
  var provKey = {}, cityCode = {};
  places.p.forEach(function (p) { provKey[p[1].toLowerCase()] = p[0]; });
  places.c.forEach(function (c) { cityCode[c[2] + '|' + c[1].toLowerCase()] = c[0]; });
  var t = function (v) { return String(v === null || v === undefined ? '' : v).replace(/\s+/g, ' ').trim(); };
  var dest = { provinces: [], prov: {}, city: {}, brgy: {}, urls: {} };
  var sh = ss.getSheetByName(DEST_TAB);
  dest.urls.dest = ss.getUrl() + '#gid=' + sh.getSheetId();
  sh.getDataRange().getDisplayValues().slice(1).forEach(function (r) {
    var key = provKey[t(r[2]).toLowerCase()];
    if (!key) return;
    var name = t(r[4]), code = t(r[5]).replace(/\D/g, ''), brgy = t(r[6]);
    var rec = { c: normCoverage_(r[8]), l: t(r[7]), r: t(r[9]).toUpperCase(), a: splitIds_(r[10]), n: t(r[11]) };
    if (!name && !code) {
      rec.g = t(r[1]) || 'OTHER DESTINATIONS';
      rec.s = Number(t(r[3])) || 999;
      rec.c = rec.c || 'Served';
      if (!dest.prov[key]) dest.provinces.push(key);
      dest.prov[key] = rec;
      return;
    }
    code = code ? ('0000000000' + code).slice(-10) : cityCode[key + '|' + name.toLowerCase()];
    if (!code) return;
    rec.p = key;
    if (brgy) dest.brgy[code + '|' + brgy.toLowerCase()] = rec;
    else dest.city[code] = rec;
  });
  dest.provinces.sort(function (x, y) { return dest.prov[x].s - dest.prov[y].s; });
  var rt = { routes: {}, prohibited: [], routeUrls: {} };
  ROUTE_TABS.forEach(function (name) {
    var rs = ss.getSheetByName(name);
    if (!rs) return;
    rt.routeUrls[name] = ss.getUrl() + '#gid=' + rs.getSheetId();
    rs.getDataRange().getDisplayValues().slice(1).forEach(function (r) {
      var id = t(r[0]).toUpperCase();
      if (!id) return;
      rt.routes[id] = { id: id, name: t(r[1]), corridor: t(r[2]), dir: normDir_(r[3]), roads: t(r[4]),
        stops: String(r[5] || '').split('>').map(t).filter(Boolean), entry: stopNum_(r[6]), exit: stopNum_(r[7]),
        segs: parseSegs_(r[8]), cont: t(r[11]), cond: t(r[12]), ban: t(r[13]), height: t(r[14]), weight: t(r[15]),
        status: normRouteStatus_(r[16]), approvedBy: t(r[17]), updated: t(r[18]), notes: t(r[19]), sheet: name };
    });
  });
  var ps = ss.getSheetByName(PROHIBITED_TAB);
  (ps ? ps.getDataRange().getDisplayValues().slice(1) : PROHIBITED_SEED).forEach(function (r) {
    if (!t(r[0]) || /inactive|allow/i.test(t(r[2]))) return;
    var words = String(r[1] || '').split(',').map(t).filter(Boolean);
    if (words.length) rt.prohibited.push({ road: t(r[0]), words: words });
  });
  try { cache.putAll({ routedb_dest_v1: JSON.stringify(dest), routedb_routes_v1: JSON.stringify(rt) }, 300); } catch (e) { /* fine without */ }
  for (var k2 in rt) dest[k2] = rt[k2];
  return dest;
}

// The same structure as routeDb_, built from RouteSeed.gs (used only when the sheets cannot be read)
function routeDbFromSeed_() {
  if (typeof ROUTE_SEED === 'undefined') throw new Error(SEED_MISSING_);
  var places = getPlacesData_();
  var keyOf = {}, nameOf = {};
  places.p.forEach(function (p) { keyOf[p[1]] = p[0]; nameOf[p[0]] = p[1]; });
  var db = { provinces: [], prov: {}, city: {}, brgy: {}, urls: {}, routes: {}, prohibited: [], routeUrls: {} };
  DEST_PROVINCE_SEED.forEach(function (p) {
    var key = keyOf[p[0]];
    if (!key) return;
    db.provinces.push(key);
    db.prov[key] = { c: p[5], l: 'Road', r: p[3], a: splitIds_(p[4]), n: '', g: p[1], s: p[2] };
  });
  places.c.forEach(function (c) {
    var o = db.prov[c[2]] ? DEST_CITY_SEED[nameOf[c[2]] + '|' + c[1]] : null;
    if (o) db.city[c[0]] = { p: c[2], r: o[0], a: splitIds_(o[1]), c: o[2], l: o[3] || 'Road', n: o[4] || '' };
    else if (db.prov[c[2]]) db.city[c[0]] = { p: c[2], r: '', a: [], c: '', l: 'Road', n: '' };
  });
  DEST_BARANGAY_SEED.forEach(function (b) {
    var key = keyOf[b[0]];
    var city = places.c.filter(function (c) { return c[2] === key && c[1] === b[1]; })[0];
    if (city) db.brgy[city[0] + '|' + b[2].toLowerCase()] = { p: key, r: '', a: [], c: b[4], l: b[3], n: b[5] };
  });
  ROUTE_SEED.forEach(function (r) {
    db.routes[r[1]] = { id: r[1], name: r[2], corridor: r[3], dir: normDir_(r[4]), roads: r[5],
      stops: String(r[6]).split('>').map(function (x) { return x.trim(); }).filter(Boolean), entry: stopNum_(r[7]), exit: stopNum_(r[8]),
      segs: parseSegs_(r[9]), cont: r[10], cond: r[11], ban: r[12], height: '', weight: '', status: 'Proposed', approvedBy: '', updated: '',
      notes: r[13], sheet: r[0] };
  });
  PROHIBITED_SEED.forEach(function (r) { db.prohibited.push({ road: r[0], words: r[1].split(',').map(function (w) { return w.trim(); }) }); });
  return db;
}

// Service coverage of a saved delivery address (Served, For Review or Not Served)
function addressCoverage_(a) {
  if (a.cityCode) return destRule_(a.cityCode, a.barangay).coverage;
  var db = routeDb_(), places = getPlacesData_();
  var name = String(a.province || '').toLowerCase().replace(/^metro manila.*/, 'metro manila (ncr)');
  for (var i = 0; i < places.p.length; i++) {
    if (places.p[i][1].toLowerCase() === name) return db.prov[places.p[i][0]] ? (db.prov[places.p[i][0]].c || 'Served') : 'Not Served';
  }
  return 'Not Served';
}

// Coverage and fixed route of one delivery point: barangay row → municipality row → province row
// A barangay's own Destination Index row, or its district's: a row whose Barangay is "(San Nicolas)" covers every
// barangay named "… (San Nicolas)" in that city (City of Manila's barangays carry their district this way)
function brgyRule_(db, code, barangay) {
  if (!barangay) return null;
  var name = String(barangay).toLowerCase().replace(/\s+/g, ' ').trim();
  if (db.brgy[code + '|' + name]) return db.brgy[code + '|' + name];
  var m = name.match(/\(([^)]+)\)$/);
  return m ? db.brgy[code + '|(' + m[1].trim() + ')'] || null : null;
}
function destRule_(cityCode, barangay) {
  var db = routeDb_();
  var code = psgc_(cityCode);
  var c = db.city[code] || null;
  var b = brgyRule_(db, code, barangay);
  var provKeyOf = c ? c.p : (b ? b.p : null);
  if (!provKeyOf) {
    var places = getPlacesData_();
    for (var i = 0; i < places.c.length; i++) if (places.c[i][0] === code) { provKeyOf = places.c[i][2]; break; }
  }
  var p = provKeyOf ? db.prov[provKeyOf] || null : null;
  if (!p) return { coverage: 'Not Served', land: '', notes: 'Province outside the trucking service area', route: '', alts: [] };
  var pick = b && b.r ? b : (c && c.r ? c : p);
  return {
    coverage: (b && b.c) || (c && c.c) || p.c || 'Served',
    land: (b && b.l) || (c && c.l) || '',
    notes: (b && b.n) || (c && c.n) || '',
    route: pick.r, alts: pick.a || []
  };
}

// Called by the app: the routing database for the route options (JSON text)
function getRouteDb() {
  var db = routeDb_();
  return JSON.stringify({ provinces: db.provinces, prov: db.prov, city: db.city, brgy: db.brgy, routes: db.routes,
                          urls: { dest: db.urls.dest, routes: db.routeUrls } });
}

// Google route for a database route: stop 0 = Manila Port, 1…n = waypoints, n + 1 = delivery address.
// Leg i (stop i → stop i + 1) may use toll roads only between the expressway entry and exit stops.
function dbRoutePlan_(route) {
  var n = route.stops.length;
  var entry = route.entry, exit = route.exit === 'D' ? n + 1 : route.exit;
  var tolled = entry > 0 && exit > entry;
  return {
    via: route.stops.slice(),
    dir: route.dir,
    tollFree: { always: true, free: function (i) { return !(tolled && i >= entry && i < exit); } }
  };
}

// ---------- Loops and dead-end detours at a route's stops ----------
// The stops between Manila Port and the address are only there to keep the route on the right roads. One typed as a
// name ("Karuhatan, Valenzuela City", "C-3 Road, Caloocan", "SCTEX New Clark City Exit") can be placed by Google Maps
// off the road the trailer is on: inside a barangay, a block away, or across a divided road. Google then drives to it
// and back, or around a block, to "visit" it. After each route is found, every stop is checked: when the road after
// it runs back along the road before it (DETOUR_MIN_KM or more), or the route closes a loop through it, the stop is
// replaced by the point where the detour started (on the road the trailer is already on) and the route is found
// again. The cost sheet names the stop, so it can be fixed in the route sheet (type its location as "lat, lng").
var DETOUR_MIN_KM = 0.3;
var DETOUR_NEAR_M = 60;    // two passes this close are the same road (the two sides of a divided road included)
function legPoints_(leg) {
  var pts = [];
  ((leg && leg.steps) || []).forEach(function (st) {
    var p = st.polyline && st.polyline.points ? decodePolyline_(st.polyline.points) : [];
    if (!p.length && st.start_location && st.end_location) p = [[st.start_location.lat, st.start_location.lng], [st.end_location.lat, st.end_location.lng]];
    pts = pts.concat(pts.length ? p.slice(1) : p);
  });
  return pts;
}
function metersBetween_(a, b) {
  var r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLng = (b[1] - a[1]) * r;
  var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 12742000 * Math.asin(Math.min(1, Math.sqrt(h)));
}
function pointSegMeters_(p, a, b) {
  var kx = Math.cos(p[0] * Math.PI / 180) * 111320, ky = 110574;
  var ax = (a[1] - p[1]) * kx, ay = (a[0] - p[0]) * ky, bx = (b[1] - p[1]) * kx, by = (b[0] - p[0]) * ky;
  var dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  var t = l2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l2)) : 0;
  var x = ax + t * dx, y = ay + t * dy;
  return Math.sqrt(x * x + y * y);
}
function projSeg_(p, a, b) {
  var kx = Math.cos(p[0] * Math.PI / 180) * 111320, ky = 110574;
  var ax = (a[1] - p[1]) * kx, ay = (a[0] - p[0]) * ky, bx = (b[1] - p[1]) * kx, by = (b[0] - p[0]) * ky;
  var dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  var t = l2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l2)) : 0;
  var x = ax + t * dx, y = ay + t * dy;
  return { d: Math.sqrt(x * x + y * y), t: t };
}
// The detour a stop causes, from the leg reaching it (before) and the leg leaving it (after).
// → { km: length of the detour, at: [lat, lng] where it starts } or null
function detourAt_(before, after) {
  var tail = legPoints_(before), head = legPoints_(after);
  if (tail.length < 2 || head.length < 2) return null;
  var WINDOW = 40000;
  // the end of `before`, with each point's distance back to the stop
  var acc = 0, i = tail.length - 1;
  while (i > 0 && acc < WINDOW) { acc += metersBetween_(tail[i], tail[i - 1]); i--; }
  tail = tail.slice(i);
  var back = new Array(tail.length);
  back[tail.length - 1] = 0;
  for (var m = tail.length - 2; m >= 0; m--) back[m] = back[m + 1] + metersBetween_(tail[m], tail[m + 1]);
  var CELL = 0.005, grid = {};
  for (var j = 1; j < tail.length; j++) {
    var a = tail[j - 1], b = tail[j];
    for (var x = Math.floor(Math.min(a[0], b[0]) / CELL); x <= Math.floor(Math.max(a[0], b[0]) / CELL); x++) {
      for (var y = Math.floor(Math.min(a[1], b[1]) / CELL); y <= Math.floor(Math.max(a[1], b[1]) / CELL); y++) (grid[x + ':' + y] = grid[x + ':' + y] || []).push(j);
    }
  }
  // nearest place on `before` to p: { d metres, back: its distance back to the stop }
  var nearest = function (p) {
    var best = null, cx = Math.floor(p[0] / CELL), cy = Math.floor(p[1] / CELL);
    for (var x = cx - 1; x <= cx + 1; x++) for (var y = cy - 1; y <= cy + 1; y++) {
      var list = grid[x + ':' + y] || [];
      for (var k = 0; k < list.length; k++) {
        var s = list[k], pr = projSeg_(p, tail[s - 1], tail[s]);
        if (!best || pr.d < best.d) best = { d: pr.d, back: back[s - 1] - pr.t * (back[s - 1] - back[s]) };
      }
    }
    return best;
  };
  var stop = tail[tail.length - 1];
  // 1. The road after the stop runs back along the road before it (a dead end and back)
  var shared = 0, miss = 0, fwd = 0, cut = null;
  for (var h = 1; h < head.length && fwd < WINDOW; h++) {
    var p = head[h - 1], q = head[h], len = metersBetween_(p, q);
    var nq = nearest(q), np = nearest(p), nm = nearest([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
    fwd += len;
    var along = np && nq && nm && np.d < DETOUR_NEAR_M && nq.d < DETOUR_NEAR_M && nm.d < DETOUR_NEAR_M;
    if (along) { shared += len; miss = 0; cut = { at: q, fwd: fwd, back: nq.back }; }
    else { miss += len; if ((shared > 0 && miss > 150) || (!shared && fwd > 1500)) break; }   // past the shared stretch
  }
  if (cut && shared >= DETOUR_MIN_KM * 1000) return { km: (cut.fwd + cut.back) / 1000, at: cut.at };
  // 2. A loop: the route comes back to where it was a little before the stop (around a block, a U-turn)
  var loop = null;
  fwd = 0;
  for (var g = 1; g < head.length && fwd < 6000; g++) {
    fwd += metersBetween_(head[g - 1], head[g]);
    var n = nearest(head[g]);
    if (!n || n.d > 40) continue;
    var km = (fwd + n.back) / 1000;
    if (km < DETOUR_MIN_KM || km > 6) continue;
    if (km * 1000 < 2 * metersBetween_(head[g], stop)) continue;   // a loop through the stop is at least twice as long as it reaches
    if (!loop || km > loop.km) loop = { km: km, at: head[g] };
  }
  return loop;
}
// Runs a route-sheet plan, then takes out the detours its stops cause (see above). → { route, points, fixes }
// A corrected route is kept only if it is shorter by at least half the detours found (otherwise the first one stays).
function planWithoutDetours_(points, free) {
  var route = directionsPlan_(points, free);
  var names = points.slice(), fixes = [], seen = {};
  var meters = function (r) { return (r.legs || []).reduce(function (s, l) { return s + ((l.distance && l.distance.value) || 0); }, 0); };
  for (var pass = 0; pass < 2; pass++) {
    if (!route || !route.legs || route.legs.length !== points.length - 1) break;
    var pts = points.slice(), found = [], cut = 0;
    for (var k = 1; k < points.length - 1; k++) {
      var d = detourAt_(route.legs[k - 1], route.legs[k]);
      if (!d) continue;
      pts[k] = d.at[0].toFixed(6) + ', ' + d.at[1].toFixed(6);
      found.push({ k: k, km: d.km });
      cut += d.km;
    }
    if (!found.length) break;
    var again = directionsPlan_(pts, free);
    if (!again || !(meters(again) <= meters(route) - cut * 500)) break;
    found.forEach(function (f) { if (!seen[f.k]) { seen[f.k] = true; fixes.push({ stop: String(names[f.k]), km: Math.round(f.km * 10) / 10 }); } });
    route = again;
    points = pts;
  }
  return { route: route, points: points, fixes: fixes };
}

// Prohibited roads Google's route uses (Skyway is checked separately by skywayUse_, ferries by the maneuver)
function prohibitedUsed_(route) {
  var list;
  try { list = routeDb_().prohibited; } catch (e) {
    list = PROHIBITED_SEED.map(function (r) { return { road: r[0], words: r[1].split(',').map(function (w) { return w.trim(); }) }; });
  }
  var hits = [];
  (route.legs || []).forEach(function (leg) {
    (leg.steps || []).forEach(function (st) {
      var text = String(st.html_instructions || '').replace(/<[^>]+>/g, ' ');
      var maneuver = String(st.maneuver || '');
      list.forEach(function (p) {
        if (hits.indexOf(p.road) >= 0) return;
        if (p.words.some(function (w) { return /skyway/i.test(w); })) return;
        var ferry = p.words.some(function (w) { return /ferry/i.test(w); }) && /ferry/i.test(maneuver);
        var hit = ferry || p.words.some(function (w) {
          return w && new RegExp('(^|[^A-Za-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^A-Za-z]|$)', 'i').test(text);
        });
        if (hit) hits.push(p.road);
      });
    });
  });
  return hits;
}

// ---------- Check every route for loops and dead ends at its stops ----------
// RUN THIS from the Apps Script editor (select checkRouteDetours, then Run). It finds each route on Google Maps to one
// place the route serves, and lists in the "Route Check" tab (rates spreadsheet) every stop that makes the trailer loop
// or drive there and back, with the location on the road to use instead. Apps Script stops a run after 6 minutes: it
// stops itself before that and carries on where it left off the next time you press Run (the log says when it is done).
// Then look at the tab and run applyRouteCheck to put those locations into the route sheets.
var ROUTE_CHECK_TAB = 'Route Check';
var ROUTE_CHECK_HEAD = ['Route ID', 'Route sheet', 'Result', 'Stop #', 'Stop as typed', 'Detour (km)', 'Use this location instead',
                        'Apply (Yes/No)', 'Tested with', 'Checked'];
function routeCheckSheet_(fresh) {
  var ss = dmSs_();
  var sh = ss.getSheetByName(ROUTE_CHECK_TAB);
  if (!sh) sh = ss.insertSheet(ROUTE_CHECK_TAB);
  if (fresh) {
    sh.clear();
    sh.getRange(1, 1, 1, ROUTE_CHECK_HEAD.length).setValues([ROUTE_CHECK_HEAD]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}
// One place each route serves (a municipality assigned to it, or any municipality of a province that uses it)
function routeTestPlaces_(db) {
  var d = getPlacesData_(), provName = {}, cityOf = {}, firstCity = {};
  d.p.forEach(function (p) { provName[p[0]] = p[1]; });
  d.c.forEach(function (c) { cityOf[c[0]] = c; if (!firstCity[c[2]]) firstCity[c[2]] = c; });
  var place = function (c) { return c ? c[1] + ', ' + (provName[c[2]] || '') + ', Philippines' : ''; };
  var out = {};
  Object.keys(db.city).forEach(function (code) {
    var r = db.city[code];
    [r.r].concat(r.a || []).forEach(function (id) { if (id && !out[id] && cityOf[code] && r.c !== 'Not Served') out[id] = place(cityOf[code]); });
  });
  Object.keys(db.prov).forEach(function (key) {
    var r = db.prov[key];
    [r.r].concat(r.a || []).forEach(function (id) { if (id && !out[id] && r.c !== 'Not Served') out[id] = place(firstCity[key]); });
  });
  return out;
}
function checkRouteDetours() {
  var started = Date.now(), BUDGET = 4.5 * 60 * 1000;
  var props = PropertiesService.getScriptProperties();
  var db = routeDb_();
  var ids = Object.keys(db.routes).sort();
  var next = Number(props.getProperty('routecheck_next') || 0);
  if (!(next > 0 && next < ids.length)) next = 0;
  var sh = routeCheckSheet_(next === 0);
  var places = routeTestPlaces_(db);
  var when = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
  var flagged = 0;
  for (var n = next; n < ids.length; n++) {
    if (Date.now() - started > BUDGET) {
      props.setProperty('routecheck_next', String(n));
      Logger.log('Checked ' + n + ' of ' + ids.length + ' routes. Press Run again to continue.');
      return;
    }
    var r = db.routes[ids[n]], dest = places[r.id], rows = [];
    if (!dest) rows.push([r.id, r.sheet, 'Not used by any destination (not checked)', '', '', '', '', '', '', when]);
    else if (r.status === 'Suspended') rows.push([r.id, r.sheet, 'Suspended (not checked)', '', '', '', '', '', dest, when]);
    else {
      try {
        var plan = dbRoutePlan_(r);
        var points = [ORIGIN].concat(plan.via, [dest]);
        var res = planWithoutDetours_(points, plan.tollFree.free);
        if (!res.route) rows.push([r.id, r.sheet, 'Google Maps found no route', '', '', '', '', '', dest, when]);
        else if (!res.fixes.length) rows.push([r.id, r.sheet, 'OK', '', '', '', '', '', dest, when]);
        else res.fixes.forEach(function (f) {
          var k = points.indexOf(f.stop);
          rows.push([r.id, r.sheet, 'Loop or dead end', k, f.stop, f.km, res.points[k], 'Yes', dest, when]);
          flagged++;
        });
      } catch (e) {
        if (/too many times|quota|rate limit/i.test(e.message)) {   // Google's daily limit: carry on another day
          props.setProperty('routecheck_next', String(n));
          Logger.log('Google Maps says the daily limit is reached after ' + n + ' of ' + ids.length + ' routes. Press Run again tomorrow to continue.');
          return;
        }
        rows.push([r.id, r.sheet, 'Error: ' + e.message, '', '', '', '', '', dest, when]);
      }
    }
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, ROUTE_CHECK_HEAD.length).setValues(rows);
  }
  props.deleteProperty('routecheck_next');
  var all = sh.getLastRow() > 1 ? sh.getRange(2, 3, sh.getLastRow() - 1, 1).getValues() : [];
  var bad = all.filter(function (x) { return x[0] === 'Loop or dead end'; }).length;
  Logger.log('Done: ' + ids.length + ' routes checked. ' + bad + ' stop(s) make a loop or dead end: see the "' + ROUTE_CHECK_TAB
    + '" tab, then run applyRouteCheck to use the suggested locations.');
}
// RUN THIS after checkRouteDetours: every "Loop or dead end" row with Apply = Yes replaces that stop in its route sheet
// with the suggested location (only if the stop still reads the same).
function applyRouteCheck() {
  var ss = dmSs_(), sh = ss.getSheetByName(ROUTE_CHECK_TAB);
  if (!sh || sh.getLastRow() < 2) { Logger.log('Run checkRouteDetours first.'); return; }
  var rows = sh.getRange(2, 1, sh.getLastRow() - 1, ROUTE_CHECK_HEAD.length).getValues();
  var done = 0, skipped = [];
  rows.forEach(function (x, i) {
    if (x[2] !== 'Loop or dead end' || !/^y/i.test(String(x[7]))) return;
    var rs = ss.getSheetByName(String(x[1]));
    if (!rs) { skipped.push(x[0] + ': sheet ' + x[1] + ' not found'); return; }
    var ids = rs.getRange(1, 1, rs.getLastRow(), 1).getDisplayValues();
    for (var j = 1; j < ids.length; j++) {
      if (String(ids[j][0]).trim().toUpperCase() !== String(x[0]).toUpperCase()) continue;
      var cell = rs.getRange(j + 1, 6), stops = String(cell.getValue() || '').split('>').map(function (v) { return v.trim(); });
      var k = Number(x[3]) - 1;   // stop # counts Manila Port as 0
      if (stops[k] !== String(x[4]).trim()) { skipped.push(x[0] + ' stop ' + x[3] + ': it now reads "' + (stops[k] || '') + '"'); return; }
      stops[k] = String(x[6]).trim();
      cell.setValue(stops.join(' > '));
      sh.getRange(i + 2, 8).setValue('Applied');
      done++;
      return;
    }
    skipped.push(x[0] + ': route not found in ' + x[1]);
  });
  try { CacheService.getScriptCache().removeAll(['routedb_dest_v1', 'routedb_routes_v1']); } catch (e) { /* the app re-reads in 5 minutes */ }
  Logger.log(done + ' stop(s) replaced.' + (skipped.length ? ' Not changed: ' + skipped.join('; ') : ''));
}

// RUN THIS from the Apps Script editor (select checkRouteStops, then Run) to see where Google Maps puts each route stop
// typed as a name. Stops it can only place at a town, district or barangay (not at the exit or road itself) are listed:
// replace those with the exit's location as "lat, lng" in the route sheet.
function checkRouteStops() {
  var db = routeDb_(), seen = {}, vague = [], ok = 0;
  Object.keys(db.routes).forEach(function (id) {
    var r = db.routes[id];
    r.stops.forEach(function (stop, i) {
      if (/^\s*-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?\s*$/.test(stop)) return;   // already "lat, lng"
      var g = seen[stop];
      if (!g) {
        try {
          var res = Maps.newGeocoder().setRegion('ph').geocode(stop);
          var top = res && res.results && res.results[0];
          g = top ? { types: top.types || [], address: top.formatted_address, at: top.geometry.location.lat.toFixed(5) + ', ' + top.geometry.location.lng.toFixed(5), partial: !!top.partial_match } : { types: [], address: 'not found', at: '' };
        } catch (e) { g = { types: [], address: 'lookup failed: ' + e.message, at: '' }; }
        seen[stop] = g;
      }
      var area = g.types.some(function (t) { return /^(locality|sublocality.*|administrative_area.*|neighborhood|political|colloquial_area|postal_code)$/.test(t); })
        && !g.types.some(function (t) { return /^(route|street_address|intersection|establishment|point_of_interest|premise|transit_station|parking)$/.test(t); });
      if (!g.at || area || g.partial) vague.push(id + ' stop ' + (i + 1) + (r.exit === i + 1 ? ' (exit)' : '') + ': "' + stop + '" → ' + g.address + (g.at ? ' (' + g.at + ', ' + g.types.join('/') + ')' : '') + (g.partial ? ' [partial match]' : ''));
      else ok++;
    });
  });
  Logger.log(ok + ' stops are placed on a road or place. ' + vague.length + ' are only a town/area or not found' + (vague.length ? ':' : '.'));
  vague.forEach(function (v) { Logger.log(v); });
  return vague;
}

// RUN THIS from the Apps Script editor to create and check the routing sheets (select testRouteDb, then Run).
function testRouteDb() {
  var db = routeDb_();
  var ids = Object.keys(db.routes), missing = [];
  var check = function (where, id) { if (id && !db.routes[id] && missing.indexOf(where + ' → ' + id) < 0) missing.push(where + ' → ' + id); };
  db.provinces.forEach(function (k) { check(k, db.prov[k].r); db.prov[k].a.forEach(function (a) { check(k, a); }); });
  Object.keys(db.city).forEach(function (c) { check(c, db.city[c].r); db.city[c].a.forEach(function (a) { check(c, a); }); });
  Logger.log('Route database OK: ' + db.provinces.length + ' provinces, ' + Object.keys(db.city).length + ' municipalities, '
    + Object.keys(db.brgy).length + ' barangay rows, ' + ids.length + ' routes, ' + db.prohibited.length + ' prohibited roads.'
    + (missing.length ? '\nRoute IDs not found in the route sheets: ' + missing.join('; ') : ''));
}

// ---------- Weekly diesel price (shown in the app's "Diesel price" tab) ----------
// Stored in the same spreadsheet as the driver matrix, tab "Weekly Diesel Price":
// A = Effective Date, B = Diesel Price (PHP/L). Each save adds a row, so past weeks are kept.
// A proposal uses the latest price whose effective date is on or before the proposal date.
var FUEL_TAB = 'Weekly Diesel Price';

function getFuelSheet_() {
  var ss = dmSs_();
  var sh = ss.getSheetByName(FUEL_TAB);
  if (!sh) {
    sh = ss.insertSheet(FUEL_TAB);
    sh.getRange(1, 1, 1, 2).setValues([['Effective Date', 'Diesel Price (PHP/L)']]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function dateKey_(d) {
  return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

function parseDateKey_(str) {
  var p = String(str || '').split('-');
  if (p.length !== 3) return null;
  return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
}

// All saved prices, oldest first. For the same date, the later row wins.
function readFuelEntries_() {
  var sh = getFuelSheet_();
  var values = sh.getDataRange().getValues();
  var entries = [];
  for (var i = 1; i < values.length; i++) {
    var d = values[i][0];
    var price = Number(values[i][1]);
    if (!(d instanceof Date) || isNaN(d.getTime()) || !(price > 0)) continue;
    entries.push({ date: dateKey_(d), price: price, order: i });
  }
  entries.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.order - b.order; });
  return entries;
}

function pickFuelEntry_(entries, key) {
  var pick = null;
  for (var i = 0; i < entries.length; i++) {
    if (entries[i].date <= key) pick = entries[i];
  }
  return pick || entries[0] || null;
}

function getFuelPriceFor_(proposalDate) {
  var entries = readFuelEntries_();
  if (!entries.length) {
    throw new Error('No diesel price has been set yet. Enter this week\'s price in the Diesel price tab, then try again.');
  }
  var key = proposalDate || dateKey_(new Date());
  var e = pickFuelEntry_(entries, key);
  return { price: e.price, date: e.date };
}

// Called by the app: current price plus recent history.
function getFuelPrice() {
  var entries = readFuelEntries_();
  var current = entries.length ? pickFuelEntry_(entries, dateKey_(new Date())) : null;
  return {
    current: current ? { price: current.price, date: current.date } : null,
    history: entries.slice(-10).reverse().map(function (e) { return { price: e.price, date: e.date }; }),
    benchmark: rateCard_().fuelBenchmark,
    today: dateKey_(new Date())
  };
}

// Called by the app's Diesel price tab.
function saveFuelPrice(price, effectiveDate) {
  teamOnly_();
  var p = Number(price);
  if (!(p > 0)) throw new Error('Enter a diesel price greater than 0.');
  var d = parseDateKey_(effectiveDate) || new Date();
  var sh = getFuelSheet_();
  sh.appendRow([d, p]);
  var r = sh.getLastRow();
  sh.getRange(r, 1).setNumberFormat('mmm d, yyyy');
  sh.getRange(r, 2).setNumberFormat('#,##0.00');
  return getFuelPrice();
}

function getDriverRateFromMatrix_(km) {
  var sh = getMatrixSheet_();
  var values = sh.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    var min = cellNum_(values[i][0]);
    var max = cellNum_(values[i][1]);
    if (min === null) continue;
    if (km >= min && (max === null || km <= max)) {
      var rate = values[i][3];
      var bracket = matrixLabel_(min, max);
      if (rate === '' || rate === null) {
        throw new Error('No driver rate set for the ' + bracket + ' bracket in the Driver Rate Matrix sheet. Fill it in, then try again.');
      }
      return { rate: Number(rate) || 0, bracket: bracket };
    }
  }
  throw new Error(km + ' km is outside the Driver Rate Matrix brackets. Add a bracket for it, then try again.');
}

// ml = { bracket, rows } from getMasterlistBracket_
// The brokerage's base rate, or null to use the standard base rate from Settings
function brokerBaseRate_(brokerId) {
  if (!brokerId) return null;
  try {
    var found = findRow_(brokersSheet_(), BROKER_HEAD.length, brokerId);
    return found ? rateNum_(found.v[4]) : null;
  } catch (e) { return null; }
}

// baseRate: the broker's base rate (null = standard rate)
function computeTrailerRateCard_(podKm, dieselPrice, ml, baseRate) {
  var card = rateCard_();
  var bracket = ml.bracket;

  var excessKm = Math.max(0, podKm - card.coveredKm);
  var variable = excessKm * bracket.variablePerKm;
  var liters = excessKm * card.distanceMultiplier / bracket.kmPerLiter;
  var surchargePerLiter = Math.max(0, dieselPrice - card.fuelBenchmark);
  var fuelSurcharge = liters * surchargePerLiter;

  return {
    bracketLabel: bracket.label,
    baseRate: baseRate || card.baseRate,
    baseRateSource: baseRate ? 'broker' : 'standard',
    coveredKm: card.coveredKm,
    excessKm: excessKm,
    variablePerKm: bracket.variablePerKm,
    variable: variable,
    bracketKmPerLiter: bracket.kmPerLiter,
    liters: liters,
    fuelBenchmark: card.fuelBenchmark,
    surchargePerLiter: surchargePerLiter,
    fuelSurcharge: fuelSurcharge,
    distanceMultiplier: card.distanceMultiplier,
    // Full rate card from the Masterlist, for the table on the client proposal
    brackets: ml.rows.map(function (b) {
      return { label: b.label, variablePerKm: b.variablePerKm, kmPerLiter: b.kmPerLiter, applied: b.row === bracket.row };
    }),
    total: (baseRate || card.baseRate) + variable + fuelSurcharge
  };
}

// Distance in km (0 if Google Maps finds no route).
function getDistance_(source, destination, via) {
  var r = getRoute_(source, destination, via);
  return r ? r.km : 0;
}

// Raw Google Maps driving routes. via: places the route must pass, in order.
// alternatives: ask for other routes too (Google only gives them when there are no via points).
function directions_(source, destination, via, alternatives, avoidTolls) {
  var directions;
  try {
    var finder = Maps.newDirectionFinder()
      .setOrigin(source)
      .setDestination(destination)
      .setRegion('ph')
      .setMode(Maps.DirectionFinder.Mode.DRIVING);
    (via || []).forEach(function (w) { finder.addWaypoint(w); });
    if (alternatives) finder.setAlternatives(true);
    if (avoidTolls) finder.setAvoid(Maps.DirectionFinder.Avoid.TOLLS);
    directions = finder.getDirections();
  } catch (e) {
    // Surface quota / service errors instead of hiding them as "route not found"
    console.error(e);
    throw new Error("Google Maps lookup failed: " + e.message);
  }
  return directions && directions.routes ? directions.routes : [];
}

function inEdsaBan_(loc) {
  var b = EDSA_BAN_BOX;
  return loc && loc.lat >= b.south && loc.lat <= b.north && loc.lng >= b.west && loc.lng <= b.east;
}

// True if any step drives on EDSA (with EDSA_NEVER: anywhere; else inside the banned stretch)
function usesBannedEdsa_(route) {
  return (route.legs || []).some(function (leg) {
    return (leg.steps || []).some(function (st) {
      var text = String(st.html_instructions || '');
      return /\bEDSA\b|Epifanio de los Santos/i.test(text) && (EDSA_NEVER || inEdsaBan_(st.start_location) || inEdsaBan_(st.end_location));
    });
  });
}

function inBox_(lat, lng, b) { return lat >= b[0] && lat <= b[2] && lng >= b[1] && lng <= b[3]; }
// Names of the ban-hour roads a Google route drives along (steps of 150 m or more inside the stretch)
function windowRoadsUsed_(route) {
  var hits = [];
  TRUCK_WINDOW_ROADS.forEach(function (w) {
    var used = (route.legs || []).some(function (leg) {
      return (leg.steps || []).some(function (st) {
        var text = String(st.html_instructions || '').replace(/<[^>]+>/g, ' ');
        if (!w[1].test(text) || (st.distance && st.distance.value < 150)) return false;
        var pts = st.polyline && st.polyline.points ? decodePolyline_(st.polyline.points) : [];
        if (st.start_location) pts.push([st.start_location.lat, st.start_location.lng]);
        return pts.some(function (p) { return inBox_(p[0], p[1], w[2]); });
      });
    });
    if (used) hits.push(w[0]);
  });
  return hits;
}
// The business district (and its rule) the destination is in, or null
function truckDistrictOf_(loc) {
  if (!loc) return null;
  for (var i = 0; i < TRUCK_DISTRICTS.length; i++) {
    var d = TRUCK_DISTRICTS[i];
    if (inBox_(loc.lat, loc.lng, d[2])) return { name: d[0], rule: d[1] };
  }
  return null;
}
// Best route for a truck: never EDSA (if any route avoids it); then the fewest ban-hour roads among routes no more
// than TRUCK_WINDOW_DETOUR_MAX times the shortest; then the shortest.
function pickTruck_(list) {
  list = list.filter(Boolean);
  if (!list.length) return null;
  var legal = list.filter(truckOk_);
  var pool = legal.length ? legal : list;
  var shortest = Math.min.apply(null, pool.map(function (r) { return r.km; }));
  var near = pool.filter(function (r) { return r.km <= shortest * TRUCK_WINDOW_DETOUR_MAX + 0.5; });
  near.sort(function (a, b) { return (a.window.length - b.window.length) || (a.km - b.km); });
  return near[0];
}

function routeInfo_(r) {
  var meters = 0, seconds = 0, expressway = 0;
  (r.legs || []).forEach(function (leg) {
    meters += leg.distance.value;
    seconds += leg.duration ? leg.duration.value : 0;
    (leg.steps || []).forEach(function (st) {
      if (EXPRESSWAY_RE.test(String(st.html_instructions || '')) && st.distance) expressway += st.distance.value;
    });
  });
  if (!meters) return null;
  var sky = skywayUse_(r);
  var last = r.legs[r.legs.length - 1];
  var detail = [];
  (r.legs || []).forEach(function (leg) {
    (leg.steps || []).forEach(function (st) { if (st.polyline && st.polyline.points) detail.push(st.polyline.points); });
  });
  return {
    km: meters / 1000,
    polyline: r.overview_polyline ? r.overview_polyline.points : '',
    detail: detail,
    start: r.legs[0].start_location,
    end: last.end_location,
    edsa: usesBannedEdsa_(r),
    skyway: sky.any,          // Google's route is on the Skyway somewhere
    skywayOff: sky.off,       // …outside the stretch right above Osmeña Highway / SLEX (a different road: not allowed)
    prohibited: prohibitedUsed_(r),   // other prohibited roads (Prohibited Roads sheet): Kennon, NAIAX, ferries…
    window: windowRoadsUsed_(r),
    warnings: (r.warnings || []).filter(function (w) { return !/has tolls/i.test(w); }).slice(0, 5),
    driveMin: Math.round(seconds / 60),
    expresswayKm: Math.min(expressway, meters) / 1000
  };
}

// The Google Maps driving route. Returns { km, polyline, start, end } or null.
function getRoute_(source, destination, via) {
  var routes = directions_(source, destination, via, false).map(routeInfo_).filter(Boolean);
  return routes.length ? routes[0] : null;
}

// The trailer route: like getRoute_, but kept off EDSA (see EDSA_NEVER) and off the Skyway.
// truckCheck: 'clear' (Google's route was fine), 'alternative' (shortest route off EDSA and the Skyway),
// 'atgrade' (Google used the Skyway, so the Metro Manila part was looked up toll-free), 'detour' (sent through a
// truck road to stay off EDSA), 'edsa' / 'skyway' (nothing better was found: check by hand).
// tollFree: the corridor's { from, always } (see PASIG_CORRIDORS).
function getTruckRoute_(source, destination, via, dir, tollFree) {
  via = via || [];
  var points = [source].concat(via, [destination]);
  var freeFn = tollFree && (tollFree.free || function (i) { return i >= tollFree.from; });
  var stopFixes = [];
  var raw;
  if (tollFree && tollFree.always) {
    var plan = planWithoutDetours_(points, freeFn);
    if (plan.fixes.length) { stopFixes = plan.fixes; points = plan.points; via = points.slice(1, -1); }
    raw = [plan.route];
  } else raw = directions_(source, destination, via, via.length === 0);
  var routes = raw.filter(Boolean).map(routeInfo_).filter(Boolean);
  if (!routes.length) return null;
  routes.forEach(function (r) { r.viaUsed = via; r.stopFixes = stopFixes; });
  var googleFirst = routes[0];
  var best = pickTruck_(routes);
  if (best && truckOk_(best)) {
    best.truckCheck = best === googleFirst ? 'clear' : 'alternative';
    return best;
  }
  var none = function () { return false; };
  // Toll-free legs that keep this trip off the Skyway (null when there is no sensible toll-free stretch)
  var offSkyway = null;
  if (tollFree && tollFree.free) {
    // A route from the route sheets: its toll-free legs already keep it off the Skyway; only the EDSA detour is tried
  } else if (dir === 'south') {
    points = [source].concat(via, [SOUTH_ATGRADE_JOIN], [destination]);
    offSkyway = { points: points, free: function (i) { return i === via.length; }, label: SOUTH_ATGRADE_LABEL };
  } else if (tollFree && !tollFree.always) {
    offSkyway = { points: [source].concat(via, [destination]), free: function (i) { return i >= tollFree.from; },
                  label: 'toll-free city streets after the expressway' };
  } else if (dir === 'metro' && !via.length) {
    offSkyway = { points: [source, destination], free: function () { return true; }, label: 'toll-free city streets' };
  }
  var tries = [];
  if (best.skywayOff && offSkyway) tries.push({ points: offSkyway.points, free: offSkyway.free, check: 'atgrade', label: offSkyway.label });
  var detour = TRUCK_DETOUR[dir];
  if (detour) {
    var dPoints = [source].concat(via, detour.via, [destination]);
    tries.push({ points: dPoints, free: tollFree && tollFree.free ? freeFn : none, check: 'detour', label: detour.label });
    if (offSkyway && dir !== 'south') {
      tries.push({ points: dPoints, free: offSkyway.free, check: 'detour', label: detour.label });
    }
  }
  for (var t = 0; t < tries.length; t++) {
    var tp = planWithoutDetours_(tries[t].points, tries[t].free);
    var d = routeInfo_(tp.route || {});
    if (d && truckOk_(d)) {
      d.truckCheck = tries[t].check;
      d.viaUsed = tp.points.slice(1, -1);
      d.detour = tries[t].label;
      d.stopFixes = stopFixes.concat(tp.fixes.filter(function (f) { return !stopFixes.some(function (x) { return x.stop === f.stop; }); }));
      return d;
    }
  }
  var fallback = best || routes[0];
  fallback.truckCheck = fallback.edsa ? 'edsa' : (fallback.skywayOff ? 'skyway' : 'prohibited');
  fallback.viaUsed = via;
  return fallback;
}

// A route trailers can take: off EDSA (see EDSA_NEVER) and off the Skyway (except right above the at-grade road)
function truckOk_(r) { return !!r && !r.edsa && !r.skywayOff && !(r.prohibited && r.prohibited.length); }

// Is Google's route on the Skyway? off = some of it is outside SKYWAY_ATGRADE_BOX (a road trailers can't follow)
function skywayUse_(route) {
  var any = false, off = false, b = SKYWAY_ATGRADE_BOX;
  var inBox = function (p) { return p[0] >= b.south && p[0] <= b.north && p[1] >= b.west && p[1] <= b.east; };
  (route.legs || []).forEach(function (leg) {
    (leg.steps || []).forEach(function (st) {
      var text = String(st.html_instructions || '').replace(/<[^>]+>/g, ' ');
      if (!/Skyway/i.test(text)) return;
      any = true;
      var pts = st.polyline && st.polyline.points ? decodePolyline_(st.polyline.points) : [];
      if (st.start_location) pts.push([st.start_location.lat, st.start_location.lng]);
      if (st.end_location) pts.push([st.end_location.lat, st.end_location.lng]);
      if (pts.some(function (p) { return !inBox(p); })) off = true;
    });
  });
  return { any: any, off: off };
}

// One Google route through points[0] → … → points[n], where leg i (points[i] → points[i+1]) is looked up toll-free
// when free(i) is true. Runs of legs with the same setting are one Google request; the pieces are joined.
function directionsPlan_(points, free) {
  var parts = [], start = 0;
  for (var i = 1; i < points.length; i++) {
    var f = !!free(i - 1);
    if (i === points.length - 1 || !!free(i) !== f) {
      var r = directions_(points[start], points[i], points.slice(start + 1, i), false, f)[0];
      if (!r) return null;
      parts.push(r);
      start = i;
    }
  }
  return parts.length === 1 ? parts[0] : joinRoutes_(parts);
}

// Joins Google routes end to end into one route object (legs, warnings, overview polyline)
function joinRoutes_(parts) {
  var legs = [], warnings = [], pts = [];
  parts.forEach(function (r) {
    legs = legs.concat(r.legs || []);
    warnings = warnings.concat(r.warnings || []);
    var p = r.overview_polyline ? decodePolyline_(r.overview_polyline.points) : [];
    pts = pts.concat(pts.length ? p.slice(1) : p);
  });
  var line = encodePolyline_(pts);
  // Keep the static map URL short enough: thin the line until it fits
  while (line.length > 6000 && pts.length > 20) {
    pts = pts.filter(function (p, k) { return k % 2 === 0 || k === pts.length - 1; });
    line = encodePolyline_(pts);
  }
  return { legs: legs, warnings: warnings, overview_polyline: { points: line } };
}

// [[lat, lng], ...] → Google's encoded polyline format
function encodePolyline_(pts) {
  var out = '', pLat = 0, pLng = 0;
  var enc = function (v) {
    v = v < 0 ? ~(v << 1) : (v << 1);
    var s = '';
    while (v >= 0x20) { s += String.fromCharCode((0x20 | (v & 0x1f)) + 63); v >>= 5; }
    return s + String.fromCharCode(v + 63);
  };
  pts.forEach(function (p) {
    var lat = Math.round(p[0] * 1e5), lng = Math.round(p[1] * 1e5);
    out += enc(lat - pLat) + enc(lng - pLng);
    pLat = lat; pLng = lng;
  });
  return out;
}

// ---------- Route review: terrain, traffic, road closures and constructions ----------
// Shown on the internal cost sheet. Each part is optional: if a lookup fails, the proposal is still made.

// Departure times (24-hour, Manila time) checked on the next weekday for the traffic review.
var TRAFFIC_HOURS = [5, 9, 13, 18, 22];
// Road advisories within this distance of the route are listed.
var ADVISORY_RADIUS_KM = 1;
var ADVISORY_TAB = 'Road Advisories';
var ADVISORY_HEAD = ['Type (Construction / Closure / Reblocking / Other)', 'Road / Location', 'Details',
                     'Start Date', 'End Date', 'Latitude', 'Longitude'];

function analyzeRoute_(route, source, proposalDate) {
  var out = { warnings: route.warnings || [], mapsLink: mapsLink_(source, route.target, route.viaUsed) };
  try { out.terrain = terrain_(route.polyline); } catch (e) { console.error('Terrain failed: ' + e.message); }
  try { out.traffic = traffic_(source, route.target, route.viaUsed); } catch (e) { console.error('Traffic failed: ' + e.message); }
  try {
    var pts = [];
    (route.detail && route.detail.length ? route.detail : [route.polyline]).forEach(function (p) { pts = pts.concat(decodePolyline_(p)); });
    out.advisories = matchAdvisories_(pts, proposalDate);
  } catch (e) { console.error('Advisories failed: ' + e.message); }
  out.advisoryUrl = advisoryUrl_();
  return out;
}

// Opens this route in Google Maps, where live traffic and closures are shown
function mapsLink_(source, target, via) {
  var u = 'https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=' + encodeURIComponent(source)
    + '&destination=' + encodeURIComponent(target || '');
  if (via && via.length) u += '&waypoints=' + encodeURIComponent(via.join('|'));
  return u;
}

// ----- terrain -----
function terrain_(polyline) {
  if (!polyline) return null;
  var res = Maps.newElevationSampler().samplePath(polyline, 64);
  if (!res || res.status !== 'OK' || !res.results || res.results.length < 2) return null;
  var r = res.results;
  var ascent = 0, descent = 0, maxGrade = 0, steepAt = null;
  for (var i = 1; i < r.length; i++) {
    var dh = r[i].elevation - r[i - 1].elevation;
    if (dh > 0) ascent += dh; else descent -= dh;
    var run = kmBetween_(r[i - 1].location, r[i].location) * 1000;
    if (run > 150) {
      var g = Math.abs(dh) / run * 100;
      if (g > maxGrade) { maxGrade = g; steepAt = { lat: r[i].location.lat, lng: r[i].location.lng, up: dh > 0 }; }
    }
  }
  var elev = r.map(function (x) { return Math.round(x.elevation); });
  var minM = Math.min.apply(null, elev), maxM = Math.max.apply(null, elev);
  var cls = maxGrade >= 6 || ascent >= 800 ? 'Mountainous' : maxGrade >= 4 || ascent >= 400 ? 'Hilly'
          : maxGrade >= 2 || maxM - minM >= 100 ? 'Rolling' : 'Flat';
  return { profile: elev, minM: minM, maxM: maxM, ascentM: Math.round(ascent), descentM: Math.round(descent),
           maxGradePct: Math.round(maxGrade * 10) / 10, steepUp: steepAt ? steepAt.up : null, cls: cls };
}

function kmBetween_(a, b) {
  var R = 6371, t = Math.PI / 180;
  var dLat = (b.lat - a.lat) * t, dLng = (b.lng - a.lng) * t;
  var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.sqrt(h));
}

// ----- traffic: Google's drive time in traffic for a few departure times on the next weekday -----
function traffic_(source, target, via) {
  var tz = 'Asia/Manila';
  var day = new Date(new Date().getTime() + 24 * 3600 * 1000);
  while (['Sat', 'Sun'].indexOf(Utilities.formatDate(day, tz, 'EEE')) >= 0) day = new Date(day.getTime() + 24 * 3600 * 1000);
  var dayKey = Utilities.formatDate(day, tz, 'yyyy-MM-dd');
  var hasTraffic = false;
  var slots = TRAFFIC_HOURS.map(function (h) {
    var depart = Utilities.parseDate(dayKey + ' ' + (h < 10 ? '0' : '') + h + ':00', tz, 'yyyy-MM-dd HH:mm');
    var finder = Maps.newDirectionFinder().setOrigin(source).setDestination(target).setRegion('ph')
      .setMode(Maps.DirectionFinder.Mode.DRIVING).setDepart(depart);
    (via || []).forEach(function (w) { finder.addWaypoint(w); });
    var d = finder.getDirections();
    var route = d && d.routes && d.routes[0];
    if (!route) return null;
    var sec = 0;
    route.legs.forEach(function (leg) {
      if (leg.duration_in_traffic) { hasTraffic = true; sec += leg.duration_in_traffic.value; }
      else sec += leg.duration.value;
    });
    return { hour: h, label: Utilities.formatDate(depart, tz, 'h:mm a'), min: Math.round(sec / 60) };
  }).filter(Boolean);
  if (!slots.length) return null;
  return { day: Utilities.formatDate(day, tz, 'EEE, MMM d'), slots: slots, hasTraffic: hasTraffic };
}

// ----- road advisories: constructions, closures, reblocking (kept by the team in a sheet) -----
function getAdvisorySheet_() {
  var ss = dmSs_();
  var sh = ss.getSheetByName(ADVISORY_TAB);
  if (!sh) {
    sh = ss.insertSheet(ADVISORY_TAB);
    sh.getRange(1, 1, 1, ADVISORY_HEAD.length).setValues([ADVISORY_HEAD]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(2, 4, sh.getMaxRows() - 1, 2).setNumberFormat('mmm d, yyyy');
    sh.getRange(1, 9).setValue('Add one row per road work or closure. Latitude/Longitude fill in automatically from Road / Location. '
      + 'Blank dates mean open-ended. Rows within ' + ADVISORY_RADIUS_KM + ' km of a route show in its route review.');
  }
  return sh;
}

function advisoryUrl_() {
  try {
    return 'https://docs.google.com/spreadsheets/d/' + DRIVER_MATRIX_ID + '/edit#gid=' + getAdvisorySheet_().getSheetId();
  } catch (e) { return ''; }
}

// Advisories in effect on the proposal date within ADVISORY_RADIUS_KM of the route points
function matchAdvisories_(pts, proposalDate) {
  if (!pts.length) return [];
  var sh = getAdvisorySheet_();
  var last = sh.getLastRow();
  if (last < 2) return [];
  var values = sh.getRange(2, 1, last - 1, ADVISORY_HEAD.length).getValues();
  var tz = 'Asia/Manila';
  var onKey = proposalDate || Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  var geocoded = 0, out = [];
  values.forEach(function (v, i) {
    var place = String(v[1] || '').trim();
    if (!place) return;
    var startKey = v[3] instanceof Date ? Utilities.formatDate(v[3], tz, 'yyyy-MM-dd') : '';
    var endKey = v[4] instanceof Date ? Utilities.formatDate(v[4], tz, 'yyyy-MM-dd') : '';
    if ((startKey && onKey < startKey) || (endKey && onKey > endKey)) return;
    var lat = Number(v[5]), lng = Number(v[6]);
    if (!(lat && lng) && geocoded < 10) {      // fill in the location once, then it is kept in the sheet
      geocoded++;
      var g = Maps.newGeocoder().setRegion('ph').geocode(place + ', Philippines');
      if (g && g.status === 'OK' && g.results.length) {
        lat = g.results[0].geometry.location.lat;
        lng = g.results[0].geometry.location.lng;
        sh.getRange(i + 2, 6, 1, 2).setValues([[lat, lng]]);
      }
    }
    if (!(lat && lng)) return;
    var km = distanceToPath_({ lat: lat, lng: lng }, pts);
    if (km <= ADVISORY_RADIUS_KM) {
      out.push({ type: String(v[0] || 'Advisory'), place: place, details: String(v[2] || ''),
                 start: startKey, end: endKey, km: Math.round(km * 100) / 100 });
    }
  });
  return out.sort(function (a, b) { return a.km - b.km; }).slice(0, 12);
}

// Shortest distance (km) from a point to a path of [lat, lng] points
function distanceToPath_(p, pts) {
  var best = Infinity;
  var kx = 111.32 * Math.cos(p.lat * Math.PI / 180), ky = 110.57;   // km per degree near the point
  for (var i = 0; i < pts.length; i++) {
    var ax = (pts[i][1] - p.lng) * kx, ay = (pts[i][0] - p.lat) * ky;
    if (i + 1 < pts.length) {
      var bx = (pts[i + 1][1] - p.lng) * kx, by = (pts[i + 1][0] - p.lat) * ky;
      var dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy;
      var t = len ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len)) : 0;
      best = Math.min(best, Math.sqrt(Math.pow(ax + t * dx, 2) + Math.pow(ay + t * dy, 2)));
    } else {
      best = Math.min(best, Math.sqrt(ax * ax + ay * ay));
    }
  }
  return best;
}

// Google's encoded polyline format → [[lat, lng], ...]
function decodePolyline_(str) {
  var i = 0, lat = 0, lng = 0, out = [];
  str = String(str || '');
  while (i < str.length) {
    var b, shift = 0, res = 0;
    do { b = str.charCodeAt(i++) - 63; res |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
    lat += (res & 1) ? ~(res >> 1) : (res >> 1);
    shift = 0; res = 0;
    do { b = str.charCodeAt(i++) - 63; res |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
    lng += (res & 1) ? ~(res >> 1) : (res >> 1);
    out.push([lat / 1e5, lng / 1e5]);
  }
  return out;
}

// Route map for the internal cost sheet: Manila Port (A) to the client (B), route in 2C red.
// Returns a data: URL, or '' if the map can't be drawn (the proposal still works without it).
// width/height: 640×360 for the internal cost sheet, a wide 640×200 strip for the one-page client proposal.
function routeMapImage_(routeMap, width, height) {
  if (!routeMap || !routeMap.polyline) return '';
  try {
    var map = Maps.newStaticMap()
      .setSize(width || 640, height || 360)
      .setMapType(Maps.StaticMap.Type.ROADMAP)
      .setLanguage('en');
    try { map.setPathStyle(5, '0xD93126', null); } catch (e) { /* default path style */ }
    map.addPath(routeMap.polyline);
    if (routeMap.start) {
      map.setMarkerStyle(Maps.StaticMap.MarkerSize.MID, '0x17191D', 'A');
      map.addMarker(routeMap.start.lat, routeMap.start.lng);
    }
    if (routeMap.end) {
      map.setMarkerStyle(Maps.StaticMap.MarkerSize.MID, '0xD93126', 'B');
      map.addMarker(routeMap.end.lat, routeMap.end.lng);
    }
    var blob = map.getBlob();
    return 'data:' + (blob.getContentType() || 'image/png') + ';base64,' + Utilities.base64Encode(blob.getBytes());
  } catch (e) {
    console.error('Route map failed: ' + e.message);
    return '';
  }
}

// Turns proposal HTML into a PDF blob. Used for downloads and for the copies saved to Drive.
function pdfBlob_(htmlContent, fileName) {
  // Print version: white paper, 2C black and red. Sized to keep the client proposal on one A4 page.
  // Floats instead of flexbox: the Apps Script PDF renderer handles floats more reliably.
  var style = "<style>" +
    "@page { size: A4; margin: 12mm 14mm; }" +
    "body { font-family: Helvetica, Arial, sans-serif; margin: 0; padding: 0; color: #17191D; background: #ffffff; font-size: 11px; }" +
    ".creative-receipt { border-top: 4px solid #D93126; padding-top: 12px; }" +
    ".doc-head { width: 100%; border-collapse: collapse; margin-bottom: 10px; }" +
    ".doc-head td { padding: 0; vertical-align: middle; }" +
    ".dh-logo { width: 120px; }" +
    ".dh-text { text-align: right; }" +
    ".brand-logo { width: 112px; height: auto; display: block; }" +
    ".badge { display: inline-block; background: #FFF7EA; color: #B45309; border: 1px solid #F2C46B; font-size: 9px; font-weight: bold; padding: 2px 8px; border-radius: 8px; margin-bottom: 4px; }" +
    ".receipt-title { font-family: Georgia, 'Times New Roman', serif; font-size: 22px; color: #17191D; }" +
    ".receipt-company { font-size: 12px; font-weight: bold; color: #17191D; margin-top: 2px; }" +
    ".receipt-contact { font-size: 10px; color: #454A52; }" +
    ".receipt-date { font-size: 10px; color: #6B7079; }" +
    ".encl-lead { font-size: 10px; color: #454A52; margin-top: 2px; }" +
    ".encl-list { margin: 3px 0 0; padding-left: 16px; font-size: 10.5px; color: #17191D; line-height: 1.5; }" +
    ".terms-list { margin: 3px 0 0; padding-left: 16px; font-size: 9.5px; color: #454A52; line-height: 1.45; }" +
    ".terms-list li { margin-bottom: 2px; }" +
    ".receipt-route { font-weight: bold; font-size: 12px; color: #17191D; background: #FDECEA; border-left: 3px solid #D93126; padding: 7px 10px; margin-bottom: 4px; }" +
    ".route-meta { font-size: 10px; font-weight: normal; color: #454A52; margin-top: 1px; }" +
    ".receipt-meta { font-size: 10px; color: #6B7079; margin-bottom: 6px; }" +
    ".section-label { font-family: Georgia, 'Times New Roman', serif; font-size: 14px; color: #D93126; margin-top: 12px; margin-bottom: 1px; }" +
    ".receipt-row { padding: 5px 0; border-bottom: 1px dashed #D6D3D1; clear: both; overflow: hidden; font-size: 11px; }" +
    ".receipt-row > span:nth-child(1) { float: left; color: #454A52; }" +
    ".receipt-row > span:nth-child(2) { float: right; font-weight: bold; color: #17191D; }" +
    ".line-item > span:nth-child(1) { width: 76%; }" +
    ".li-label { display: block; font-weight: bold; color: #17191D; }" +
    ".li-formula { display: block; font-size: 9.5px; color: #454A52; margin-top: 1px; line-height: 1.4; }" +
    ".li-formula b { color: #17191D; }" +
    ".bold { border-bottom: 1px solid #8A8F96; padding-top: 7px; margin-top: 2px; }" +
    ".bold > span:nth-child(1) { color: #17191D; font-weight: bold; }" +
    ".income > span:nth-child(2) { color: #0F7B55; }" +
    ".warn > span:nth-child(2) { color: #B45309; }" +
    ".total { border-bottom: 0; border-top: 2px solid #17191D; padding-top: 8px; margin-top: 8px; }" +
    ".total > span:nth-child(1) { color: #17191D; font-weight: bold; font-size: 11.5px; padding-top: 5px; }" +
    ".total > span:nth-child(2) { font-family: Georgia, 'Times New Roman', serif; color: #D93126; font-weight: normal; font-size: 20px; }" +
    ".total.warn > span:nth-child(2) { color: #B45309; }" +
    ".note { margin-top: 10px; font-size: 10px; color: #454A52; background: #F7F7F8; border-left: 2px solid #D93126; padding: 7px 10px; line-height: 1.45; }" +
    ".note.warn-note { border-left-color: #B45309; background: #FFF7EA; color: #7C3A06; }" +
    ".route-map { margin: 8px 0 2px; page-break-inside: avoid; }" +
    ".route-map img { display: block; width: 100%; height: auto; border: 1px solid #D6D3D1; }" +
    ".client-map { margin: 6px 0 0; page-break-inside: avoid; }" +
    ".client-map img { display: block; width: 100%; height: auto; border: 1px solid #D6D3D1; }" +
    ".client-map .route-map-cap { margin-top: 2px; }" +
    ".route-map-cap { margin-top: 3px; font-size: 9px; color: #6B7079; }" +
    ".review-grid { width: 100%; border-collapse: collapse; margin-top: 4px; font-size: 10px; }" +
    ".review-grid td { padding: 4px 6px 4px 0; vertical-align: top; color: #454A52; border-bottom: 1px dashed #D6D3D1; }" +
    ".review-grid td.k { width: 34%; color: #6B7079; }" +
    ".review-grid td.v b { color: #17191D; }" +
    ".mix-row { clear: both; overflow: hidden; margin-top: 4px; font-size: 10px; color: #454A52; }" +
    ".mix-label { float: left; width: 30%; }" +
    ".mix-bar { float: left; width: 48%; height: 7px; margin-top: 4px; background: #EEECEB; }" +
    ".mix-bar span { display: block; height: 7px; background: #D93126; }" +
    ".mix-bar span.alt { background: #17191D; }" +
    ".mix-val { float: right; width: 20%; text-align: right; font-weight: bold; color: #17191D; }" +
    ".flag-list { margin: 6px 0 0; padding-left: 16px; font-size: 10px; color: #454A52; }" +
    ".review-sub { margin: 9px 0 2px; font-size: 10px; font-weight: bold; color: #17191D; }" +
    ".elev-profile { height: 46px; overflow: hidden; margin-top: 4px; border-bottom: 1px solid #8A8F96; }" +
    ".elev-col { float: left; height: 46px; }" +
    ".elev-col span { display: block; }" +
    ".elev-col span.bar { background: #D93126; margin-right: 1px; }" +
    ".elev-axis { clear: both; overflow: hidden; font-size: 8.5px; color: #6B7079; margin-top: 2px; }" +
    ".elev-axis span { float: left; } .elev-axis span.r { float: right; }" +
    ".traffic-table { width: 100%; border-collapse: collapse; margin-top: 4px; font-size: 10px; }" +
    ".traffic-table td { padding: 3px 6px 3px 0; border-bottom: 1px dashed #D6D3D1; color: #454A52; }" +
    ".traffic-table tr.best td { color: #0F7B55; font-weight: bold; }" +
    ".traffic-table tr.worst td { color: #B45309; font-weight: bold; }" +
    ".adv { margin-top: 4px; padding: 4px 6px; font-size: 10px; color: #454A52; border-left: 2px solid #B45309; background: #FFF7EA; }" +
    ".adv b { color: #17191D; }" +
    ".review-link { font-size: 10px; color: #D93126; }" +
    ".rate-table { width: 100%; margin-top: 12px; border-collapse: collapse; font-size: 10px; }" +
    ".rate-table th { padding: 4px 6px; text-align: left; font-size: 9px; color: #6B7079; border-bottom: 1px solid #8A8F96; }" +
    ".rate-table td { padding: 4px 6px; color: #454A52; border-bottom: 1px solid #E7E5E4; }" +
    ".rate-table tr.applied td { color: #17191D; font-weight: bold; background: #FDECEA; }" +
    ".rate-table tr.applied td:first-child { border-left: 3px solid #D93126; }" +
    ".table-note { margin-top: 5px; font-size: 9px; color: #6B7079; line-height: 1.4; }" +
    ".signoff { margin-top: 14px; page-break-inside: avoid; }" +
    ".terms-sign { width: 100%; border-collapse: collapse; margin-top: 2px; page-break-inside: avoid; }" +
    ".terms-sign td { padding: 0; vertical-align: bottom; }" +
    ".terms-sign td.ts-terms { vertical-align: top; padding-right: 16px; }" +
    ".terms-sign td.ts-sign { width: 200px; }" +
    ".terms-sign .signoff { margin-top: 0; }" +
    ".rate-split { width: 100%; border-collapse: collapse; margin-top: 10px; }" +
    ".rate-split td.rs-l, .rate-split td.rs-r { width: 50%; padding: 0; vertical-align: top; }" +
    ".rate-split td.rs-l { padding-right: 6px; } .rate-split td.rs-r { padding-left: 6px; }" +
    ".rate-split .rate-table { margin-top: 0; font-size: 9.5px; }" +
    ".rate-split .rate-table th { font-size: 8.5px; }" +
    ".rate-split .rate-table td { padding: 3px 5px; }" +
    ".signoff-lead { font-size: 10.5px; color: #454A52; }" +
    ".sig-line { width: 190px; min-height: 32px; border-bottom: 1px solid #17191D; }" +
    ".sig-img { display: block; height: 56px; width: auto; margin: 0 0 -8px 22px; }" +
    ".sig-name { margin-top: 4px; font-family: Georgia, 'Times New Roman', serif; font-size: 15px; color: #17191D; }" +
    ".sig-role { margin-top: 1px; font-size: 9.5px; color: #454A52; }" +
    "</style>";

  var fullHtml = "<html><head>" + style + "</head><body><div class='creative-receipt'>" + htmlContent + "</div></body></html>";
  return Utilities.newBlob(fullHtml, MimeType.HTML, 'proposal.html')
    .getAs(MimeType.PDF)
    .setName(fileName || '2C_Trucking_Proposal.pdf');
}

// Called by the app's Download PDF button for the internal cost sheet.
function generatePDFProposal(htmlContent) {
  teamOnly_();
  var blob = pdfBlob_(htmlContent);
  return "data:application/pdf;base64," + Utilities.base64Encode(blob.getBytes());
}

// Called by the app for the client proposal: the proposal page as a PDF, plus the brokerage's MOA and/or
// Truck Agreement when they are ticked. The app joins them into one PDF in the browser.
// opts: { brokerId, includeMoa, includeTruck, newId, revisionOf }. With newId, a proposal ID is created and
// put in place of __REF__ in the HTML (the app then saves the proposal under that ID).
// Returns { id, pdf (base64), docs: { moa, truck } (base64), missing: [labels not in Drive] }.
function renderProposalPdf(htmlContent, opts) {
  opts = opts || {};
  if (brokerMode_() || opts.brokerAuth) {
    var who = brokerFromAuth_(opts.brokerAuth);
    opts = { brokerId: who.v[0], includeMoa: !!opts.includeMoa, includeTruck: !!opts.includeTruck, newId: false };
  }
  var id = opts.newId ? newProposalId_(ID_RE.test(String(opts.revisionOf || '')) ? String(opts.revisionOf) : '') : '';
  var html = String(htmlContent || '');
  if (id) html = html.split('__REF__').join(id);
  var out = { id: id, pdf: Utilities.base64Encode(pdfBlob_(html).getBytes()), docs: {}, missing: [] };
  var want = [];
  if (opts.includeMoa) want.push('moa');
  if (opts.includeTruck) want.push('truck');
  if (want.length) {
    var found = opts.brokerId ? findRow_(brokersSheet_(), BROKER_HEAD.length, opts.brokerId) : null;
    want.forEach(function (k) {
      var doc = BROKER_DOCS[k];
      var fid = found ? found.v[doc.col - 1] : '';
      if (!fid) { out.missing.push(doc.label); return; }
      try {
        out.docs[k] = Utilities.base64Encode(DriveApp.getFileById(fid).getBlob().getBytes());
      } catch (e) {
        console.error('Could not read ' + doc.label + ' ' + fid + ': ' + e.message);
        out.missing.push(doc.label);
      }
    });
  }
  return out;
}

// ---------- Email the client proposal to the brokerage ----------
// The web app runs as the person using it ("Execute as: User accessing the web app"), so the email is sent from
// that person's own Google account; "Send me a copy" goes to that same account.
// req: { proposalId, to, cc, subject, body, copyMe, fileName, clientHtml }
// The attachment is the client proposal PDF saved in Drive (with any enclosed MOA / Truck Agreement);
// if that copy can't be read, a fresh PDF is made from clientHtml.
function emailProposal(req) {
  teamOnly_();
  var m = buildProposalMail_(req || {});
  // A team member signed in on the shared link sends from their own Gmail, through the 2C Mailer (see MAILER)
  var mailer = mailerUrl_();
  if (mailer && TEAM_USER_) {
    var token = newMailJob_(m, TEAM_USER_);
    return { job: token, mailer: mailer + '?job=' + token, sender: TEAM_USER_ };
  }
  MailApp.sendEmail(m.mail);
  return recordEmailed_(m.id, m.to, '');
}

// The proposal email: message, the client PDF (from Drive, or made now) and the logo. → { mail, id, to }
function buildProposalMail_(req) {
  var to = cleanEmails_(req.to);
  if (!to.length) throw new Error('Enter the email address to send to.');
  var cc = cleanEmails_(req.cc);
  var subject = clean_(req.subject, 200);
  if (!subject) throw new Error('Enter a subject.');
  var body = String(req.body || '').replace(/\r/g, '').trim().slice(0, 6000);
  var id = String(req.proposalId || '');
  if (!ID_RE.test(id)) throw new Error('Save the proposal first, then email it.');
  var fileName = String(req.fileName || '').replace(/[^A-Za-z0-9._-]/g, '_') || 'Trailer_Rate_Proposal_' + id + '.pdf';

  var sheet = getProposalSheet_();
  var rowNum = proposalRow_(sheet, id);
  var blob = null;
  if (rowNum && sheet.getLastColumn() >= COL_PDF_CLIENT) {
    var m = String(sheet.getRange(rowNum, COL_PDF_CLIENT).getValue() || '').match(/\/d\/([-\w]+)/);
    if (m) {
      try { blob = DriveApp.getFileById(m[1]).getBlob(); }
      catch (e) { console.error('Saved PDF not readable, making a fresh one: ' + e.message); }
    }
  }
  if (!blob && req.clientHtml) blob = pdfBlob_(String(req.clientHtml), fileName);
  if (!blob) throw new Error("The proposal's PDF was not found in Drive. Save the proposal again, then email it.");
  blob.setName(fileName);

  var logo = brandLogoBlob_();
  var who = signatory_();
  var mail = {
    to: to.join(','),
    subject: subject,
    body: body + '\n\nSincerely,\n' + who.name + '\n' + [who.title, who.company].filter(Boolean).join(', '),
    htmlBody: emailHtml_(body, !!logo, who),
    attachments: [blob],
    name: who.company || '2C Trucking'
  };
  if (cc.length) mail.cc = cc.join(',');
  if (req.copyMe) { var me = TEAM_USER_ || Session.getEffectiveUser().getEmail(); if (me) mail.bcc = me; }
  if (TEAM_USER_) mail.replyTo = TEAM_USER_;   // sent from the owner's account on the shared link: replies go to the team member
  if (logo) mail.inlineImages = { logo: logo };
  return { mail: mail, id: id, to: to };
}

// After sending: "Emailed" on the proposal (with who sent it, when not the owner), and a Draft becomes Sent
function recordEmailed_(id, to, from) {
  var sheet = getProposalSheet_();
  var rowNum = proposalRow_(sheet, id);
  var when = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
  var status = '';
  if (rowNum) {
    ensureProposalHeaders_(sheet);
    var cell = sheet.getRange(rowNum, COL_EMAILED);
    var prev = String(cell.getValue() || '');
    cell.setValue((prev ? prev + '\n' : '') + when + ' to ' + to.join(', ') + (from ? ' (from ' + from + ')' : ''));
    // A Draft that has been emailed is now Sent (Accepted / Declined are left alone)
    status = String(sheet.getRange(rowNum, COL_STATUS).getValue() || 'Draft');
    if (status === 'Draft' || status === 'Expired' || STATUSES.indexOf(status) < 0) {
      status = 'Sent';
      sheet.getRange(rowNum, COL_STATUS, 1, 2).setValues([[status, stamp_()]]);
    }
  }
  return { to: to.join(', '), at: when, status: status, from: from || '' };
}

// ================= MAILER: proposal emails from the team member's own Gmail =================
// The app runs as the owner, so it can only send from the owner's account. The 2C Mailer is a separate small Apps
// Script web app that runs as the person using it and can only send email (mailer/ in the repo). With its link in
// Settings → Team → 2C Mailer link, a team member's proposal email becomes a one-time job: the app builds the message
// and PDF and keeps it (private, in the owner's Drive) for MAILJOB_MINUTES under a random key; the page opens the
// Mailer, which reads the job from this app (?mailjob=key), sends it from the person's Gmail and reports back
// (?mailjob_done=key); then the proposal is marked emailed. The Mailer never has access to the 2C sheets or files.
var MAILJOB_MINUTES = 15;
function mailerUrl_() {
  var u = String(settings_().mailer_url || '').trim();
  return /^https:\/\/script\.google\.com\/(a\/[^\/]+\/)?macros\/s\/[-\w]+\/exec$/.test(u) ? u : '';
}
// Called when the email window opens: who the email will come from
function mailerMode() {
  teamOnly_();
  var gmail = !!(mailerUrl_() && TEAM_USER_);
  return { gmail: gmail, sender: gmail ? TEAM_USER_ : String(Session.getEffectiveUser().getEmail() || '') };
}
function mailJobFolder_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('mailjob_folder');
  if (id) { try { var f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { /* make a new one */ } }
  var folder = DriveApp.createFolder('2C Mailer jobs (temporary, private)');
  props.setProperty('mailjob_folder', folder.getId());
  return folder;
}
function mailJobState_(token, state) {
  var cache = CacheService.getScriptCache();
  if (state) { cache.put('mjs_' + token, JSON.stringify(state), 21600); return state; }
  try { return JSON.parse(cache.get('mjs_' + token) || 'null'); } catch (e) { return null; }
}
function newMailJob_(m, sender) {
  var folder = mailJobFolder_();
  // jobs left over (never sent) go after an hour
  var old = Date.now() - 3600 * 1000, files = folder.getFiles();
  while (files.hasNext()) { var f = files.next(); if (f.getDateCreated().getTime() < old) { try { f.setTrashed(true); } catch (e) { /* fine */ } } }
  var token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  var enc = function (b) { return { name: b.getName() || 'file', mimeType: b.getContentType(), b64: Utilities.base64Encode(b.getBytes()) }; };
  var mail = m.mail;
  var job = {
    sender: normEmail_(sender), id: m.id, created: Date.now(), expires: Date.now() + MAILJOB_MINUTES * 60000,
    mail: { to: mail.to, cc: mail.cc || '', subject: mail.subject, body: mail.body, htmlBody: mail.htmlBody, name: mail.name,
            attachments: (mail.attachments || []).map(enc),
            inline: mail.inlineImages ? { logo: enc(mail.inlineImages.logo) } : null }
  };
  var file = folder.createFile('mailjob-' + token.slice(0, 8) + '.json', JSON.stringify(job), MimeType.PLAIN_TEXT);
  CacheService.getScriptCache().put('mj_' + token, file.getId(), MAILJOB_MINUTES * 60);
  mailJobState_(token, { state: 'waiting', id: m.id, sender: job.sender });
  return token;
}
function mailJobFile_(token) {
  token = String(token || '').replace(/[^a-f0-9]/g, '');
  if (token.length !== 64) return null;
  var fileId = CacheService.getScriptCache().get('mj_' + token);
  if (!fileId) return null;
  try { var f = DriveApp.getFileById(fileId); return f.isTrashed() ? null : { token: token, file: f, job: JSON.parse(f.getBlob().getDataAsString()) }; }
  catch (e) { return null; }
}
function jsonOut_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
// ?mailjob=key (&peek=1 to see who, to whom and what, without taking it) — called by the 2C Mailer
function mailJobOut_(p) {
  var j = mailJobFile_(p.mailjob);
  if (!j || Date.now() > j.job.expires) return jsonOut_({ ok: false, error: 'This email has expired or was already sent. Send it again from the 2C Calculator.' });
  var st = mailJobState_(j.token) || { state: 'waiting' };
  var m = j.job.mail;
  var summary = { ok: true, id: j.job.id, sender: j.job.sender, to: m.to, cc: m.cc, subject: m.subject,
                  files: m.attachments.map(function (a) { return a.name; }), state: st.state };
  if (p.peek) return jsonOut_(summary);
  if (st.state === 'sending' || st.state === 'sent') return jsonOut_({ ok: false, error: 'This email is already being sent or was sent.' });
  mailJobState_(j.token, { state: 'sending', id: j.job.id, sender: j.job.sender, by: normEmail_(p.as || '') });
  summary.mail = m;
  return jsonOut_(summary);
}
// ?mailjob_done=key&from=… (or &error=…) — the Mailer reports back
function mailJobDone_(p) {
  var j = mailJobFile_(p.mailjob_done);
  if (!j) return jsonOut_({ ok: false, error: 'Unknown or expired email.' });
  var st = mailJobState_(j.token) || {};
  if (st.state === 'sent') return jsonOut_({ ok: true, already: true });
  if (p.error) {
    mailJobState_(j.token, { state: 'failed', id: j.job.id, sender: j.job.sender, error: String(p.error).slice(0, 300) });
    return jsonOut_({ ok: true });
  }
  var from = normEmail_(p.from || '') || j.job.sender;
  var to = String(j.job.mail.to || '').split(',').concat(String(j.job.mail.cc || '').split(',')).filter(Boolean);
  var res = recordEmailed_(j.job.id, String(j.job.mail.to || '').split(',').filter(Boolean), from);
  res.cc = j.job.mail.cc || '';
  mailJobState_(j.token, { state: 'sent', id: j.job.id, sender: j.job.sender, result: res, recipients: to.length });
  try { j.file.setTrashed(true); } catch (e) { /* fine */ }
  CacheService.getScriptCache().remove('mj_' + j.token);
  return jsonOut_({ ok: true });
}
// The page waits on this after opening the Mailer
function mailJobStatus(token) {
  teamOnly_();
  token = String(token || '').replace(/[^a-f0-9]/g, '');
  var st = mailJobState_(token);
  if (!st) return { state: 'expired' };
  if (TEAM_USER_ && st.sender && st.sender !== normEmail_(TEAM_USER_)) return { state: 'expired' };
  return st;
}

// "a@x.com, b@y.com" → ['a@x.com', 'b@y.com']; a bad address stops the send with a clear message
function cleanEmails_(s) {
  return String(s || '').split(/[,;\s]+/).map(function (x) { return x.trim(); }).filter(Boolean).map(function (x) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x)) throw new Error('Check this email address: ' + x);
    return x;
  });
}

// Row number of a saved proposal in the Proposals sheet, or 0
function proposalRow_(sheet, id) {
  var last = sheet.getLastRow();
  if (last < 1 || sheet.getLastColumn() < COL_PROPOSAL_ID) return 0;
  var ids = sheet.getRange(1, COL_PROPOSAL_ID, last, 1).getValues();
  for (var i = ids.length - 1; i >= 0; i--) if (String(ids[i][0]) === String(id)) return i + 1;
  return 0;
}

// The 2C logo from Logo.html (a data: image) for the email header, or null if it isn't one
function brandLogoBlob_() {
  try {
    var m = HtmlService.createHtmlOutputFromFile('Logo').getContent().match(/src="data:(image\/[a-z+.-]+);base64,([^"]+)"/i);
    return m ? Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], 'logo') : null;
  } catch (e) { return null; }
}

// The message as a simple branded email: white card, red top bar, the text, the sign-off from Settings
function emailHtml_(body, hasLogo, who) {
  who = who || signatory_();
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var paragraphs = body.split(/\n{2,}/).map(function (p) {
    return '<p style="margin:0 0 14px">' + esc(p).replace(/\n/g, '<br>') + '</p>';
  }).join('');
  return '<div style="background:#F7F1F0;padding:28px 12px;font-family:Helvetica,Arial,sans-serif;color:#17191D;font-size:14px;line-height:1.55">'
    + '<div style="max-width:600px;margin:0 auto;background:#FFFFFF;border-radius:16px;border-top:4px solid #D93126;padding:26px 28px">'
    + (hasLogo ? '<img src="cid:logo" alt="' + esc(who.company) + '" style="display:block;height:48px;width:auto;margin-bottom:18px">'
               : '<div style="font-size:22px;font-weight:bold;color:#D93126;margin-bottom:18px">' + esc(who.company) + '</div>')
    + paragraphs
    + '<p style="margin:22px 0 0">Sincerely,</p>'
    + '<p style="margin:14px 0 0;font-family:Georgia,\'Times New Roman\',serif;font-size:19px">' + esc(who.name) + '</p>'
    + '<p style="margin:2px 0 0;color:#454A52;font-size:12.5px">' + esc([who.title, who.company].filter(Boolean).join(', ')) + '</p>'
    + '</div></div>';
}

// Which documents a saved proposal included, for the Proposals sheet
function enclosureText_(record) {
  var out = [];
  if (record.includeMoa) out.push('MOA');
  if (record.includeTruck) out.push('Truck Agreement');
  return out.join(', ');
}

// RUN THIS ONCE from the Apps Script editor (select authorizeDrive, then Run) and allow access.
// It grants the Drive and email permissions the app needs and creates both Drive folders.
// (The web app runs as the person using it, so each person is also asked to allow access the first time they open it.)
function authorizeDrive() {
  var folder = getProposalFolder_();
  var agreements = getAgreementFolder_();
  Logger.log('Drive access OK. Saved PDFs go to: ' + folder.getName() + '  ' + folder.getUrl());
  Logger.log('Uploaded MOAs and Truck Agreements go to: ' + agreements.getName() + '  ' + agreements.getUrl());
  Logger.log('Email OK. Proposals are emailed from ' + Session.getEffectiveUser().getEmail()
    + ' (' + MailApp.getRemainingDailyQuota() + ' emails left today).');
}

// The Drive folder for saved PDFs. Its ID is remembered, so renaming or moving the folder is fine.
function getProposalFolder_() { return sharedOrOwnFolder_('proposal_folder_id', 'PROPOSAL_FOLDER_ID', PROPOSAL_FOLDER_NAME); }

// A shared folder from Settings when one is set (everyone's files in one place), otherwise the person's own
function sharedOrOwnFolder_(settingKey, propKey, name) {
  var id = String(settings_()[settingKey] || '').trim();
  if (id) {
    try { return DriveApp.getFolderById(id); }
    catch (e) { throw new Error('The shared Drive folder set in Settings could not be opened. Check the folder ID and that it is shared with you.'); }
  }
  return namedFolder_(propKey, name);
}

// The app runs as the person using it, so a PDF one person saves lives in that person's Drive. Sharing it
// "anyone with the link can view" lets another person's session attach or merge it. The links only appear
// in the app's own sheets. Remove the call to shareForApp_ if you would rather share folders by hand.
function shareForApp_(file) {
  try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }
  catch (e) { console.error('Could not share ' + file.getName() + ': ' + e.message); }
}

// A Drive folder found by its remembered ID, or by name, or created. The ID is kept per person
// (user properties), since each person's files are in their own Drive.
function namedFolder_(propKey, name) {
  var props = PropertiesService.getUserProperties();
  var id = props.getProperty(propKey);
  if (id) {
    try {
      var f = DriveApp.getFolderById(id);
      if (!f.isTrashed()) return f;
    } catch (e) { /* folder deleted or no access: find or create it again */ }
  }
  var found = DriveApp.getFoldersByName(name);
  var folder = found.hasNext() ? found.next() : DriveApp.createFolder(name);
  props.setProperty(propKey, folder.getId());
  return folder;
}

// ---------- Saved proposals (shown in the app's "Proposals" tab) ----------
// Proposals sheet columns A–AI hold the figures; AJ = Proposal ID, AK = full proposal (JSON),
// so a saved proposal can be reopened exactly as it was generated.
var COL_PROPOSAL_ID = 36;   // AJ
var COL_RECORD_JSON = 37;   // AK
var COL_PDF_CLIENT = 38;    // AL  link to the saved client proposal PDF
var COL_PDF_INTERNAL = 39;  // AM  link to the saved internal cost sheet PDF
var COL_CLIENT = 41;        // AO  client (delivery point); column C holds the broker
var COL_EMAILED = 46;       // AT  when and to whom the proposal was emailed (one line per send)
var COL_PREPARED_BY = 47;   // AU  email of the person who generated it
var COL_VALID_UNTIL = 48;   // AV  validity date (yyyy-mm-dd)
var COL_STATUS = 49;        // AW  Draft | Sent | Accepted | Declined | Expired
var COL_STATUS_CHANGED = 50;// AX  when and who last set the status
var COL_REVISION_OF = 51;   // AY  the proposal this one revises
var COL_SUPERSEDED_BY = 52; // AZ  the newer revision that replaced this one
var COL_DISPATCH = 53;      // BA  dispatch order (JSON)
var COL_LAST = 53;
var STATUSES = ['Draft', 'Sent', 'Accepted', 'Declined', 'Expired'];
var ID_RE = /^2C-\d{6}-\d{6}(-R\d+)?$/;

function getProposalSheet_() {
  var ss = openShared_(SHEET_ID, 'proposals');
  return ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
}

// Fills in headers for the newer columns when row 1 is a header row and they are blank.
function ensureProposalHeaders_(sheet) {
  if (sheet.getLastRow() < 1) return;
  var a1 = sheet.getRange(1, 1).getValue();
  if (a1 instanceof Date || a1 === '') return;
  var extra = { 34: 'Fuel Efficiency (km/L)', 35: 'Maintenance per Km (PHP)', 36: 'Proposal ID', 37: 'Proposal (JSON)',
                38: 'Client Proposal PDF', 39: 'Internal Cost Sheet PDF', 40: 'Toll Route (Class 3)',
                41: 'Client', 42: 'Broker ID', 43: 'Client ID', 44: 'Address ID', 45: 'Enclosed Documents', 46: 'Emailed',
                47: 'Prepared By', 48: 'Valid Until', 49: 'Status', 50: 'Status Changed', 51: 'Revision Of',
                52: 'Superseded By', 53: 'Dispatch Order' };
  if (sheet.getMaxColumns() < COL_LAST) sheet.insertColumnsAfter(sheet.getMaxColumns(), COL_LAST - sheet.getMaxColumns());
  var n = COL_LAST - 34 + 1;
  var cur = sheet.getRange(1, 34, 1, n).getValues()[0];
  for (var i = 0; i < n; i++) {
    if (cur[i] === '') sheet.getRange(1, 34 + i).setValue(extra[34 + i]).setFontWeight('bold');
  }
}

// New reference number. For a revision, the base number plus -R2, -R3, … (one more than the revisions so far).
function newProposalId_(revisionOf) {
  if (!revisionOf) return '2C-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMdd-HHmmss');
  var base = String(revisionOf).replace(/-R\d+$/, '');
  var sheet = getProposalSheet_();
  var last = sheet.getLastRow(), n = 1;
  if (last >= 1 && sheet.getLastColumn() >= COL_PROPOSAL_ID) {
    sheet.getRange(1, COL_PROPOSAL_ID, last, 1).getValues().forEach(function (r) {
      var m = String(r[0]).match(/-R(\d+)$/);
      if (String(r[0]).indexOf(base) === 0 && m) n = Math.max(n, Number(m[1]));
    });
  }
  return base + '-R' + (n + 1);
}

// Draft and Sent proposals past their validity date count as Expired
function effectiveStatus_(status, validUntil, supersededBy) {
  status = STATUSES.indexOf(status) >= 0 ? status : 'Draft';
  if (supersededBy) return 'Revised';
  if ((status === 'Draft' || status === 'Sent') && validUntil && validUntil < dateKey_(new Date())) return 'Expired';
  return status;
}

function stamp_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm') + ' · ' + (currentUserEmail_() || 'app');
}

// Called by the app's Proposals tab: sets Draft / Sent / Accepted / Declined / Expired by hand.
function setProposalStatus(id, status) {
  teamOnly_();
  if (STATUSES.indexOf(status) < 0) throw new Error('Unknown status.');
  var sheet = getProposalSheet_();
  var rowNum = proposalRow_(sheet, id);
  if (!rowNum) throw new Error('Proposal ' + id + ' was not found.');
  ensureProposalHeaders_(sheet);
  sheet.getRange(rowNum, COL_STATUS, 1, 2).setValues([[status, stamp_()]]);
  return { id: id, status: status, changed: stamp_() };
}

// Called by the app: removes a saved proposal for good. Its row goes, its two PDFs go to the Drive trash,
// its dispatch order line goes, and a proposal it had replaced is no longer marked as replaced.
function deleteProposal(id) {
  teamOnly_();
  if (!ID_RE.test(String(id || ''))) throw new Error('Unknown proposal.');
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var sheet = getProposalSheet_();
    var rowNum = proposalRow_(sheet, id);
    if (!rowNum) throw new Error('Proposal ' + id + ' was not found. It may already be deleted.');
    var width = Math.min(COL_LAST, sheet.getLastColumn());
    var row = sheet.getRange(rowNum, 1, 1, width).getValues()[0];
    var col = function (c) { return width >= c ? row[c - 1] : ''; };
    [col(COL_PDF_CLIENT), col(COL_PDF_INTERNAL)].forEach(function (url) {
      var m = String(url || '').match(/\/d\/([-\w]+)/);
      if (m) { try { DriveApp.getFileById(m[1]).setTrashed(true); } catch (e) { /* already gone or not ours */ } }
    });
    var revisionOf = String(col(COL_REVISION_OF) || '');
    sheet.deleteRow(rowNum);
    if (revisionOf) {
      var prev = proposalRow_(sheet, revisionOf);
      if (prev && String(sheet.getRange(prev, COL_SUPERSEDED_BY).getValue()) === id) sheet.getRange(prev, COL_SUPERSEDED_BY).clearContent();
    }
    var tab = openShared_(SHEET_ID, 'proposals').getSheetByName(DISPATCH_TAB);
    if (tab && tab.getLastRow() >= 2) {
      var ids = tab.getRange(2, 2, tab.getLastRow() - 1, 1).getValues();
      for (var i = ids.length - 1; i >= 0; i--) if (String(ids[i][0]) === id) tab.deleteRow(i + 2);
    }
    return { id: id, restoredPrevious: revisionOf };
  } finally {
    lock.releaseLock();
  }
}

// Called by the app: a dispatch order for an accepted proposal (driver, plates, schedule), kept on the row
// and on a "Dispatch Orders" tab. dispatch: { driver, driverContact, truckPlate, trailerPlate, container,
// pickup, delivery, notes, status }
var DISPATCH_TAB = 'Dispatch Orders';
var DISPATCH_HEAD = ['Saved', 'Proposal ID', 'Brokerage', 'Client', 'Destination', 'Driver', 'Driver Contact', 'Truck Plate',
                     'Trailer Plate', 'Container No.', 'Pickup', 'Delivery', 'Trip Rate (PHP)', 'Status', 'Notes', 'Prepared By'];
function saveDispatch(id, dispatch) {
  teamOnly_();
  dispatch = dispatch || {};
  var d = {
    driver: clean_(dispatch.driver, 120), driverContact: clean_(dispatch.driverContact, 60),
    truckPlate: clean_(dispatch.truckPlate, 30), trailerPlate: clean_(dispatch.trailerPlate, 30),
    container: clean_(dispatch.container, 60), pickup: clean_(dispatch.pickup, 40), delivery: clean_(dispatch.delivery, 40),
    notes: String(dispatch.notes || '').replace(/\r/g, '').trim().slice(0, 1000),
    status: ['Scheduled', 'En route', 'Delivered', 'Cancelled'].indexOf(dispatch.status) >= 0 ? dispatch.status : 'Scheduled',
    savedAt: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'),
    savedBy: currentUserEmail_()
  };
  if (!d.driver) throw new Error('Enter the driver\'s name.');
  if (!d.truckPlate) throw new Error('Enter the truck plate number.');
  if (!d.pickup) throw new Error('Enter the pickup date and time.');
  var sheet = getProposalSheet_();
  var rowNum = proposalRow_(sheet, id);
  if (!rowNum) throw new Error('Proposal ' + id + ' was not found.');
  ensureProposalHeaders_(sheet);
  var row = sheet.getRange(rowNum, 1, 1, COL_LAST).getValues()[0];
  sheet.getRange(rowNum, COL_DISPATCH).setValue(JSON.stringify(d));
  // One line per dispatch on the Dispatch Orders tab (the latest version of each proposal's order)
  var ss = openShared_(SHEET_ID, 'proposals');
  var tab = ss.getSheetByName(DISPATCH_TAB);
  if (!tab) {
    tab = ss.insertSheet(DISPATCH_TAB);
    tab.getRange(1, 1, 1, DISPATCH_HEAD.length).setValues([DISPATCH_HEAD]).setFontWeight('bold');
    tab.setFrozenRows(1);
  }
  var line = [d.savedAt, id, row[2], row[COL_CLIENT - 1], row[4], d.driver, d.driverContact, d.truckPlate, d.trailerPlate,
              d.container, d.pickup, d.delivery, Number(row[18]) || 0, d.status, d.notes, d.savedBy];
  var ids = tab.getLastRow() >= 2 ? tab.getRange(2, 2, tab.getLastRow() - 1, 1).getValues() : [];
  var existing = 0;
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) existing = i + 2;
  if (existing) tab.getRange(existing, 1, 1, line.length).setValues([line]);
  else tab.appendRow(line);
  return d;
}

// pdfs: { clientHtml, internalHtml } rendered by the app. '__REF__' in them becomes the proposal ID.
// When the client proposal includes the MOA or Truck Agreement, the app sends the finished, merged
// client PDF as pdfs.clientPdf (base64) instead of clientHtml, with record.proposalId already set
// from renderProposalPdf.
function saveToDatabase(record, pdfs) {
  teamOnly_();
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var sheet = getProposalSheet_();
    ensureProposalHeaders_(sheet);
    var rc = record.rateCard || {};
    var givenId = String(record.proposalId || '');
    var revisionOf = ID_RE.test(String(record.revisionOf || '')) ? String(record.revisionOf) : '';
    record.revisionOf = revisionOf;
    record.proposalId = ID_RE.test(givenId) ? givenId : newProposalId_(revisionOf);
    record.savedAt = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
    record.status = 'Draft';
    if (!record.preparedBy) record.preparedBy = currentUserEmail_();

    // Save both PDFs to Drive first, so the sheet row can link to them.
    // If Drive fails, the proposal is still saved and the app says the PDFs weren't.
    var pdfError = '';
    if (pdfs && (pdfs.clientHtml || pdfs.clientPdf)) {
      try {
        var folder = getProposalFolder_();
        var client = String(record.companyName || 'Client').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
        var base = record.proposalId + ' - ' + client + ' - ' + (record.destination || '');
        var clientBlob = pdfs.clientPdf
          ? Utilities.newBlob(Utilities.base64Decode(pdfs.clientPdf), MimeType.PDF, base + ' - Rate Proposal.pdf')
          : pdfBlob_(pdfs.clientHtml.split('__REF__').join(record.proposalId), base + ' - Rate Proposal.pdf');
        var clientFile = folder.createFile(clientBlob);
        shareForApp_(clientFile);
        record.pdfClientUrl = clientFile.getUrl();
        record.pdfInternalUrl = '';
        if (pdfs.internalHtml) {
          var internalFile = folder.createFile(pdfBlob_(pdfs.internalHtml.split('__REF__').join(record.proposalId),
            base + ' - Internal Cost Sheet.pdf'));
          shareForApp_(internalFile);
          record.pdfInternalUrl = internalFile.getUrl();
        }
      } catch (e) {
        record.pdfClientUrl = '';
        record.pdfInternalUrl = '';
        pdfError = /permission/i.test(e.message)
          ? 'The app does not have Google Drive access yet. In the Apps Script editor, run authorizeDrive once and allow access.'
          : e.message;
      }
    }

    // Column positions are unchanged so older rows still line up.
    // J (helper) and Z (maintenance %) are left blank.
    sheet.appendRow([
      new Date(),                        // A  Timestamp
      record.proposalDate,               // B
      record.companyName,                // C  Broker (the proposal is prepared for the broker)
      record.source,                     // D  always Manila Port
      record.destination,                // E  Client's delivery address
      record.truckType,                  // F  always Trailer
      record.distance,                   // G  km one way (used)
      record.fuelCost,                   // H  internal fuel cost
      record.driverSalary,               // I
      '',                                // J  (helper, removed)
      record.tollFee,                    // K
      record.additionalExpenses,         // L
      record.totalExpenses,              // M  includes maintenance and yard in/out
      record.adminCost,                  // N
      record.maintCost,                  // O  maintenance cost (fixed + round trip km × ₱/km)
      record.netIncome,                  // P
      record.grossRate,                  // Q  billed rate before VAT
      record.taxAmount,                  // R
      record.finalRate,                  // S
      record.taxType,                    // T  VAT / Non-VAT
      record.pricingModel,               // U  Rate Card
      record.distanceSource,             // V  Google Maps / Manual
      record.fuelConsumption,            // W  internal liters, round trip
      record.fuelPrice,                  // X  diesel ₱/L used (weekly price)
      record.adminPct * 100,             // Y  Admin %
      '',                                // Z  (maintenance %, removed)
      record.netIncomePctActual * 100,   // AA Net Income % (actual)
      rc.baseRate || '',                 // AB Rate card: basic rate
      rc.excessKm || '',                 // AC Rate card: excess km
      rc.variable || '',                 // AD Rate card: variable
      rc.liters || '',                   // AE Rate card: surcharge liters
      rc.fuelSurcharge || '',            // AF Rate card: fuel surcharge (gross rate in Q includes any target-income adjustment)
      record.driverBracket,              // AG Driver rate matrix bracket used
      record.kmPerLiter,                 // AH Fuel efficiency used (km/L, masterlist bracket)
      record.maintPerKm,                 // AI Maintenance per km used (₱/km, from Settings)
      record.proposalId,                 // AJ Proposal ID
      JSON.stringify(recordForSheet_(record)),  // AK Full proposal, for reopening it in the app
      record.pdfClientUrl || '',         // AL Client proposal PDF (Drive link)
      record.pdfInternalUrl || '',       // AM Internal cost sheet PDF (Drive link)
      tollRouteText_(record.tollRoute),  // AN Toll route used (Class 3)
      record.clientName || '',           // AO Client (delivery point)
      record.brokerId || '',             // AP Broker ID (Masterlist)
      record.clientId || '',             // AQ Client ID (Masterlist)
      record.addressId || '',            // AR Delivery address ID (Client Addresses)
      enclosureText_(record),            // AS Documents added to the client proposal PDF
      '',                                // AT Emailed (filled in by emailProposal)
      record.preparedBy || '',           // AU Prepared by
      record.validUntil || '',           // AV Valid until
      'Draft',                           // AW Status
      stamp_(),                          // AX Status changed
      revisionOf,                        // AY Revision of
      '',                                // AZ Superseded by
      ''                                 // BA Dispatch order
    ]);
    // The proposal being revised now points to this newer version
    if (revisionOf) {
      var prevRow = proposalRow_(sheet, revisionOf);
      if (prevRow) sheet.getRange(prevRow, COL_SUPERSEDED_BY).setValue(record.proposalId);
    }
    return { id: record.proposalId, savedAt: record.savedAt, status: 'Draft', preparedBy: record.preparedBy,
             pdfClientUrl: record.pdfClientUrl || '', pdfInternalUrl: record.pdfInternalUrl || '',
             pdfError: pdfError };
  } catch (error) {
    throw new Error("Failed to save: " + error.message);
  } finally {
    lock.releaseLock();
  }
}

// Sheet cells can come back as Date objects, which google.script.run can't send. Always return text.
function cellDate_(v, pattern) {
  if (v instanceof Date && !isNaN(v.getTime())) return Utilities.formatDate(v, Session.getScriptTimeZone(), pattern);
  return v === null || v === undefined ? '' : String(v);
}

// Called by the app's Proposals tab: one line per saved proposal, newest first.
// Rows saved before proposals had an ID (older records with no details) are left out of the list.
function getSavedProposals() {
  teamOnly_();
  var sheet = getProposalSheet_();
  var last = sheet.getLastRow();
  if (last < 1) return [];
  var width = Math.min(COL_LAST, sheet.getLastColumn());
  var values = sheet.getRange(1, 1, last, width).getValues();
  var col = function (r, c) { return width >= c ? r[c - 1] : ''; };
  var out = [];
  for (var i = values.length - 1; i >= 0; i--) {
    var r = values[i];
    if (!(r[0] instanceof Date)) continue;   // skips the header row and blank rows
    var id = String(col(r, COL_PROPOSAL_ID) || '');
    if (!id) continue;
    var validUntil = cellDate_(col(r, COL_VALID_UNTIL), 'yyyy-MM-dd');
    var status = String(col(r, COL_STATUS) || 'Draft');
    var supersededBy = String(col(r, COL_SUPERSEDED_BY) || '');
    var dispatchJson = String(col(r, COL_DISPATCH) || '');
    out.push(withRateWorking_({
      id: id,
      savedAt: cellDate_(r[0], 'yyyy-MM-dd HH:mm'),
      proposalDate: cellDate_(r[1], 'yyyy-MM-dd'),
      companyName: String(r[2] || ''),
      source: String(r[3] || ''),
      destination: String(r[4] || ''),
      distance: Number(r[6]) || 0,
      netIncome: Number(r[15]) || 0,
      grossRate: Number(r[16]) || 0,
      finalRate: Number(r[18]) || 0,
      taxType: String(r[19] || ''),
      netPct: Number(r[26]) || 0,
      pdfClientUrl: String(col(r, COL_PDF_CLIENT) || ''),
      pdfInternalUrl: String(col(r, COL_PDF_INTERNAL) || ''),
      clientName: String(col(r, COL_CLIENT) || ''),
      brokerId: String(col(r, 42) || ''),
      clientId: String(col(r, 43) || ''),
      addressId: String(col(r, 44) || ''),
      // for the client CSV download: the rate card figures shown on the client proposal
      taxAmount: Number(r[17]) || 0,
      baseRate: Number(r[27]) || 0,
      excessKm: Number(r[28]) || 0,
      variable: Number(r[29]) || 0,
      fuelSurcharge: Number(r[31]) || 0,
      liters: Number(r[30]) || 0,
      // internal costs, for the internal CSV
      fuelCost: Number(r[7]) || 0,
      driverSalary: Number(r[8]) || 0,
      tollFee: Number(r[10]) || 0,
      additionalExpenses: Number(r[11]) || 0,
      totalExpenses: Number(r[12]) || 0,
      adminCost: Number(r[13]) || 0,
      maintCost: Number(r[14]) || 0,
      fuelPrice: Number(r[23]) || 0,
      json: String(col(r, COL_RECORD_JSON) || ''),
      emailed: String(col(r, COL_EMAILED) || ''),
      preparedBy: String(col(r, COL_PREPARED_BY) || ''),
      validUntil: validUntil,
      status: STATUSES.indexOf(status) >= 0 ? status : 'Draft',
      effectiveStatus: effectiveStatus_(status, validUntil, supersededBy),
      statusChanged: String(col(r, COL_STATUS_CHANGED) || ''),
      revisionOf: String(col(r, COL_REVISION_OF) || ''),
      supersededBy: supersededBy,
      dispatched: !!dispatchJson,
      dispatchStatus: dispatchJson ? (function () { try { return JSON.parse(dispatchJson).status || 'Scheduled'; } catch (e) { return ''; } })() : ''
    }));
  }
  return out;
}

// Adds the rate working shown on the client proposal (bracket, ₱/km, km/L, benchmark, …) from the saved
// proposal, for the CSV download. Older rows without it keep just the amounts.
function withRateWorking_(p) {
  var json = p.json;
  delete p.json;
  if (!json) return p;
  try {
    var rec = JSON.parse(json), rc = rec.rateCard || {};
    p.rate = {
      podKm: rec.podKm, coveredKm: rc.coveredKm, excessKm: rc.excessKm, variablePerKm: rc.variablePerKm,
      bracketLabel: rc.bracketLabel, distanceMultiplier: rc.distanceMultiplier, kmPerLiter: rc.bracketKmPerLiter,
      liters: rc.liters, fuelPrice: rec.fuelPrice, fuelPriceDate: rec.fuelPriceDate, fuelBenchmark: rc.fuelBenchmark,
      surchargePerLiter: rc.surchargePerLiter, adjustment: rec.adjustment || 0
    };
  } catch (e) { /* unreadable JSON: amounts only */ }
  return p;
}

// Called by the app's Proposals tab when a saved proposal is opened.
// What goes in the sheet's JSON column (cells hold up to 50,000 characters): no map picture, and
// the detailed route line only if it fits (the zoomable map then uses the shorter overview line).
function recordForSheet_(record) {
  var copy = {};
  for (var k in record) if (k !== 'mapImage' && k !== 'mapImageWide') copy[k] = record[k];
  if (copy.routeMap && copy.routeMap.detail && JSON.stringify(copy).length > 45000) {
    copy.routeMap = { polyline: copy.routeMap.polyline, start: copy.routeMap.start, end: copy.routeMap.end };
  }
  return copy;
}

// Called by the Proposals tab: recalculates every current proposal (not ones replaced by a revision) with
// today's Masterlist, driver rate matrix, brokerage base rates, maintenance and yard settings and this week's diesel
// price. The saved distance, route, tolls, other expenses, admin %, target % and tax type are kept.
// The figures and the stored proposal are updated in place; the saved PDFs are cleared, since they no longer
// match (Download PDF makes a fresh one from the updated proposal).
function readjustProposals() {
  teamOnly_();
  var lock = LockService.getScriptLock();
  lock.waitLock(60000);
  try {
    var sheet = getProposalSheet_();
    var last = sheet.getLastRow();
    // The sheet ends at its last filled column (no revision or dispatch yet: before AY/BA), so read what is there
    var width = Math.min(COL_LAST, sheet.getLastColumn());
    if (last < 1 || width < COL_RECORD_JSON) return { adjusted: 0, skipped: 0, errors: [] };
    if (sheet.getMaxColumns() < COL_LAST) sheet.insertColumnsAfter(sheet.getMaxColumns(), COL_LAST - sheet.getMaxColumns());
    var values = sheet.getRange(1, 1, last, width).getValues();   // from row 1: the sheet may have no header row
    var today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    var stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm') + ' · adjusted to current rates by '
      + (currentUserEmail_() || 'app');
    var adjusted = 0, skipped = 0, errors = [];
    for (var i = 0; i < values.length; i++) {
      var r = values[i];
      while (r.length < COL_LAST) r.push('');
      var id = String(r[COL_PROPOSAL_ID - 1] || '');
      if (!id || !(r[0] instanceof Date)) continue;   // skips a header row and blank rows
      if (String(r[COL_SUPERSEDED_BY - 1] || '')) { skipped++; continue; }
      var old;
      try { old = JSON.parse(String(r[COL_RECORD_JSON - 1] || '')); } catch (e) { errors.push(id + ': stored proposal could not be read'); continue; }
      if (!old || !old.rateCard) { errors.push(id + ': stored proposal has no rate card'); continue; }
      try {
        var fresh = calculate_({
          destination: old.destination, destinationArea: old.destinationArea, brokerId: old.brokerId,
          taxType: old.taxType, proposalDate: today,                     // today: this week's diesel price
          tollFee: old.tollFee, tollRoute: old.tollRoute, tollDirection: old.tollDirection,
          additionalExpenses: old.additionalExpenses, adminPct: (old.adminPct || 0) * 100, incomePct: (old.targetNetIncomePct || 0) * 100,
          distanceOverride: old.distance, metroCorridor: ''             // saved distance: no new Maps lookup
        });
      } catch (e) { errors.push(id + ': ' + e.message); continue; }
      var rec = {};
      for (var k in old) rec[k] = old[k];
      // Everything that comes from the rates and prices is refreshed; the route, dates and identity stay
      ['podKm', 'roundTripKm', 'kmPerLiter', 'fuelConsumption', 'fuelPrice', 'fuelPriceDate', 'fuelCost', 'maintFixed', 'maintPerKm',
       'maintCost', 'yardKm', 'yardRoundKm', 'yardKmPerLiter', 'yardLiters', 'yardFuelCost', 'yardTollOneWay', 'yardToll',
       'yardCost', 'driverSalary', 'driverBracket', 'totalExpenses', 'adminCost', 'netIncome', 'netIncomePctActual', 'grossProfit',
       'grossProfitPct', 'targetRate', 'rateCard', 'cardRate', 'discount', 'adjustment', 'adjustmentPct', 'grossRate', 'taxAmount',
       'finalRate', 'vatRate', 'terms', 'signatory'].forEach(function (key) { if (fresh[key] !== undefined) rec[key] = fresh[key]; });
      rec.adjustedAt = stamp;
      rec.pdfClientUrl = '';
      rec.pdfInternalUrl = '';
      var rc = rec.rateCard || {};
      var row = i + 1;
      sheet.getRange(row, 8, 1, 2).setValues([[rec.fuelCost, rec.driverSalary]]);                       // H, I
      sheet.getRange(row, 13, 1, 7).setValues([[rec.totalExpenses, rec.adminCost, rec.maintCost, rec.netIncome,  // M–S
        rec.grossRate, rec.taxAmount, rec.finalRate]]);
      sheet.getRange(row, 23, 1, 2).setValues([[rec.fuelConsumption, rec.fuelPrice]]);                   // W, X
      sheet.getRange(row, 27, 1, 9).setValues([[rec.netIncomePctActual * 100, rc.baseRate || '', rc.excessKm || '',   // AA–AI
        rc.variable || '', rc.liters || '', rc.fuelSurcharge || '', rec.driverBracket, rec.kmPerLiter, rec.maintPerKm]]);
      sheet.getRange(row, COL_RECORD_JSON, 1, 3).setValues([[JSON.stringify(recordForSheet_(rec)), '', '']]);  // AK–AM
      sheet.getRange(row, COL_STATUS_CHANGED).setValue(stamp);
      adjusted++;
    }
    SpreadsheetApp.flush();
    return { adjusted: adjusted, skipped: skipped, errors: errors };
  } finally { lock.releaseLock(); }
}

function getSavedProposal(id) {
  teamOnly_();
  if (!id) throw new Error('This proposal was saved before proposals could be reopened.');
  var sheet = getProposalSheet_();
  var last = sheet.getLastRow();
  if (last < 1 || sheet.getLastColumn() < COL_RECORD_JSON) throw new Error('Proposal ' + id + ' was not found.');
  var ids = sheet.getRange(1, COL_PROPOSAL_ID, last, 1).getValues();
  for (var i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][0]) === String(id)) {
      var json = sheet.getRange(i + 1, COL_RECORD_JSON).getValue();
      var rec;
      try { rec = JSON.parse(json); }
      catch (e) { throw new Error('Proposal ' + id + ' could not be read from the sheet.'); }
      rec.mapImage = routeMapImage_(rec.routeMap);   // redraw the route maps
      rec.mapImageWide = routeMapImage_(rec.routeMap, 640, 200);
      // Live columns: status, validity, revisions, dispatch and email log as they are now (blank past the last filled column)
      if (sheet.getMaxColumns() >= COL_LAST) {
        var live = sheet.getRange(i + 1, COL_EMAILED, 1, COL_LAST - COL_EMAILED + 1).getValues()[0];
        rec.emailed = String(live[0] || '');
        rec.preparedBy = String(live[1] || rec.preparedBy || '');
        rec.validUntil = cellDate_(live[2], 'yyyy-MM-dd') || rec.validUntil || '';
        rec.status = STATUSES.indexOf(String(live[3])) >= 0 ? String(live[3]) : 'Draft';
        rec.statusChanged = String(live[4] || '');
        rec.revisionOf = String(live[5] || rec.revisionOf || '');
        rec.supersededBy = String(live[6] || '');
        try { rec.dispatch = live[7] ? JSON.parse(live[7]) : null; } catch (e) { rec.dispatch = null; }
        rec.effectiveStatus = effectiveStatus_(rec.status, rec.validUntil, rec.supersededBy);
      }
      return rec;
    }
  }
  throw new Error('Proposal ' + id + ' was not found. It may have been deleted from the sheet.');
}
// ================= ERP API =================
// Every saved proposal is sent to the ERP through its API: the app posts JSON to the address the ERP developer gives
// (Settings → ERP API), with their key as "Authorization: Bearer <key>". New and changed proposals go every 10 minutes
// (or with Send now); a proposal is sent again whenever it changes (status, email, dispatch…), so the ERP saves it by
// proposal_id (insert or update). Proposals deleted in the app are sent in "deleted". The full contract for the ERP
// developer is in ERP-API.md. The key is kept only in Script Properties (erp_api_key), never in the sheet.
// Needs the scopes script.external_request (UrlFetchApp) and script.scriptapp (the timer) in appsscript.json.
var ERP_SYNC_TAB = 'ERP Sync';                        // in the Proposals spreadsheet: what was last sent for each proposal
var ERP_SYNC_HEAD = ['Proposal ID', 'Fingerprint', 'Sent', 'Note'];
var ERP_EVERY_MINUTES = 10;
var ERP_BATCH = 100;                                   // proposals per request
var ERP_TABLE_DEFAULT = 'rate_calculator_proposals';  // only for the suggested table in ERP-API.md
// [column, MySQL type, what it is]
var ERP_COLS = [
  ['proposal_id', 'VARCHAR(40) NOT NULL', 'Proposal reference, e.g. 2C-261130-142233 (revisions end in -R2, -R3…)'],
  ['revision_of', 'VARCHAR(40) NULL', 'The proposal this one revises'],
  ['superseded_by', 'VARCHAR(40) NULL', 'The newer revision that replaced this one'],
  ['status', 'VARCHAR(20) NULL', 'Draft, Sent, Accepted, Declined, Expired or Revised'],
  ['proposal_date', 'DATE NULL', 'Date on the proposal'],
  ['valid_until', 'DATE NULL', 'Validity date'],
  ['created_at', 'DATETIME NULL', 'When it was saved in the app'],
  ['prepared_by', 'VARCHAR(200) NULL', 'Who prepared it (email; brokerage portal proposals say so)'],
  ['brokerage', 'VARCHAR(200) NULL', 'Brokerage (the proposal is addressed to it)'],
  ['broker_id', 'VARCHAR(40) NULL', 'Brokerage ID in the app'],
  ['client', 'VARCHAR(200) NULL', 'Client (delivery point)'],
  ['client_id', 'VARCHAR(40) NULL', 'Client ID in the app'],
  ['address_id', 'VARCHAR(40) NULL', 'Delivery address ID in the app'],
  ['origin', 'VARCHAR(200) NULL', 'Pick-up (Manila Port)'],
  ['destination', 'VARCHAR(500) NULL', 'Delivery address'],
  ['route_id', 'VARCHAR(20) NULL', 'Route from the 2C Truck Route Database'],
  ['truck_type', 'VARCHAR(40) NULL', 'Trailer'],
  ['distance_km', 'DECIMAL(10,2) NULL', 'One-way distance used (km)'],
  ['distance_source', 'VARCHAR(40) NULL', 'Google Maps or Manual'],
  ['tax_type', 'VARCHAR(20) NULL', 'VAT or Non-VAT'],
  ['gross_rate', 'DECIMAL(14,2) NULL', 'Rate billed before VAT (PHP)'],
  ['vat_amount', 'DECIMAL(14,2) NULL', 'VAT (PHP)'],
  ['total_rate', 'DECIMAL(14,2) NULL', 'Rate including VAT (PHP)'],
  ['fuel_cost', 'DECIMAL(14,2) NULL', 'Internal: fuel (PHP)'],
  ['driver_cost', 'DECIMAL(14,2) NULL', 'Internal: driver (PHP)'],
  ['toll_fee', 'DECIMAL(14,2) NULL', 'Internal: tolls (PHP)'],
  ['other_expenses', 'DECIMAL(14,2) NULL', 'Internal: other expenses (PHP)'],
  ['maintenance_cost', 'DECIMAL(14,2) NULL', 'Internal: maintenance (PHP)'],
  ['total_expenses', 'DECIMAL(14,2) NULL', 'Internal: total trip cost incl. maintenance and yard in/out (PHP)'],
  ['admin_cost', 'DECIMAL(14,2) NULL', 'Internal: admin (PHP)'],
  ['net_income', 'DECIMAL(14,2) NULL', 'Internal: net income (PHP)'],
  ['net_income_pct', 'DECIMAL(7,2) NULL', 'Internal: net income %'],
  ['fuel_liters', 'DECIMAL(10,2) NULL', 'Internal: diesel, round trip (L)'],
  ['fuel_price', 'DECIMAL(10,2) NULL', 'Diesel price used (PHP/L)'],
  ['toll_route', 'VARCHAR(1000) NULL', 'Toll segments charged (Class 3)'],
  ['emailed', 'TEXT NULL', 'When and to whom it was emailed'],
  ['pdf_client_url', 'VARCHAR(500) NULL', 'Client proposal PDF (Google Drive)'],
  ['pdf_internal_url', 'VARCHAR(500) NULL', 'Internal cost sheet PDF (Google Drive)'],
  ['dispatch_status', 'VARCHAR(20) NULL', 'Dispatch: Scheduled, En route, Delivered or Cancelled'],
  ['driver_name', 'VARCHAR(120) NULL', 'Dispatch: driver'],
  ['truck_plate', 'VARCHAR(30) NULL', 'Dispatch: truck plate'],
  ['trailer_plate', 'VARCHAR(30) NULL', 'Dispatch: trailer plate'],
  ['container_no', 'VARCHAR(60) NULL', 'Dispatch: container number'],
  ['pickup_at', 'DATETIME NULL', 'Dispatch: pick-up date and time'],
  ['delivery_at', 'DATETIME NULL', 'Dispatch: delivery date and time'],
  ['deleted_at', 'DATETIME NULL', 'Set when the proposal was deleted in the app']
];

function erpConfig_() {
  var s = settings_();
  var c = { url: String(s.erp_api_url || '').trim(),
            key: PropertiesService.getScriptProperties().getProperty('erp_api_key') || '' };
  c.ready = !!(c.url && c.key);
  return c;
}
function erpCheckUrl_(c) {
  if (!c.url) throw new Error('Enter the ERP API address in Settings → ERP API and save.');
  if (!/^https:\/\/[^\s\/?#]+\.[^\s]+$/i.test(c.url)) throw new Error('The ERP API address must start with https:// (an encrypted connection, so the key and the rates are not sent in the clear).');
  if (!c.key) throw new Error('Enter the ERP API key in Settings → ERP API and press Save key.');
}
// Posts one request; any 2xx answer is accepted (a JSON answer with "ok": false is not)
function erpPost_(c, body) {
  var res;
  try {
    res = UrlFetchApp.fetch(c.url, {
      method: 'post', contentType: 'application/json', payload: JSON.stringify(body), muteHttpExceptions: true,
      headers: { Authorization: 'Bearer ' + c.key, 'X-Source': '2c-rate-calculator', 'X-Request-Id': Utilities.getUuid() }
    });
  } catch (e) {
    var m = String(e.message || e);
    if (/permission|authorization|external_request/i.test(m)) throw new Error('The app is not allowed to call outside addresses yet. Add the scopes to appsscript.json and run authorizeErp once from the Apps Script editor.');
    throw new Error("Couldn't reach the ERP API at " + c.url + ' (' + m + ').');
  }
  var code = res.getResponseCode(), text = String(res.getContentText() || '');
  var json = null;
  try { json = JSON.parse(text); } catch (e) { json = null; }
  if (code < 200 || code > 299) {
    var why = code === 401 || code === 403 ? ' The API key was refused: check it with the ERP developer.' : code === 404 ? ' Check the API address.' : '';
    throw new Error('The ERP API answered ' + code + '.' + why + (text ? ' ' + text.replace(/\s+/g, ' ').slice(0, 300) : ''));
  }
  if (json && json.ok === false) throw new Error('The ERP API refused the data: ' + String(json.error || json.message || text).slice(0, 300));
  return { code: code, json: json, text: text.slice(0, 300) };
}
function erpEnvelope_(proposals, deleted, test) {
  return { source: '2c-rate-calculator', app_version: APP_VERSION, test: !!test,
           sent_at: Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Asia/Manila', "yyyy-MM-dd'T'HH:mm:ssXXX"),
           proposals: proposals, deleted: deleted };
}
function erpObject_(values) {
  var o = {};
  ERP_COLS.forEach(function (c, i) { if (c[0] !== 'deleted_at') o[c[0]] = values[i]; });
  return o;
}
// One Proposals sheet row → the values for ERP_COLS, in order
function erpValues_(row, tz) {
  var col = function (c) { return row.length >= c ? row[c - 1] : ''; };
  var num = function (x) {
    if (x === '' || x === null || x === undefined) return null;
    var n = Number(String(x).replace(/[^0-9.\-]/g, ''));
    return isFinite(n) && String(x).trim() !== '' ? Math.round(n * 100) / 100 : null;
  };
  var txt = function (x, n) { x = String(x === null || x === undefined ? '' : x).trim(); return x ? x.slice(0, n) : null; };
  var day = function (x) {
    if (x instanceof Date) return isNaN(x.getTime()) ? null : Utilities.formatDate(x, tz, 'yyyy-MM-dd');
    var m = String(x || '').match(/^(\d{4}-\d{2}-\d{2})/);
    return m ? m[1] : null;
  };
  var when = function (x) {
    if (x instanceof Date) return isNaN(x.getTime()) ? null : Utilities.formatDate(x, tz, 'yyyy-MM-dd HH:mm:ss');
    var m = String(x || '').match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})(:\d{2})?/);
    return m ? m[1] + ' ' + m[2] + (m[3] || ':00') : null;
  };
  var rec = {}, disp = {};
  try { rec = JSON.parse(String(col(COL_RECORD_JSON) || '{}')) || {}; } catch (e) { rec = {}; }
  try { disp = JSON.parse(String(col(COL_DISPATCH) || '{}')) || {}; } catch (e) { disp = {}; }
  var validUntil = day(col(COL_VALID_UNTIL));
  var v = {
    proposal_id: txt(col(COL_PROPOSAL_ID), 40), revision_of: txt(col(COL_REVISION_OF), 40), superseded_by: txt(col(COL_SUPERSEDED_BY), 40),
    status: effectiveStatus_(String(col(COL_STATUS) || ''), validUntil || '', String(col(COL_SUPERSEDED_BY) || '')),
    proposal_date: day(col(2)), valid_until: validUntil, created_at: when(col(1)),
    prepared_by: txt(col(COL_PREPARED_BY), 200), brokerage: txt(col(3), 200), broker_id: txt(col(42), 40),
    client: txt(col(COL_CLIENT), 200), client_id: txt(col(43), 40), address_id: txt(col(44), 40),
    origin: txt(col(4), 200), destination: txt(col(5), 500), route_id: txt(rec.routeId, 20), truck_type: txt(col(6), 40),
    distance_km: num(col(7)), distance_source: txt(col(22), 40), tax_type: txt(col(20), 20),
    gross_rate: num(col(17)), vat_amount: num(col(18)), total_rate: num(col(19)),
    fuel_cost: num(col(8)), driver_cost: num(col(9)), toll_fee: num(col(11)), other_expenses: num(col(12)),
    maintenance_cost: num(col(15)), total_expenses: num(col(13)), admin_cost: num(col(14)), net_income: num(col(16)),
    net_income_pct: num(col(27)), fuel_liters: num(col(23)), fuel_price: num(col(24)),
    toll_route: txt(col(40), 1000), emailed: txt(col(COL_EMAILED), 20000),
    pdf_client_url: txt(col(COL_PDF_CLIENT), 500), pdf_internal_url: txt(col(COL_PDF_INTERNAL), 500),
    dispatch_status: txt(disp.status, 20), driver_name: txt(disp.driver, 120), truck_plate: txt(disp.truckPlate, 30),
    trailer_plate: txt(disp.trailerPlate, 30), container_no: txt(disp.container, 60),
    pickup_at: when(disp.pickup), delivery_at: when(disp.delivery), deleted_at: null
  };
  return ERP_COLS.map(function (c) { return v[c[0]] === undefined ? null : v[c[0]]; });
}
function erpFingerprint_(values) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, JSON.stringify(values), Utilities.Charset.UTF_8));
}
function erpSyncSheet_() {
  var ss = openShared_(SHEET_ID, 'proposals');
  var sh = ss.getSheetByName(ERP_SYNC_TAB);
  if (!sh) {
    sh = ss.insertSheet(ERP_SYNC_TAB);
    sh.getRange(1, 1, 1, ERP_SYNC_HEAD.length).setValues([ERP_SYNC_HEAD]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function erpSyncSheet_() {
  var ss = openShared_(SHEET_ID, 'proposals');
  var sh = ss.getSheetByName(ERP_SYNC_TAB);
  if (!sh) {
    sh = ss.insertSheet(ERP_SYNC_TAB);
    sh.getRange(1, 1, 1, ERP_SYNC_HEAD.length).setValues([ERP_SYNC_HEAD]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}
// Every saved proposal: { id: { values, fp } } in sheet order
function erpCurrent_() {
  var tz = Session.getScriptTimeZone() || 'Asia/Manila';
  var sheet = getProposalSheet_();
  var last = sheet.getLastRow();
  var rows = last >= 1 ? sheet.getRange(1, 1, last, Math.min(COL_LAST, sheet.getLastColumn())).getValues() : [];
  var current = {}, order = [];
  rows.forEach(function (r) {
    var id = String(r[COL_PROPOSAL_ID - 1] || '').trim();
    if (!ID_RE.test(id) || current[id]) return;
    var vals = erpValues_(r, tz);
    current[id] = { values: vals, fp: erpFingerprint_(vals) };
    order.push(id);
  });
  return { map: current, order: order };
}

// Sends new and changed proposals (all of them with force) and the deleted ones. Returns what it did.
function erpSync_(force) {
  var c = erpConfig_();
  erpCheckUrl_(c);
  var cur = erpCurrent_(), current = cur.map;
  var syncSh = erpSyncSheet_();
  var prev = {};
  if (syncSh.getLastRow() >= 2) syncSh.getRange(2, 1, syncSh.getLastRow() - 1, 4).getValues().forEach(function (r) {
    if (r[0]) prev[String(r[0])] = { fp: String(r[1] || ''), sent: r[2], note: String(r[3] || '') };
  });
  var changed = cur.order.filter(function (id) { return force || !prev[id] || prev[id].fp !== current[id].fp; });
  var gone = Object.keys(prev).filter(function (id) { return !current[id] && prev[id].note !== 'Deleted in the app'; });
  var tz = Session.getScriptTimeZone() || 'Asia/Manila';
  var now = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm');
  var sent = 0, deleted = 0, error = null;
  var save = function () {
    var out = Object.keys(prev).sort().map(function (id) { return [id, prev[id].fp, prev[id].sent, prev[id].note]; });
    if (syncSh.getLastRow() >= 2) syncSh.getRange(2, 1, syncSh.getLastRow() - 1, 4).clearContent();
    if (out.length) syncSh.getRange(2, 1, out.length, 4).setValues(out);
  };
  try {
    for (var i = 0; i < changed.length || (i === 0 && gone.length); i += ERP_BATCH) {
      var ids = changed.slice(i, i + ERP_BATCH);
      var lastBatch = i + ERP_BATCH >= changed.length;
      var del = lastBatch ? gone.map(function (id) { return { proposal_id: id, deleted_at: Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm:ss') }; }) : [];
      erpPost_(c, erpEnvelope_(ids.map(function (id) { return erpObject_(current[id].values); }), del, false));
      ids.forEach(function (id) { prev[id] = { fp: current[id].fp, sent: now, note: '' }; });
      sent += ids.length;
      if (lastBatch) { gone.forEach(function (id) { prev[id].sent = now; prev[id].note = 'Deleted in the app'; }); deleted = gone.length; }
    }
  } catch (e) { error = e; }
  if (sent || deleted) save();   // what went through is not sent again
  if (error) throw error;
  return { sent: sent, deleted: deleted, total: cur.order.length, at: now };
}
function erpRecord_(result, error) {
  var r = { at: Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Asia/Manila', 'yyyy-MM-dd HH:mm'),
            ok: !error, sent: result ? result.sent : 0, deleted: result ? result.deleted : 0, total: result ? result.total : 0,
            error: error ? String(error.message || error).slice(0, 600) : '' };
  try { PropertiesService.getScriptProperties().setProperty('erp_last', JSON.stringify(r)); } catch (e) { /* fine */ }
  return r;
}
// One send at a time (best effort; the proposals lock is not held while the ERP answers)
function erpRunOnce_(force) {
  var cache = CacheService.getScriptCache();
  if (cache.get('erp_running')) throw new Error('A send to the ERP is already running. Try again in a minute.');
  cache.put('erp_running', '1', 300);
  try { return erpRecord_(erpSync_(force), null); }
  catch (e) { erpRecord_(null, e); throw e; }
  finally { cache.remove('erp_running'); }
}
// The 10-minute timer (installed with Settings → ERP API → Turn on automatic sending)
function erpSyncTimer() {
  if (!erpConfig_().ready || PropertiesService.getScriptProperties().getProperty('erp_auto') !== '1') return;
  try { erpRunOnce_(false); } catch (e) { console.error('ERP send: ' + e.message); }
}
function erpStatus_() {
  var props = PropertiesService.getScriptProperties();
  var last = null;
  try { last = JSON.parse(props.getProperty('erp_last') || 'null'); } catch (e) { last = null; }
  var c = erpConfig_();
  return { keySet: !!c.key, ready: c.ready, auto: props.getProperty('erp_auto') === '1', every: ERP_EVERY_MINUTES, last: last };
}

// ----- Called from Settings → ERP API (team only) -----
function erpSetKey(key) {
  teamOnly_();
  key = String(key || '').trim();
  if (key.length > 500) throw new Error('That key is too long.');
  if (/\s/.test(key)) throw new Error('The key has spaces in it: paste only the key.');
  var props = PropertiesService.getScriptProperties();
  if (key) props.setProperty('erp_api_key', key); else props.deleteProperty('erp_api_key');
  return erpStatus_();
}
// A test request ("test": true, no proposals): the ERP checks the key and answers 2xx without saving anything
function erpTest() {
  teamOnly_();
  var c = erpConfig_();
  erpCheckUrl_(c);
  var r = erpPost_(c, erpEnvelope_([], [], true));
  return { code: r.code, answer: r.text, status: erpStatus_() };
}
function erpSendNow(all) {
  teamOnly_();
  var r = erpRunOnce_(!!all);
  return { result: r, status: erpStatus_() };
}
function erpSetAuto(on) {
  teamOnly_();
  var props = PropertiesService.getScriptProperties();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'erpSyncTimer') ScriptApp.deleteTrigger(t); });
  if (on) {
    if (!erpConfig_().ready) throw new Error('Enter the ERP API address and key, and test the connection first.');
    ScriptApp.newTrigger('erpSyncTimer').timeBased().everyMinutes(ERP_EVERY_MINUTES).create();
    props.setProperty('erp_auto', '1');
  } else props.deleteProperty('erp_auto');
  return erpStatus_();
}
// A real request body with the latest saved proposal, for the ERP developer (nothing is sent)
function erpSample() {
  teamOnly_();
  var cur = erpCurrent_();
  var id = cur.order[cur.order.length - 1];
  return JSON.stringify(erpEnvelope_(id ? [erpObject_(cur.map[id].values)] : [], [], false), null, 2);
}
function erpCreateSql_(table) {
  return 'CREATE TABLE IF NOT EXISTS `' + (table || ERP_TABLE_DEFAULT) + '` (\n'
    + ERP_COLS.map(function (c) { return '  `' + c[0] + '` ' + c[1] + " COMMENT '" + c[2].replace(/'/g, "''") + "'"; }).join(',\n')
    + ",\n  `synced_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last sent by the 2C Calculator',"
    + '\n  PRIMARY KEY (`proposal_id`),\n  KEY `idx_created_at` (`created_at`),\n  KEY `idx_status` (`status`),\n  KEY `idx_broker_id` (`broker_id`)'
    + "\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Rate proposals from the 2C Calculator (Google Apps Script)';";
}

// RUN THIS ONCE from the Apps Script editor (select authorizeErp, then Run) after adding the two scopes to
// appsscript.json, and allow access. It grants the permissions to call the ERP API and to run the timer.
function authorizeErp() {
  Logger.log('Timers OK (' + ScriptApp.getProjectTriggers().length + ' installed).');
  var c = erpConfig_();
  if (!c.ready) { Logger.log('Permissions OK. Now fill in Settings → ERP API in the app and press Test connection.'); return; }
  var r = erpPost_(c, erpEnvelope_([], [], true));
  Logger.log('ERP API answered ' + r.code + ' ' + r.text);
}
