// Pure logic: one line in, one result object out. No DOM here.
const TABLES = typeof require === "function" ? require("./data.js") : {STATES, TYPES};

function checkNumber(raw, thisYear = new Date().getFullYear()) {
  const id = raw.trim().toUpperCase();
  const r = {id, valid:false, entity:"Unknown", errors:[]};

  if (/^[A-Z]{3}-?\d{4}$/.test(id)) {
    r.entity = "LLP";
    if (!id.includes("-")) r.errors.push("Add a hyphen after the 3 letters, like AAA-1234.");
    r.valid = !r.errors.length;
    return r;
  }
  if (id.length !== 21) {
    r.errors.push(`Has ${id.length} characters. A CIN has 21, and an LLPIN looks like AAA-1234.`);
    return r;
  }
  r.entity = "Company";
  const part = (from, to, pattern, message) => {
    const value = id.slice(from, to);
    const where = from + 1 === to ? `Character ${to}` : `Characters ${from + 1} to ${to}`;
    if (!pattern.test(value)) r.errors.push(`${where} ("${value}"): ${message}.`);
    return pattern.test(value) ? value : null;
  };
  const listing = part(0, 1, /^[LU]$/, "must be L or U");
  const industry = part(1, 6, /^\d{5}$/, "industry code must be 5 digits");
  const state = part(6, 8, /^[A-Z]{2}$/, "state code must be 2 letters");
  const year = part(8, 12, /^\d{4}$/, "year must be 4 digits");
  const type = part(12, 15, /^[A-Z]{3}$/, "company type must be 3 letters");
  const reg = part(15, 21, /^\d{6}$/, "registration number must be 6 digits");

  if (state && !TABLES.STATES[state]) r.errors.push(`Characters 7 to 8: "${state}" is not a known state code.`);
  if (year && (+year < 1850 || +year > thisYear)) r.errors.push(`Characters 9 to 12: ${year} is not a possible year of incorporation.`);
  if (type && !TABLES.TYPES[type]) r.errors.push(`Characters 13 to 15: "${type}" is not a known company type.`);

  Object.assign(r, {
    listing: listing && (listing === "L" ? "Listed" : "Unlisted"),
    state: TABLES.STATES[state], year, type: TABLES.TYPES[type], industry, reg,
    valid: !r.errors.length
  });
  return r;
}

const checkList = text => text.split(/\r?\n/).filter(l => l.trim()).map(l => checkNumber(l));
if (typeof module !== "undefined") module.exports = {checkNumber, checkList};
