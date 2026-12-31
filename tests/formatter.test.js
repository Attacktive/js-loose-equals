const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// formatter.js is a plain browser script without exports; direct eval brings its declarations into scope
eval(fs.readFileSync(path.join(__dirname, '../scripts/formatter.js'), 'utf-8'));

test(
	'dates retain their timestamp inside a wrapped expression',
	() => {
		const date = Object.assign(new Date(0), { getTime: null });
		const rendered = format(date, 1);

		assert.equal(eval(rendered).getTime(), 0);
		assert.ok(!rendered.includes(';'));
	}
);

test(
	'BigInts retain their type and precision',
	() => {
		for (const value of [42n, -9007199254740993n]) {
			assert.equal(eval(format(value)), value);
		}
	}
);

test(
	'strings and boxed strings preserve quotes, backslashes and line breaks',
	() => {
		const value = 'a"\\\nb';

		assert.equal(eval(format(value)), value);
		assert.equal(eval(format(Object(value), 2)).valueOf(), value);
	}
);

test(
	'format leaves primitives untouched by semicolons',
	() => {
		assert.equal(format('abc'), '"abc"');
		assert.equal(format(42), '42');
	}
);
