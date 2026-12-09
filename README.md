# ज्योतिष देव प्रसाद घिमिरे — वेबसाइट

A bilingual (नेपाली / English) website for a Vedic astrology practice: profile, services
and pricing, online booking with QR payment, a free birth-chart generator with PDF export,
a customer-management page, and a visit counter.

Static files only — no build step, no framework, no server required. Open `index.html`
in a browser, or drop the folder on any host.

---

## Files

```
index.html        Public site: home, profile, services, kundali tool, booking, FAQ, contact
admin.html        Customer management (passcode gate)
css/style.css     All styling, light + dark themes, print styles
js/config.js      >>> EDIT THIS FIRST <<< name, contact, payment IDs, services and prices
js/i18n.js        Every visible string, in Nepali and English
js/nepali.js      Bikram Sambat <-> AD conversion, Devanagari numerals, birth-place list
js/astro.js       Sidereal astronomy: planets, ascendant, panchanga, Vimshottari dasha
js/store.js       localStorage layer (bookings, settings, visits) + shared helpers
js/kundali.js     Birth-chart form, D1/D9 chart drawing, tables, PDF export
js/booking.js     Four-step booking flow and QR payment panel
js/admin.js       Admin dashboard: bookings, customers, settings, backup
js/main.js        Theme, language, navigation, services, live panchanga, counter
assets/           Photographs (astrologer.jpg, consultation.jpg)
```

---

## Set it up

### 1. Replace the placeholder details

Everything personal lives in **`js/config.js`**. Nothing else needs editing to go live.

| What | Where | Placeholder now |
|---|---|---|
| Phone / WhatsApp / Viber | `contact.phone`, `contact.phoneDial`, `contact.whatsapp`, `contact.viber` | set — `+977-9841589009` |
| Email | `contact.email` | set — `baikunthareemal@gmail.com` |
| Address and map link | `contact.addressNe/En`, `contact.mapsUrl` | set — Baniyatar, Kathmandu |
| Consultation hours | `contact.hoursNe`, `contact.hoursEn` | Sun–Fri 7 AM – 7 PM (guess) |
| eSewa / Khalti ID | `payment.esewaId`, `payment.khaltiId` | `9841589009` — **confirm** |
| Bank details | `payment.bankName/Account/Branch` | empty; row hides until filled |
| Years of practice, consultations | `astrologer.experienceYears`, `astrologer.consultations` | 25, 12000 |
| Training and credentials | `astrologer.creditsNe`, `astrologer.creditsEn` | generic lines |
| Services and prices | `services[]` | 8 services, NPR 1,000–5,100 |
| Admin passcode | `adminPasscode` | `jyotish2026` |

`whatsapp` must be country code + number with no `+` and no spaces, e.g. `9779812345678`.

Two more placeholders live outside `config.js`:

- **Testimonials** — `tst.q1`–`tst.q3` in `js/i18n.js`. These are written as examples.
  Replace them with real client words, or delete the `#testimonials` section from
  `index.html`.
- **Photographs** — two are already in place:
  `assets/astrologer.jpg` (900×1200, the portrait in the profile section) and
  `assets/consultation.jpg` (1800×1012, the full-width band under the hero). Both were
  resized from the originals to keep the page light on a phone connection. To swap either
  one, overwrite the file at roughly the same dimensions; nothing in the HTML needs
  changing. If a new portrait crops badly, adjust `object-position` on `.portrait img`
  in `css/style.css` (currently `center 18%`), and `.showband img` for the band
  (`center 32%`).

### 2. Upload the payment QR

Open `admin.html` → sign in → **सेटिङ / Settings** → **QR अपलोड**.
Take a screenshot of your eSewa, Khalti or FonePay QR, upload it, and it appears on the
booking page. Until you do, the booking page shows a labelled placeholder rather than a
fake code.

### 3. Change the admin passcode

Same page, **प्रवेश कोड परिवर्तन**. See the warning under "Limits" below.

---

## How the pieces work

### Birth charts (`js/astro.js`)

Planetary positions come from Paul Schlyter's low-precision orbital elements, converted to
the sidereal zodiac with a Lahiri ayanamsa (23.853° at J2000, +50.29″/year).

Checked against known events while building:

| Check | Result |
|---|---|
| Sun at the 2024 Sep equinox, 2025 Jun and 2026 Dec solstices, 2026 Mar equinox | within 0.6 arcminutes |
| Sun–Moon longitude at the 2017-08-21 total solar eclipse | 3.2 arcminutes apart |
| Ascendant, RAMC 0° at the equator | exactly 90.000° |
| Ascendant, RAMC 0° at 28°N | 101.94° (tables give 101.9°) |
| Lahiri ayanamsa for Dec 2026 | 24°13.8′ (published value ≈ 24°14′) |

Good enough for rashi, nakshatra, pada, houses and dasha dates. It is **not** an
ephemeris-grade library: individual planets can sit a few arcminutes off, which matters if
a planet is within a hair of a sign boundary. The page says so to visitors.

### Bikram Sambat (`js/nepali.js`)

Month-length table for BS 2000–2090 (AD 1943-04-14 to 2034-04-13), taken from the
`nepali-date-converter` dataset. It sums to exactly 33,238 days — that package's own
checksum — and round-trips AD↔BS across the entire range. New Year dates check out:
2080 → 2023-04-14, 2081 → 2024-04-13, 2082 → 2025-04-14, 2083 → 2026-04-14.

Birth dates before 1943 still work; the chart is calculated from the AD date and the BS
equivalent is simply not shown.

### PDF reports

`js/kundali.js` loads `html2canvas` and `jsPDF` from cdnjs the first time someone clicks
**PDF डाउनलोड**, renders the report, and slices it into A4 pages. Loading on demand keeps
roughly 500 KB off the first page load, which matters on a phone connection.

The PDF is image-based, which is deliberate: it keeps Devanagari shaping exactly as the
browser drew it, with no font embedding. The **प्रिन्ट** button is there as a fallback.

### Visit counter

Out of the box the counter records visits **in each visitor's own browser**. A browser
cannot keep a shared tally on its own.

For a real site-wide total, point `counterEndpoint` in `config.js` at something that
returns `{"value": 1234}` and increments on each call. A ten-line PHP file next to
`index.html` is enough:

```php
<?php // counter.php
header('Content-Type: application/json');
$f = __DIR__ . '/count.txt';
$n = (int) @file_get_contents($f) + 1;
file_put_contents($f, $n, LOCK_EX);
echo json_encode(['value' => $n]);
```

Then set `counterEndpoint: 'counter.php'`. Hosted counter services work the same way.
`counterSeed` adds a fixed number to the local fallback if you are migrating from an old
site with an existing count.

---

## Limits you should know about

**The admin passcode is a gate, not security.** It is checked in JavaScript, and bookings
sit in `localStorage`. Anyone who opens the browser's developer tools can read and change
both. That is fine while bookings arrive on one phone or laptop; it is not fine if the
site handles sensitive data or several staff.

**Bookings do not reach you by themselves.** Nothing is sent anywhere — the booking is
saved in the *visitor's* browser, and the confirmation screen asks them to send it on
WhatsApp. The WhatsApp message is the real delivery; the admin page only shows bookings
made on the same device. Treat the current setup as "WhatsApp with a tidy form in front
of it".

**To make bookings land in one place**, add a backend. The smallest change: in
`js/booking.js`, after `Store.addBooking(...)`, `POST` the record as JSON to a form
service (Formspree, Basin, Google Apps Script) or your own endpoint, and have
`js/admin.js` read the list from there instead of `Store.getBookings()`. Both are single
functions, kept separate for exactly this reason.

**Payments are not verified.** The visitor types a transaction code; nobody checks it.
Confirm each payment in your own eSewa or Khalti app before treating a booking as paid,
then mark it paid in the admin page.

---

## Everyday use

- **Back up regularly.** Admin → **ब्याकअप (JSON)**. Clearing browser data erases every
  booking otherwise.
- **Export for records.** Admin → **CSV निर्यात** exports the rows currently filtered,
  with a BOM so Excel opens the Devanagari correctly.
- **Language and theme** are remembered per visitor. The site opens in Nepali.

---

## Hosting

Any static host: GitHub Pages, Netlify, Vercel, Cloudflare Pages, or plain shared hosting
over FTP. Upload the folder as it stands. The only external requests are the Google Fonts
stylesheet and, on demand, the two PDF libraries from cdnjs.

A custom domain and HTTPS are worth it — browsers warn on forms served over plain HTTP.

---

Website by **Baikuntha Rimal** · 2026
