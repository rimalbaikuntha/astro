# ज्योतिष देव प्रसाद घिमिरे — वेबसाइट

A bilingual (नेपाली / English) website for a Vedic astrology practice: profile, services,
online booking with QR payment, a free birth-chart generator with PDF export,
a customer-management page, and a visit counter.

The chart tool casts a full report — the sixteen divisional charts, four dasha systems,
ashtakavarga, shadbala and the Jaimini karakas and arudhas — in either the North Indian or
the South Indian style, from a birth place found by typing its name.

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
js/ephem.js       Sun and Moon to the arcsecond (Meeus ch. 25, 47), nutation, ΔT
js/surya.js       Surya Siddhanta planetary mathematics (traditional, निरयन)
js/astro.js       Chart assembly: ascendant, houses, navamsa, panchanga, Vimshottari dasha
js/graha.js       The classical constants — rulership, उच्च/नीच, मैत्री, अस्त, दिक्बल
js/varga.js       The sixteen divisional charts, D-1 to D-60
js/ashtakavarga.js भिन्नाष्टकवर्ग and सर्वाष्टकवर्ग
js/dasha.js       विंशोत्तरी (three levels), योगिनी, चर, नारायण
js/jaimini.js     चर कारक, आरूढ पद, कारकांश
js/bala.js        षड्बल, भाव बल, विंशोपक बल
js/geo.js         Birth-place search, and the UTC offset for the birth date
js/chakra.js      Chart drawing, North Indian and South Indian
js/pdf.js         Paginating the report into a PDF
js/pdfart.js      The PDF's paper, border and मण्डल watermark
js/rashifal.js    आजको राशिफल: Nepal-day clock, गोचर scoring, no-repeat wording
js/rashifal-text.js
                  Every sentence the राशिफल can use, नेपाली and English
js/store.js       localStorage layer (bookings, settings, visits) + shared helpers
js/kundali.js     Birth-chart form, the report it builds, PDF export
js/booking.js     Four-step booking flow and QR payment panel
js/admin.js       Admin dashboard: bookings, customers, settings, backup
js/main.js        Theme, language, navigation, services, live panchanga, counter
assets/           Photographs (astrologer.jpg, consultation.jpg) and the ॐ tab icons
test/             Checks. Not served; see "Running the checks" below.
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

#### The Moon, and why it alone was rewritten

In the `drik` path the Sun and the Moon no longer come from two-body elements. They come
from the standard truncated series in `js/ephem.js` — Meeus ch. 47 for the Moon (the
ELP-2000/82 truncation, 60 terms in longitude and distance, 60 in latitude) and ch. 25 for
the Sun. The planets stay on Schlyter's elements, which hold a couple of arcminutes.

The Moon got the better treatment because it is the one body whose error compounds. It
fixes the राशि, the नक्षत्र and the पाद, and through *how far it has gone* into its
नक्षत्र it fixes the balance of the first महादशा — which sets every dasha date in the
report, decades out. A few arcminutes there is months of drift in a dasha. The planets, by
contrast, are read only to the sign and the nakshatra, the finer of which is 13°20′ wide.

The series reproduce Meeus's own worked examples to the last digit he prints:

| Check | Result |
|---|---|
| Moon, 1992 Apr 12.0 TD (ex. 47.a) | λ and β exact to 0.00″; distance within 0.02 km |
| Sun, 1992 Oct 13.0 TD (ex. 25.a) | λ within 0.03″, R within 2×10⁻⁶ AU |
| Nutation, 1987 Apr 10.0 TD (ex. 22.a) | Δψ within 0.08″, Δε within 0.03″ |

And, as a check that leans on no textbook at all, the instant of new moon is solved for and
compared with the published times of four eclipses — 1995, 1999, 2017 and 2024. All four
land **within about a minute**, which is the resolution the times are published at.

Two smaller corrections came with it. The ayanamsa is now carried by the IAU precession
polynomial rather than a linear fit (23°51′10.6″ at J2000.0, matching Lahiri's published
value to half an arcsecond, and 2026 to a quarter of one). And ΔT — the gap between civil
time and the dynamical time the series want — is taken from the measured record where
measurements exist, because the Espenak–Meeus polynomial for 2005 onwards was fitted
before the Earth's rotation sped up and by 2026 runs about six seconds long.

### The birth place, and the thing that actually ruins charts (`js/geo.js`)

Type a town into the box and pick it from the list. Two sources answer at once:

- **The 123 places already in `nepali.js`** answer instantly, from memory, with no network.
  For a chart cast in Nepal that is the whole of it, and the box works offline.
- **Everywhere else** is looked up at Open-Meteo's geocoding API, which serves the GeoNames
  gazetteer, needs no key, sets `Access-Control-Allow-Origin: *`, and is meant for exactly
  this kind of as-you-type search. (Nominatim, the obvious alternative, forbids autocomplete
  in its usage policy.)

**What leaves the browser is the letters typed in the box, and nothing else.** No name, no
date, no time of birth. The chart itself is computed on the device, as it always was. The
note under the field says so on the page, in both languages.

The reason this feature is worth more than it looks is not the coordinates. A degree of
longitude moves the लग्न by four minutes of time; an hour of clock error moves it by
**fifteen degrees** — half a sign, often a different lagna altogether. So what matters is
the offset from UTC *on the day of the birth*, with whatever daylight saving and whatever
historical shift was in force then. The gazetteer returns an IANA zone name, the browser
already carries the whole tz database, and `geo.js` asks it for the offset at the birth
instant rather than assuming today's.

That is not a hypothetical. **Nepal kept +5:30 until 1986 and +5:45 since.** India ran
+6:30 through the war years. A birth in Birmingham in May is +1, not 0. Every one of those
is checked in `test/t-geo.js`, and the live path is checked in the browser.

Three things follow, and they are honest limits:

- Pre-1970 zone history is in the tz database but some browsers trim it. Where the lookup
  cannot answer, the field falls back to the longitude and says so on screen
  (*estimated from the longitude*) rather than quietly inventing an offset.
- The offset is resolved again when the chart is cast, because the date may have changed
  since the place was picked.
- **Coordinates and offset can always be typed by hand** — *Edit coordinates* — and anything
  typed there overrides the gazetteer.

### What the report contains

Everything below is computed in the browser, for both ganitas, and redraws when the
language, the chart style or the ganita is switched.

| Section | What it is |
|---|---|
| लग्न and नवांश charts | D-1 and D-9, in **North Indian or South Indian** style |
| षोडश वर्ग | All sixteen divisional charts, D-1 to D-60, each by its own BPHS rule |
| ग्रह स्पष्ट | Sign, degree, nakshatra, pada, house, retrogression |
| विंशोत्तरी | महा → अन्तर् → प्रत्यन्तर्, as a tree that opens |
| योगिनी | The eight yoginis, three 36-year cycles |
| चर, नारायण | Jaimini's two राशि dashas |
| अष्टकवर्ग | भिन्नाष्टकवर्ग for the seven, and the सर्वाष्टकवर्ग |
| षड्बल | The six sources, with the minimum each graha must clear |
| भाव बल | The twelve houses, ranked |
| विंशोपक बल | Across षड्वर्ग, सप्तवर्ग, दशवर्ग and षोडशवर्ग |
| जैमिनि | चर कारक, कारकांश, and the twelve आरूढ पद |
| ग्रहफल | The reading in words, as before |

Four notes on what these mean, which the page also carries where a reader will see them:

**The Jaimini dashas are one school's.** चर and नारायण are not a single method but a family
of them: the sutras are terse and the schools differ on the direction of counting, on the
two signs that have two lords apiece, and on the exaltation correction. The reckoning here
is the one taught by K. N. Rao, which is what most Indian and Nepali software follows. The
page names the school rather than leaving a reader to guess.

**The चर कारक use the eight-karaka scheme**, राहु included and counted backwards through
its sign. Jaimini's own sutras can be read for seven, without राहु, and some teachers do.

**Shadbala's absolute totals are implementation-dependent** and differ between one program
and another; several of the sub-balas are specified loosely enough in BPHS that any two
authors differ. The *ranking* is what to read, and that is stable. Two places where a
choice had to be made are marked in `js/bala.js`: चेष्टा बल is derived from the planet's
actual motion against its mean motion rather than from a शीघ्रोच्च the modern elements do
not supply, and होरा बल takes sunrise at six o'clock, which is within about an hour
anywhere in Nepal in any season and can move that one component by at most one hora.

**The chart stays whole-sign.** राशि = भाव, as the Parashari tradition and every Nepali
patro draw it. Equal भाव मध्य from the लग्न degree are computed, but only so that भाव बल
has a midpoint to measure from; no placement in the report depends on them.

### Running the checks

The engine is covered by 455 assertions; the assembled page, the PDF export and the page
without `js/geo.js` by 155 more, driven through a real browser. Neither needs Node, npm or
any install.

```
cscript //Nologo //E:JScript test\run.js test/t-ephem.js test/t-astro.js ^
    test/t-varga.js test/t-ashtakavarga.js test/t-dasha.js test/t-bala.js ^
    test/t-bala-spread.js test/t-chakra.js test/t-geo.js test/t-pdf.js ^
    test/t-phala.js test/t-page.js
```

`test/run.js` runs the site's own `.js` files through the JScript host that ships with
Windows, shimming the few ES5 array methods it lacks. The site is written to ES5 anyway, so
the files under test are the files that are served — not a port of them.

For the page itself, which needs a DOM:

```
chrome --headless=new --disable-gpu --allow-file-access-from-files ^
       --virtual-time-budget=40000 --dump-dom test/browser.html
```

That loads the real `index.html` in an iframe, fills the form, submits it, and then checks
that every section filled, that switching the varga, the dasha tab, the chart style and the
language all redraw without throwing, that nothing reached the page as `undefined` or
`NaN`, and that the live place lookup resolves a historical UTC offset. The last few checks
need the network; without it they assert instead that the control degrades to the Nepal
list and says so.

The PDF has a browser suite of its own, because the thing it has to get right — that no
page ends in the middle of anything — can only be checked against the photographed pixels:

```
chrome --headless=new --disable-gpu --allow-file-access-from-files ^
       --virtual-time-budget=300000 --dump-dom test/pdf-probe.html
```

It watches the real export through its `onBand` hook rather than repeating its decisions.
An earlier version of that probe ran the page plan over its own captures instead, and
passed while the export was cutting every page through the text — the two had drifted
apart. Checking a copy of the code is not checking the code. It also verifies that the
bands join without skipping or repeating, and that consecutive bands photograph the
overlap identically, which is what would catch the renderer's metrics changing mid-export.

`test/pdf-pages.html` renders chosen pages so a person can look at them. Page counts,
gap arithmetic and contrast sums can all be right while the picture is still wrong — every
fault in the list above was found by looking, and only then written down as a check. It
renders the finished PDF through pdf.js rather than the photograph that went into it,
because half of what makes a page is vector drawn afterwards and appears in no capture.

A last, smaller probe backs the claim made further down that `js/geo.js` can simply be
deleted. It needs a copy of `index.html` with that one script tag removed, which is **not**
kept in the repository — a stale duplicate would drift out of step with the real page — so
regenerate it first. The exact `sed` to do that sits in the comment at the top of
`test/nogeo-probe.html`; then point the same headless browser at that file, and delete
`test/nogeo.html` afterwards.

A few of the assertions are worth knowing about, because they catch a whole class of error
in one line. Each of the seven भिन्नाष्टकवर्ग tables holds a fixed number of बिन्दु
regardless of the chart — 48, 49, 39, 54, 56, 52, 39 — and the सर्वाष्टकवर्ग therefore
totals exactly **337**. A single mistyped row in those tables moves that number. It is
checked in the engine and again on the rendered page.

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

`js/pdf.js` loads `html2canvas` and `jsPDF` from cdnjs the first time someone clicks
**PDF डाउनलोड**. Loading on demand keeps roughly 500 KB off the first page load, which
matters on a phone connection.

The file is image-based, which is deliberate: it keeps Devanagari shaping exactly as the
browser drew it, with no font embedding. jsPDF cannot shape Devanagari — there is no
HarfBuzz in it — so text in a real text PDF would come out with the matras in the wrong
places. The **प्रिन्ट** button is there as a fallback, and the browser's own print engine
does produce a proper text PDF if that is what you want.

A full reading runs to 41 A4 pages and about nine megabytes.

**What gets photographed.** Not the screen. The screen shows one of the sixteen वर्ग
charts, one of the four दशा panes, and nine of the 782 विंशोत्तरी rows — the rest are a
click away. `buildCopy` makes a detached copy of the report at a fixed 780px with
everything open, every row expanded and all sixteen charts drawn, so the file holds the
whole reading.

The copy is also forced to the manuscript palette — vermilion and sepia on cream —
whatever theme the visitor is reading in. A dark theme on A4 is a sheet of ink, and worse:
the page breaks are found by looking for rows of the page's own colour, so a copy that came
out dark would have no gaps at all. `.pdf-doc` therefore restates every colour `:root`
sets, and `test/t-page.js` fails if one is added to the theme and forgotten here.

**Where the pages end.** This is the part worth knowing about. The obvious approach is to
measure the copy in the browser and cut between its boxes — that was built first, and it
does not work. html2canvas does not use the browser's layout: it reads computed styles and
places the boxes itself, it has no CSS grid and no flexbox, and its text metrics are its
own. Over a full reading its idea of the report comes out about a third shorter than the
browser's, so every break planned against the DOM landed somewhere else in the file.

So the pages are planned against the rendered pixels instead. A band of the report is
photographed, the ink in each row is counted, and the page ends on a row that has none — a
gap the picture really has. A row crossed only by a table's side rule still counts as a
gap, since cutting a vertical line hurts nothing — that tolerance is the `gutter`.

Three things turn out to be needed on top of that, each because the plain rule produced a
visible fault in a rendered page:

- **A gap is not uniformly empty.** Its first rows still carry the descenders of the line
  above and its last rows already carry the tops of the line below, a handful of pixels
  each and well under the gutter. Break on the lowest row that passes and the tops of the
  next line are printed at the foot of the page that is ending — a row of faint marks under
  the last line of a table. `settle` moves the break into the quiet middle of the gap,
  where the ink is at the floor the furniture sets.
- **A short line can pass for white space.** The four letters of a heading like केतु cover
  perhaps thirty of the 780 samples in a row, and the thin part of them fewer than the
  gutter, so by the gutter alone a heading is a fine place to end a page. One did, through
  the middle of the word. `isGap` asks two further questions: is this row at the lowest ink
  for a line and a half around it, and is the run of such rows several deep? A glyph's
  waist fails both.
- **The last page should not hold two lines.** A reading ends where it ends, but a page
  carrying one paragraph inside a full border reads as a fault in the document. When the
  tail comes out under a third of a page, the break before it moves up to the gap nearest
  the middle and the final two pages share the work.

Two further consequences:

- Anything that must not be split carries a faint tint (`--surface-2`, the colour the site
  already uses for its cards). A tinted block has no background row inside it, so no break
  can land there. That is how a chart keeps its heading and a heading keeps the paragraph
  under it — see `.pdf-keep` and `keepTogether`.
- The background colour must be the copy's own. Being told the wrong one does not shift a
  break slightly; it means no row anywhere counts as background, no gap is ever found, and
  every page is cut straight through the text. `save` reads it off the copy rather than
  taking it from the caller, because that bug happened.

Side-by-side pairs — the two lagna charts, the summary tiles, the sixteen वर्ग — are
rebuilt as real `<table>` elements before capture. html2canvas draws a table from its own
reading of the structure but renders a grid container as a plain block, so a grid pair
comes out stacked and at the wrong size.

The report is photographed in bands of about five pages rather than in one piece. In one
canvas a full reading would be a third of a gigabyte of RGBA, which a phone will refuse to
allocate. Each band is drawn, cut into pages and released before the next is taken.

**The paper and the border.** `js/pdfart.js` holds everything decorative, and it is kept
away from `js/pdf.js` on purpose: a decorated background has ink in every row, so painted on
before the pages were planned it would mean no gap is ever found and every page is cut
through the text — the very fault the module exists to prevent. Nothing in it is ever
photographed. The report is captured on flat parchment, the pages are planned from that,
and only then is the ornament laid over the finished page in two passes.

The *wash* is a half-resolution picture of aged paper and the मण्डल watermark, composited
in `multiply`. Multiply can only darken, and every pixel of the wash is floored at
`WASH_FLOOR`, so no part of it may darken the page by more than about a tenth: सिन्दूर text
on cream measures 14.6:1 before the wash and 12.3:1 under the heaviest part of it, both well
inside AAA. `test/pdf-probe.html` measures that rather than assuming it. Three sheets are
cycled so forty pages do not all carry the same blot in the same corner; the मण्डल is the
same on each, since a watermark that wandered would read as a fault.

The *frame* — the border rules, the corner lotuses, the rosette at the head, the folio
lozenge at the foot — is vector drawn straight into the PDF after the image. It lives in
the margins, which hold no text, and being vector it stays crisp at any zoom and costs a few
hundred bytes rather than a few hundred KB. The corner lotuses are quarter-fans struck from
the corner of the inner rule, so their radius is the whole of what keeps them off the text;
`test/t-pdf.js` checks it against the distance to the content box, because the first version
was drawn wide enough to lie across the top row of a table.

The running head and the folio are Devanagari, which jsPDF's core fonts cannot set and it
has no shaper for. A canvas can shape it, so those few words of furniture are drawn there
and placed as small transparent PNGs — a couple of KB each, against the hundreds a font
subset would add.

**What it does not do.** The file is large: 41 pages of photographs with a textured
background is about nine megabytes however the JPEG quality is set, because a parchment
page costs real bits everywhere where a flat white one costs almost none. `QUALITY` in
`js/pdf.js` is the lever; **प्रिन्ट** remains the way to a small text PDF.

A table continued onto the next page does not repeat its heading row. Nothing in the pixels says which table a page is in, and the DOM cannot be asked
because its layout is not the one in the picture. For the long विंशोत्तरी tree that means
twenty-odd pages of दशानाथ / देखि / सम्म / वर्ष columns with the heading on the first
alone.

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

**The place search reaches one outside service.** Typing a place name sends those letters —
and only those letters — to `geocoding-api.open-meteo.com`. Nothing else about the visitor
goes with it: no name, no date, no time of birth, no chart. Places inside Nepal are answered
from the list built into the page and never reach the network. If you would rather the site
touched nothing outside itself, delete the `<script src="js/geo.js">` line from
`index.html`; the box then falls back to the 123 Nepali places and to hand-typed
coordinates, and everything else on the page is unaffected.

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
