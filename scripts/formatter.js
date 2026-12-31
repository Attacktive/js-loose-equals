/* exported format */

/**
 * Identity-dependent examples refer to the original binding instead of creating a different value.
 */
function format(input, depth = 0) {
	const expression = formatValue(input);
	if (depth === 0) {
		return expression;
	}

	return `${'Object('.repeat(depth)}${expression}${')'.repeat(depth)}`;
}

function formatValue(input) {
	switch (typeof input) {
		case 'bigint':
			return `${input}n`;
		case 'symbol':
		case 'function':
			return 'x';
		case 'string':
			return JSON.stringify(input);
		case 'object':
			return formatObject(input);
		default:
			if (Object.is(input, -0)) {
				return '-0';
			}

			return String(input);
	}
}

function formatObject(input) {
	if (input instanceof Symbol) {
		return 'x';
	}

	if (input instanceof String) {
		return `new String(${JSON.stringify(input.valueOf())})`;
	}

	if (input instanceof Date) {
		return `new Date(${Date.prototype.getTime.call(input)})`;
	}

	return JSON.stringify(input);
}
