/* geo.js — the part that can be tested without a browser: the
   resolution of a wall-clock birth time to a UTC offset.

   JScript has no Intl, so a small stand-in tz database is put in
   its place.  That is the point of the test: it exercises the
   iteration in offsetForLocalTime, which is the code written
   here, against zones whose history is known.                 */

/* ---------- a stand-in for Intl.DateTimeFormat ----------
   Only the few zones the assertions below use.  Each rule
   returns the offset in hours, given a UTC instant.          */
var ZONES = {
  /* Nepal moved from +5:30 to +5:45 on 1986-01-01 */
  'Asia/Kathmandu': function (t) {
    return t < Date.UTC(1985, 11, 31, 18, 30) ? 5.5 : 5.75;
  },
  /* India: +5:30, but +6:30 through the war years */
  'Asia/Kolkata': function (t) {
    if (t >= Date.UTC(1942, 4, 1) && t < Date.UTC(1945, 9, 15)) return 6.5;
    return 5.5;
  },
  /* New York: -5, -4 while summer time is in force.  The mock
     uses the post-2007 rule, which covers the dates asserted. */
  'America/New_York': function (t) {
    var d = new Date(t);
    var y = d.getUTCFullYear();
    var marchStart = nthWeekday(y, 2, 0, 2);        /* 2nd Sunday in March */
    var novStart   = nthWeekday(y, 10, 0, 1);       /* 1st Sunday in Nov   */
    var dstFrom = Date.UTC(y, 2, marchStart, 7);
    var dstTo   = Date.UTC(y, 10, novStart, 6);
    return (t >= dstFrom && t < dstTo) ? -4 : -5;
  },
  'UTC': function () { return 0; }
};

function nthWeekday(year, month, weekday, n) {
  var first = new Date(Date.UTC(year, month, 1)).getUTCDay();
  var day = 1 + ((weekday - first + 7) % 7) + (n - 1) * 7;
  return day;
}

window.Intl = {
  DateTimeFormat: function (locale, opts) {
    var zone = opts.timeZone;
    return {
      formatToParts: function (date) {
        var rule = ZONES[zone];
        if (!rule) { throw new Error('unknown zone'); }
        var off = rule(date.getTime());
        var wall = new Date(date.getTime() + off * 3600000);
        function p2(n) { return (n < 10 ? '0' : '') + n; }
        return [
          { type: 'year',   value: String(wall.getUTCFullYear()) },
          { type: 'month',  value: p2(wall.getUTCMonth() + 1) },
          { type: 'day',    value: p2(wall.getUTCDate()) },
          { type: 'hour',   value: p2(wall.getUTCHours()) },
          { type: 'minute', value: p2(wall.getUTCMinutes()) },
          { type: 'second', value: p2(wall.getUTCSeconds()) }
        ];
      }
    };
  }
};

/* geo.js wants a document to attach to; only the pure helpers
   are exercised here, so a stub is enough to let it load. */
window.document = {
  addEventListener: function () {},
  querySelectorAll: function () { return []; }
};
load('js/geo.js');
var Geo = window.Geo;

head('A zone offset is read at the right instant');
ok('Kathmandu today is +5:45',
   Geo.zoneOffsetAt('Asia/Kathmandu', new Date(Date.UTC(2026, 0, 1))) === 5.75, '');
ok('Kathmandu in 1980 was +5:30',
   Geo.zoneOffsetAt('Asia/Kathmandu', new Date(Date.UTC(1980, 0, 1))) === 5.5, '');

head('A wall-clock birth time resolves to the offset then in force');
function off(zone, y, m, d, hh, mm) { return Geo.offsetForLocalTime(zone, y, m, d, hh, mm); }

ok('Kathmandu, 15 June 1990, 10:00  ->  +5:45', off('Asia/Kathmandu', 1990, 6, 15, 10, 0) === 5.75,
   'got ' + off('Asia/Kathmandu', 1990, 6, 15, 10, 0));
ok('Kathmandu, 15 June 1980, 10:00  ->  +5:30', off('Asia/Kathmandu', 1980, 6, 15, 10, 0) === 5.5,
   'got ' + off('Asia/Kathmandu', 1980, 6, 15, 10, 0));
ok('Kathmandu, 1 Jan 1986, 06:00    ->  +5:45 (the day of the change)',
   off('Asia/Kathmandu', 1986, 1, 1, 6, 0) === 5.75,
   'got ' + off('Asia/Kathmandu', 1986, 1, 1, 6, 0));
ok('Kolkata, 10 Aug 1943, 04:00     ->  +6:30 (wartime)',
   off('Asia/Kolkata', 1943, 8, 10, 4, 0) === 6.5,
   'got ' + off('Asia/Kolkata', 1943, 8, 10, 4, 0));
ok('Kolkata, 10 Aug 1950, 04:00     ->  +5:30',
   off('Asia/Kolkata', 1950, 8, 10, 4, 0) === 5.5,
   'got ' + off('Asia/Kolkata', 1950, 8, 10, 4, 0));

head('Daylight saving, which is where a plain offset goes wrong');
ok('New York, 4 July 2000, 12:00    ->  -4', off('America/New_York', 2000, 7, 4, 12, 0) === -4,
   'got ' + off('America/New_York', 2000, 7, 4, 12, 0));
ok('New York, 4 January 2000, 12:00 ->  -5', off('America/New_York', 2000, 1, 4, 12, 0) === -5,
   'got ' + off('America/New_York', 2000, 1, 4, 12, 0));
ok('New York, 1 August 2015, 03:00  ->  -4', off('America/New_York', 2015, 8, 1, 3, 0) === -4,
   'got ' + off('America/New_York', 2015, 8, 1, 3, 0));

head('An hour of this is a quarter of a sign on the lagna');
/* the point of the whole exercise, stated as a number */
var drift = Math.abs(off('America/New_York', 2000, 7, 4, 12, 0) -
                     off('America/New_York', 2000, 1, 4, 12, 0));
ok('summer and winter differ by an hour', drift === 1, drift + ' hour');
console.log('        an hour of error moves the ascendant about 15 degrees,');
console.log('        which is half a sign -- often a different lagna entirely.');

head('Unknown zones fail softly rather than throwing');
ok('an unknown zone returns null', Geo.zoneOffsetAt('Mars/Olympus', new Date()) === null, '');
ok('and so does resolving against one', off('Mars/Olympus', 2000, 1, 1, 0, 0) === null, '');
ok('no zone at all returns null', Geo.offsetForLocalTime(null, 2000, 1, 1, 0, 0) === null, '');

head('The offset label reads the way a person writes it');
ok('+5:45',  Geo.offsetLabel(5.75) === 'UTC+05:45', Geo.offsetLabel(5.75));
ok('+5:30',  Geo.offsetLabel(5.5) === 'UTC+05:30', Geo.offsetLabel(5.5));
ok('zero',   Geo.offsetLabel(0) === 'UTC+00:00', Geo.offsetLabel(0));
ok('minus',  Geo.offsetLabel(-4) === 'UTC\u221204:00', Geo.offsetLabel(-4));
ok('minus a half', Geo.offsetLabel(-3.5) === 'UTC\u221203:30', Geo.offsetLabel(-3.5));

head('The Nepal list still answers on its own');
load('js/nepali.js');
var m = Geo.localMatches('kath');
ok('"kath" finds Kathmandu', m.length > 0 && m[0].en.indexOf('Kathmandu') === 0,
   m.length + ' matches, first ' + (m[0] ? m[0].en : '-'));
ok('it carries coordinates and an offset',
   m[0].lat > 27 && m[0].lat < 28 && m[0].tz === 5.75, '');
ok('Devanagari matches too', Geo.localMatches('\u092a\u094b\u0916\u0930').length > 0, '');
ok('nonsense matches nothing', Geo.localMatches('zzzzzz').length === 0, '');
ok('at most six are offered', Geo.localMatches('a').length <= 6,
   Geo.localMatches('a').length + '');
