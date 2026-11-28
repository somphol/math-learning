#!/usr/bin/env node
// Validates topics data against the rules in README.md.
// Usage: node scripts/validate.mjs [file ...]   (default: topics.json)
// Zero dependencies. Exit code 1 on any error.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const files = process.argv.slice(2);
const targets = files.length ? files : ["topics.json"];
const errors = [];
const warnings = [];

const isStr = (v) => typeof v === "string" && v.trim().length > 0;
const isNum = (v) => typeof v === "number" && Number.isFinite(v);

function checkTopic(t, where) {
  const at = (field) => `${where}: ${field}`;
  for (const f of ["id", "topic", "gap", "our_angle", "prereqs"]) {
    if (!isStr(t[f])) errors.push(`${at(f)} missing or empty`);
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.id || "")) errors.push(`${at("id")} must be kebab-case: ${t.id}`);
  if (!Array.isArray(t.candidates) || t.candidates.length < 1) {
    errors.push(`${at("candidates")} must be a non-empty array`);
    return;
  }
  if (t.candidates.length > 40) warnings.push(`${at("candidates")} has ${t.candidates.length}; that is a lot for one topic - consider splitting`);

  t.candidates.forEach((c, i) => {
    const cat = `${where}.candidates[${i}]`;
    for (const f of ["channel", "title", "approach", "why", "misses"]) {
      if (!isStr(c[f])) errors.push(`${cat}: ${f} missing or empty`);
    }
    // A candidate with no link cannot be watched, so it is not a candidate.
    if (!isStr(c.url)) errors.push(`${cat}: url missing — a listed video must link to its own page`);
    else if (!/^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(c.url)) {
      errors.push(`${cat}: url is not a YouTube link: ${c.url}`);
    }
    // The honesty rule: a number only with the date it was read.
    if (c.views != null) {
      if (!isNum(c.views) || c.views < 0) errors.push(`${cat}: views must be a non-negative number or null`);
      if (!isStr(c.views_on) || !/^\d{4}-\d{2}-\d{2}$/.test(c.views_on)) {
        errors.push(`${cat}: views present without a views_on date (YYYY-MM-DD)`);
      } else {
        const d = new Date(c.views_on + "T00:00:00Z");
        if (Number.isNaN(d.getTime())) errors.push(`${cat}: views_on is not a real date`);
        if (d > new Date()) errors.push(`${cat}: views_on is in the future`);
      }
    } else if (c.views_on != null) {
      warnings.push(`${cat}: views_on set with views null — drop the date`);
    }
    if (c.mins != null && (!isNum(c.mins) || c.mins <= 0)) errors.push(`${cat}: mins must be a positive number or null`);
  });
}

const seenIds = new Map();
const seenUrls = new Map();
const gaps = new Map();

for (const file of targets) {
  const path = resolve(file);
  let data;
  try {
    data = JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    errors.push(`${file}: cannot read or parse — ${e.message}`);
    continue;
  }
  const list = Array.isArray(data) ? data : data.topics;
  if (!Array.isArray(list)) {
    errors.push(`${file}: expected an array, or an object with a topics array`);
    continue;
  }
  if (data.sample) warnings.push(`${file}: this is the sample dataset used by the site fallback`);

  list.forEach((t, i) => {
    const where = `${file}[${i}] ${t?.id ?? "?"}`;
    checkTopic(t, where);
    if (t?.id) {
      if (seenIds.has(t.id)) errors.push(`${where}: duplicate id also in ${seenIds.get(t.id)}`);
      else seenIds.set(t.id, file);
    }
    if (isStr(t?.gap)) {
      const norm = t.gap.trim().toLowerCase();
      if (gaps.has(norm)) warnings.push(`${where}: gap sentence repeats ${gaps.get(norm)} — one of them is wrong`);
      else gaps.set(norm, where);
    }
    for (const c of t?.candidates ?? []) {
      if (!c?.url) continue;
      if (seenUrls.has(c.url)) warnings.push(`${where}: same video also listed in ${seenUrls.get(c.url)}`);
      else seenUrls.set(c.url, where);
    }
  });
}

const topics = [...seenIds.keys()].length;
const videos = seenUrls.size;

for (const w of warnings) console.log(`warn  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
console.log(`\n${errors.length ? "FAIL" : "PASS"} — ${topics} topics, ${videos} distinct videos, ${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
