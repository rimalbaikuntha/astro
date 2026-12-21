# ज्योतिष देव प्रसाद घिमिरे — वेबसाइट

A bilingual (नेपाली / English) website for a Vedic astrology practice: profile, services
online booking with QR payment, a free birth-chart generator with PDF export,
a customer-management page, and a visit counter.

Static files only — no build step, no framework, no server required. Open `index.html`
in a browser, or drop the folder on any host.

---

## Files

```
index.html        Public site: home, profile, daily rashifal, services, kundali tool,
                  booking, FAQ, contact
admin.html        Customer management (passcode gate)
css/style.css     All styling, light + dark themes, print styles
js/config.js      >>> EDIT THIS FIRST <<< name, contact, payment IDs, services
js/i18n.js        Every visible string, in Nepali and English
js/nepali.js      Bikram Sambat <-> AD conversion, Devanagari numerals, birth-place list
js/surya.js       Surya Siddhanta planetary mathematics (traditional, निरयन)
js/astro.js       Chart assembly: ascendant, houses, navamsa, panchanga, Vimshottari dasha
js/rashifal.js    आजको राशिफल: Nepal-day clock, गोचर scoring, no-repeat wording
js/rashifal-text.js
                  Every sentence the राशिफल can use, नेपाली and English
js/store.js       localStorage layer (bookings, settings, visits) + shared helpers
js/kundali.js     Birth-chart form, D1/D9 chart drawing, tables, PDF export
js/booking.js     Four-step booking flow and QR payment panel
js/admin.js       Admin dashboard: bookings, customers, settings, backup
js/main.js        Theme, language, navigation, services, live panchanga, counter
assets/           Photographs (astrologer.jpg, consultation.jpg) and the ॐ tab icons
```

---

## Set it up

### 1. Replace the placeholder details

Everything personal lives in **`js/config.js`**. Nothing else needs editing to go live.

| What | Where | Placeholder now |
|---|---|---|
| Phone / WhatsApp / Viber | `contact.phone`, `contact.phoneDial`, `contact.whatsapp`, `contact.viber` | set — `+977-9841589009` |
| Email | `contact.email` | set — `baikunthareemal@gmail.com` |
| Address | `contact.addressNe/En` | set — near Jalpa Chok, Baniyatar, Kathmandu |
| Map pin | `contact.lat`, `contact.lng` | set — 27.747577, 85.317618 (near Jalpa Chok). Both map buttons are built from these two numbers; no other link to edit. |
| Consultation hours | `contact.hoursNe`, `contact.hoursEn` | Sun–Fri 7 AM – 7 PM (guess) |
| eSewa / Khalti ID | `payment.esewaId`, `payment.khaltiId` | `9841589009` — **confirm** |
| Bank details | `payment.bankName/Account/Branch` | empty; row hides until filled |
| Years of practice, consultations | `astrologer.experienceYears`, `astrologer.consultations` | 25, 12000 |
| Training and credentials | `astrologer.creditsNe`, `astrologer.creditsEn` | generic lines |
| Services | `services[]` | 8 services, with durations. **No fee is published anywhere on the site** — दक्षिणा is settled with the ज्योतिषी directly, so the service cards, the booking steps, the receipt and the admin tables all carry no amount. To publish prices again you would add a `price` back to each service and restore the four places that displayed it. |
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

### Birth charts — सूर्यसिद्धान्त (`js/surya.js`, `js/astro.js`)

Planetary longitudes are computed **by the Surya Siddhanta itself**, not by modern
astronomy. `js/surya.js` implements the traditional process end to end: the revolution
counts in a mahayuga, the ahargana from the Kali epoch with the देशान्तर correction for
Ujjayini's meridian, the 24-entry जया table of radius 3438′, the manda and shighra
epicycles interpolated between the quadrants, and the four-step correction order of
II.43–45. The results are निरयन by construction, so no ayanamsa is subtracted — this is
the siddhanta the Nepali patro and panchanga are themselves built on.

The engine was checked against Burgess's own worked example (1860 translation) for
midnight, 1 January 1860, at Washington:

| Check | Result |
|---|---|
| Ahargana since the Kali epoch | 1811945.4244 (Burgess: 1811945.42453) |
| Mean longitudes, all nine bodies | match his table to under 2 arcseconds |
| Mercury's शीघ्रोच्च and शीघ्रकेन्द्र | exact to the second |
| देशान्तर correction for Mercury | 1°44′14″, exact |
| True places, all seven planets | within 1 arcminute — the precision he printed |
| Mesha Sankranti 2024–2027 | falls on the same day as the Nepali patro |

Two notes on what this means. The Surya Siddhanta is a seventh-century model, so its
planets are not where a telescope finds them: Saturn can be 6–7° from the modern value,
Jupiter and Rahu 3–4°, the Moon about 2°, the Sun within about 0.1°. That is not a defect
in this code — it is the siddhanta, and it is what a traditional Nepali chart shows.
Against a modern sidereal frame the Surya Siddhanta's own zero point sits within about
0.4° of Lahiri's today, so rashi and nakshatra usually agree; Saturn is the one that most
often lands in a different sign.

Set `calc.method` in `js/config.js` to `'drik'` to switch the whole site to the modern
computation instead (Paul Schlyter's elements with the Lahiri ayanamsa, still in
`js/astro.js`). That path was checked separately:

| Check | Result |
|---|---|
| Sun at the 2024 Sep equinox, 2025 Jun and 2026 Dec solstices, 2026 Mar equinox | within 0.6 arcminutes |
| Sun–Moon longitude at the 2017-08-21 total solar eclipse | 3.2 arcminutes apart |
| Ascendant, RAMC 0° at the equator | exactly 90.000° |
| Ascendant, RAMC 0° at 28°N | 101.94° (tables give 101.9°) |
| Lahiri ayanamsa for Dec 2026 | 24°13.8′ (published value ≈ 24°14′) |

The lagna is the one thing not taken from the siddhanta: it is computed with the modern
spherical formula and then placed in the Surya Siddhanta's frame using the offset between
the two Suns, so that the Sun's house placement stays exactly as the siddhanta puts it.

### Daily rashifal (`js/rashifal.js`, `js/rashifal-text.js`)

The twelve readings on the home page are generated in the visitor's browser. Nothing is
fetched, nothing is written by hand each morning, and there is no list of pre-written days
to run out of.

**The day is the Nepal day.** Nepal keeps UTC+05:45 and has never used daylight saving, so
the date is found by shifting the clock 345 minutes and reading the UTC fields. The reading
turns over at 00:00 in Kathmandu for everyone — a reader in Sydney at 4 a.m. and one in
Dallas at 1 p.m. see the same राशिफल, because both are reading the same Nepal day. A clock
ticks once a second; it also re-checks on `visibilitychange` and on window focus, so a
laptop that slept through midnight, or a tab left open for a week, still turns over on
waking. The पञ्चाङ्ग panel in the hero follows the same Nepal day.

**The reading comes from the chart.** `astro.js` casts the chart for that Nepal day
(Kathmandu, noon, निरयन). For each of the twelve चन्द्र राशि, `rashifal.js` counts which
house every planet is transiting *from that राशि* and checks it against the classical
गोचर table — सूर्य favourable in 3, 6, 10, 11; चन्द्र in 1, 3, 6, 7, 10, 11; शनि in 3, 6, 11;
and so on (Phaladeepika XXVI, BPHS गोचराध्याय). Each verdict is weighted by the planet and
again by how unusual that verdict is: शनि is favourable from only three houses and शुक्र
from nine, so a favourable शनि counts for much more. Without that second weighting every
राशि would score below zero every day.

The totals become a one-to-five rating. The cut-offs were set from the real spread of six
months of charts, so the ratings come out at roughly 8 / 23 / 33 / 25 / 11 per cent from
one star to five — an ordinary day lands on three and the extremes stay rare. साढेसाती,
कण्टक शनि and अष्टम शनि are flagged separately when शनि stands in the 12th/1st/2nd, 4th or
8th from the राशि.

**वेध is not applied.** The obstruction rule that can cancel a transit result needs the
full वेध table and a judgement this page does not make. The footnote under the section
says so, in both languages.

**No two readings repeat.** Each of the seven lines — दिन, काम, धन, सम्बन्ध, स्वास्थ्य,
सल्लाह, उपाय — is drawn from a pool in `rashifal-text.js`, chosen *by index* so that the
Nepali and the English say the same thing. The picker refuses a line already given to
another राशि that day, and refuses a line this राशि was given in the last five days: it
replays the previous five days to know what they were, which is cheap because the whole
thing is deterministic. Tokens inside a line — the house, the planet, the नक्षत्र, the
तिथि — are filled from that day's real chart, so even two readings cut from the same
template do not read alike. Checked over 180 consecutive days: 15,120 lines, no duplicate
within a day, no repeat for a राशि inside five days.

Because everything is seeded from the Nepal date, two visitors anywhere in the world see
the identical reading, and so does the same visitor reloading the page.

**To add or change wording**, edit `js/rashifal-text.js` only. The two rules it must keep
are written at the top of the file: `ne` and `en` must hold the same number of lines for
every key in the same order, and no pool may drop below twelve lines (eight for उपाय),
because the picker needs room to avoid repeating itself.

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

### Devanagari typography

Devanagari is not Latin and the stylesheet does not typeset it like Latin. Letter-spacing
pulls the शिरोरेखा apart so the headline rule breaks into pieces, and negative tracking
collides the conjuncts; Latin leading of 1.1–1.25 clips the matras that sit above and
below the line, visibly so inside any box with `overflow: hidden`. `css/style.css`
therefore keeps tracking and leading in custom properties and overrides them under
`:root[lang="ne"]`, which `I18N.apply` keeps in step with the language switch. If you add
a rule with `letter-spacing` or a tight `line-height`, route it through those variables
rather than hard-coding a value.

The webfonts (Martel, Mukta) are loaded from Google Fonts and both carry Devanagari. If
the page is opened without a network the stack falls back to Noto Serif/Sans Devanagari,
then Nirmala UI, which every current Windows has; the text stays readable but the shapes
change. To make the site independent of Google, download the two families and self-host
them with `@font-face`.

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

**The राशिफल is generated, not written by the ज्योतिषी.** It applies the standard गोचर
rules to the day's chart and says so under the section. It is general guidance for twelve
groups of people; it is not a reading of anybody's own कुण्डली, and the page points the
visitor at a consultation for that.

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

Website by **Baikuntha Rimal** · 2026
