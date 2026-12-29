const test = require("node:test"), assert = require("node:assert");
const {checkNumber, checkList} = require("../js/cin.js");

test("valid listed company", () => {
  const r = checkNumber(" l17110mh1973plc019786 ");
  assert.ok(r.valid); assert.equal(r.state, "Maharashtra"); assert.equal(r.listing, "Listed");
});
test("LLPIN with and without hyphen", () => {
  assert.ok(checkNumber("AAA-1234").valid);
  assert.ok(!checkNumber("AAA1234").valid);
});
test("bad state and future year are both reported", () => assert.equal(checkNumber("U12345XX2030PTC000001", 2026).errors.length, 2));
test("wrong length", () => assert.match(checkNumber("L123").errors[0], /4 characters/));
test("blank lines skipped", () => assert.equal(checkList("\n\nAAA-1234\n  \n").length, 1));
