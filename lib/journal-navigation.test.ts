import assert from "node:assert/strict";
import { test } from "node:test";
import { latestPublished, postsByChapter } from "./journal-navigation.ts";

const post = (date: string, publishedAt = date + "T08:00:00Z") => ({ date, publishedAt });
const chapters = [
  { id: "osaka", date: "2027-04-05" },
  { id: "kyoto", date: "2027-04-06" },
  { id: "nara", date: "2027-04-09" },
];

test("latest means publication date, not the date of the photo outing", () => {
  const oldTripDay = post("2027-04-05", "2027-04-11T08:00:00Z");
  assert.equal(latestPublished([post("2027-04-09"), oldTripDay]), oldTripDay);
  assert.equal(latestPublished([]), undefined);
});

test("groups every post in a multi-day chapter and excludes pre- and post-trip posts", () => {
  const kyoto = [post("2027-04-06"), post("2027-04-07"), post("2027-04-08"), post("2027-04-08")];
  const nara = post("2027-04-09");
  const groups = postsByChapter(chapters, [post("2027-04-04"), ...kyoto, nara, post("2027-04-10")]);
  assert.deepEqual([...groups.entries()], [["kyoto", kyoto], ["nara", [nara]]]);
  assert.deepEqual([...postsByChapter([], kyoto)], []);
});
