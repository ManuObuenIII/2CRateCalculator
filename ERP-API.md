# 2C Calculator → ERP API

How the 2C Trucking rate calculator (a Google Apps Script web app) sends its saved rate proposals to the ERP.
This page is for the ERP developer: it describes the request the app makes and the answer it expects.

## What to give 2C

1. **The API address**: one `https://` URL that accepts `POST` requests. Plain `http://` is refused by the app.
2. **An API key** for the app: any string without spaces. 2C enters it in the app (Settings → ERP API); it is kept
   in the script's private properties and sent with every request.

The requests come from Google's servers, whose addresses change, so the key is how you recognise the app (an IP
allowlist won't work).

## The request

```
POST <your API address>
Content-Type: application/json
Authorization: Bearer <API key>
X-Source: 2c-rate-calculator
X-Request-Id: <a new UUID for every request>
```

Body:

| Field | Type | What it is |
|---|---|---|
| `source` | string | Always `2c-rate-calculator` |
| `app_version` | string | Version of the calculator, e.g. `2026.11.30.4` |
| `test` | boolean | `true` for a connection test (see below); `false` for real data |
| `sent_at` | string | When the request was made, ISO 8601 with the +08:00 offset |
| `proposals` | array | New or changed proposals (0 to 100 per request) |
| `deleted` | array | Proposals deleted in the app: `{ "proposal_id": …, "deleted_at": "YYYY-MM-DD HH:MM:SS" }` |

### Each proposal

Every field is always present; any field except `proposal_id` can be `null`. Money is in Philippine pesos.

| Field | Type | What it is |
|---|---|---|
| `proposal_id` | string (up to 40 characters), never null | Proposal reference, e.g. 2C-261130-142233 (revisions end in -R2, -R3…) |
| `revision_of` | string (up to 40 characters) | The proposal this one revises |
| `superseded_by` | string (up to 40 characters) | The newer revision that replaced this one |
| `status` | string (up to 20 characters) | Draft, Sent, Accepted, Declined, Expired or Revised |
| `proposal_date` | string `YYYY-MM-DD` | Date on the proposal |
| `valid_until` | string `YYYY-MM-DD` | Validity date |
| `created_at` | string `YYYY-MM-DD HH:MM:SS` (Philippine time) | When it was saved in the app |
| `prepared_by` | string (up to 200 characters) | Who prepared it (email; brokerage portal proposals say so) |
| `brokerage` | string (up to 200 characters) | Brokerage (the proposal is addressed to it) |
| `broker_id` | string (up to 40 characters) | Brokerage ID in the app |
| `client` | string (up to 200 characters) | Client (delivery point) |
| `client_id` | string (up to 40 characters) | Client ID in the app |
| `address_id` | string (up to 40 characters) | Delivery address ID in the app |
| `origin` | string (up to 200 characters) | Pick-up (Manila Port) |
| `destination` | string (up to 500 characters) | Delivery address |
| `route_id` | string (up to 20 characters) | Route from the 2C Truck Route Database |
| `truck_type` | string (up to 40 characters) | Trailer |
| `distance_km` | number | One-way distance used (km) |
| `distance_source` | string (up to 40 characters) | Google Maps or Manual |
| `tax_type` | string (up to 20 characters) | VAT or Non-VAT |
| `gross_rate` | number | Rate billed before VAT (PHP) |
| `vat_amount` | number | VAT (PHP) |
| `total_rate` | number | Rate including VAT (PHP) |
| `fuel_cost` | number | Internal: fuel (PHP) |
| `driver_cost` | number | Internal: driver (PHP) |
| `toll_fee` | number | Internal: tolls (PHP) |
| `other_expenses` | number | Internal: other expenses (PHP) |
| `maintenance_cost` | number | Internal: maintenance (PHP) |
| `total_expenses` | number | Internal: total trip cost incl. maintenance and yard in/out (PHP) |
| `admin_cost` | number | Internal: admin (PHP) |
| `net_income` | number | Internal: net income (PHP) |
| `net_income_pct` | number | Internal: net income % |
| `fuel_liters` | number | Internal: diesel, round trip (L) |
| `fuel_price` | number | Diesel price used (PHP/L) |
| `toll_route` | string (up to 1000 characters) | Toll segments charged (Class 3) |
| `emailed` | string | When and to whom it was emailed |
| `pdf_client_url` | string (up to 500 characters) | Client proposal PDF (Google Drive) |
| `pdf_internal_url` | string (up to 500 characters) | Internal cost sheet PDF (Google Drive) |
| `dispatch_status` | string (up to 20 characters) | Dispatch: Scheduled, En route, Delivered or Cancelled |
| `driver_name` | string (up to 120 characters) | Dispatch: driver |
| `truck_plate` | string (up to 30 characters) | Dispatch: truck plate |
| `trailer_plate` | string (up to 30 characters) | Dispatch: trailer plate |
| `container_no` | string (up to 60 characters) | Dispatch: container number |
| `pickup_at` | string `YYYY-MM-DD HH:MM:SS` (Philippine time) | Dispatch: pick-up date and time |
| `delivery_at` | string `YYYY-MM-DD HH:MM:SS` (Philippine time) | Dispatch: delivery date and time |

## When the app sends

- Every 10 minutes (when 2C turns on automatic sending), and when someone presses **Send now** in Settings.
- Only proposals that are new or changed since the last successful send. A proposal is sent again whenever anything in
  it changes: status, email, dispatch details, a revision replacing it, or the status turning to Expired after its
  validity date. **Save by `proposal_id`: insert it if it is new, update it if you already have it.**
- At most 100 proposals per request; a first send of many proposals comes as several requests in a row.
- A proposal deleted in the app comes once in `deleted`. Keep or remove your copy as the ERP prefers.
- 2C can also press **Send all again**, which sends every proposal (the same insert-or-update rule applies).
- Revisions are separate proposals: `2C-261130-142233-R2` has `revision_of` = `2C-261130-142233`, and the older one
  gets `superseded_by` and the status `Revised`.

## Connection test

When 2C presses **Test connection**, the app sends `"test": true` with empty `proposals` and `deleted`. Check the
key, save nothing, and answer `200`.

## Your answer

- Any `2xx` status means the whole request was saved. A JSON body such as `{"ok": true, "received": 12}` is welcome
  but not required.
- `401` / `403` = wrong key; any other non-2xx status, or a JSON body with `"ok": false` and an `"error"` message,
  means not saved. The app shows the status and the first 300 characters of the answer to 2C, and sends the same
  proposals again on the next run, so saving must be safe to repeat (insert-or-update by `proposal_id`).
- Please answer within 30 seconds.

## Example

```json
{
  "source": "2c-rate-calculator",
  "app_version": "2026.11.30.4",
  "test": false,
  "sent_at": "2026-11-30T22:40:05+08:00",
  "proposals": [
    {
      "proposal_id": "2C-261130-142233",
      "revision_of": null,
      "superseded_by": null,
      "status": "Draft",
      "proposal_date": "2026-11-30",
      "valid_until": "2027-01-15",
      "created_at": "2026-11-30 14:22:33",
      "prepared_by": "staff@example.com",
      "brokerage": "Sample Brokerage Inc.",
      "broker_id": "B-001",
      "client": "Sample Foods Inc.",
      "client_id": "C-007",
      "address_id": "A-012",
      "origin": "Manila Port (MICT)",
      "destination": "Brgy. San Jose, Pasig City, Metro Manila",
      "route_id": "M04",
      "truck_type": "Trailer",
      "distance_km": 18.4,
      "distance_source": "Google Maps",
      "tax_type": "VAT",
      "gross_rate": 24000,
      "vat_amount": 2880,
      "total_rate": 26880,
      "fuel_cost": 2400,
      "driver_cost": 1500,
      "toll_fee": 508,
      "other_expenses": 0,
      "maintenance_cost": 1118,
      "total_expenses": 7200,
      "admin_cost": 1200,
      "net_income": 6000,
      "net_income_pct": 25,
      "fuel_liters": 36.8,
      "fuel_price": 62.5,
      "toll_route": "NLEX: Balintawak > Sta. Rita",
      "emailed": "2026-11-30 15:02 · to buyer@example.com",
      "pdf_client_url": "https://drive.google.com/file/d/…/view",
      "pdf_internal_url": "https://drive.google.com/file/d/…/view",
      "dispatch_status": "Scheduled",
      "driver_name": "Juan dela Cruz",
      "truck_plate": "ABC 1234",
      "trailer_plate": "XYZ 987",
      "container_no": "MSCU1234567",
      "pickup_at": "2026-12-01 08:00:00",
      "delivery_at": "2026-12-01 14:00:00"
    }
  ],
  "deleted": [
    {
      "proposal_id": "2C-261128-091500",
      "deleted_at": "2026-11-30 22:31:10"
    }
  ]
}
```

To try your endpoint by hand:

```bash
curl -i -X POST 'https://erp.example.com/api/rate-proposals' \
  -H 'Content-Type: application/json' -H 'Authorization: Bearer YOUR-KEY' \
  -d '{"source":"2c-rate-calculator","app_version":"2026.11.30.4","test":true,"sent_at":"2026-11-30T22:40:05+08:00","proposals":[],"deleted":[]}'
```

## Suggested table (MySQL)

If it helps, this table holds the proposals exactly as sent (the API inserts or updates by `proposal_id` with
`INSERT … ON DUPLICATE KEY UPDATE`, and sets `deleted_at` for the `deleted` list). Map it into the ERP's own
tables as needed.

```sql
CREATE TABLE IF NOT EXISTS `rate_calculator_proposals` (
  `proposal_id` VARCHAR(40) NOT NULL COMMENT 'Proposal reference, e.g. 2C-261130-142233 (revisions end in -R2, -R3…)',
  `revision_of` VARCHAR(40) NULL COMMENT 'The proposal this one revises',
  `superseded_by` VARCHAR(40) NULL COMMENT 'The newer revision that replaced this one',
  `status` VARCHAR(20) NULL COMMENT 'Draft, Sent, Accepted, Declined, Expired or Revised',
  `proposal_date` DATE NULL COMMENT 'Date on the proposal',
  `valid_until` DATE NULL COMMENT 'Validity date',
  `created_at` DATETIME NULL COMMENT 'When it was saved in the app',
  `prepared_by` VARCHAR(200) NULL COMMENT 'Who prepared it (email; brokerage portal proposals say so)',
  `brokerage` VARCHAR(200) NULL COMMENT 'Brokerage (the proposal is addressed to it)',
  `broker_id` VARCHAR(40) NULL COMMENT 'Brokerage ID in the app',
  `client` VARCHAR(200) NULL COMMENT 'Client (delivery point)',
  `client_id` VARCHAR(40) NULL COMMENT 'Client ID in the app',
  `address_id` VARCHAR(40) NULL COMMENT 'Delivery address ID in the app',
  `origin` VARCHAR(200) NULL COMMENT 'Pick-up (Manila Port)',
  `destination` VARCHAR(500) NULL COMMENT 'Delivery address',
  `route_id` VARCHAR(20) NULL COMMENT 'Route from the 2C Truck Route Database',
  `truck_type` VARCHAR(40) NULL COMMENT 'Trailer',
  `distance_km` DECIMAL(10,2) NULL COMMENT 'One-way distance used (km)',
  `distance_source` VARCHAR(40) NULL COMMENT 'Google Maps or Manual',
  `tax_type` VARCHAR(20) NULL COMMENT 'VAT or Non-VAT',
  `gross_rate` DECIMAL(14,2) NULL COMMENT 'Rate billed before VAT (PHP)',
  `vat_amount` DECIMAL(14,2) NULL COMMENT 'VAT (PHP)',
  `total_rate` DECIMAL(14,2) NULL COMMENT 'Rate including VAT (PHP)',
  `fuel_cost` DECIMAL(14,2) NULL COMMENT 'Internal: fuel (PHP)',
  `driver_cost` DECIMAL(14,2) NULL COMMENT 'Internal: driver (PHP)',
  `toll_fee` DECIMAL(14,2) NULL COMMENT 'Internal: tolls (PHP)',
  `other_expenses` DECIMAL(14,2) NULL COMMENT 'Internal: other expenses (PHP)',
  `maintenance_cost` DECIMAL(14,2) NULL COMMENT 'Internal: maintenance (PHP)',
  `total_expenses` DECIMAL(14,2) NULL COMMENT 'Internal: total trip cost incl. maintenance and yard in/out (PHP)',
  `admin_cost` DECIMAL(14,2) NULL COMMENT 'Internal: admin (PHP)',
  `net_income` DECIMAL(14,2) NULL COMMENT 'Internal: net income (PHP)',
  `net_income_pct` DECIMAL(7,2) NULL COMMENT 'Internal: net income %',
  `fuel_liters` DECIMAL(10,2) NULL COMMENT 'Internal: diesel, round trip (L)',
  `fuel_price` DECIMAL(10,2) NULL COMMENT 'Diesel price used (PHP/L)',
  `toll_route` VARCHAR(1000) NULL COMMENT 'Toll segments charged (Class 3)',
  `emailed` TEXT NULL COMMENT 'When and to whom it was emailed',
  `pdf_client_url` VARCHAR(500) NULL COMMENT 'Client proposal PDF (Google Drive)',
  `pdf_internal_url` VARCHAR(500) NULL COMMENT 'Internal cost sheet PDF (Google Drive)',
  `dispatch_status` VARCHAR(20) NULL COMMENT 'Dispatch: Scheduled, En route, Delivered or Cancelled',
  `driver_name` VARCHAR(120) NULL COMMENT 'Dispatch: driver',
  `truck_plate` VARCHAR(30) NULL COMMENT 'Dispatch: truck plate',
  `trailer_plate` VARCHAR(30) NULL COMMENT 'Dispatch: trailer plate',
  `container_no` VARCHAR(60) NULL COMMENT 'Dispatch: container number',
  `pickup_at` DATETIME NULL COMMENT 'Dispatch: pick-up date and time',
  `delivery_at` DATETIME NULL COMMENT 'Dispatch: delivery date and time',
  `deleted_at` DATETIME NULL COMMENT 'Set when the proposal was deleted in the app',
  `synced_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last sent by the 2C Calculator',
  PRIMARY KEY (`proposal_id`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_status` (`status`),
  KEY `idx_broker_id` (`broker_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Rate proposals from the 2C Calculator (Google Apps Script)';
```
