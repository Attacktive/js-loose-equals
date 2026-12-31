document.addEventListener('DOMContentLoaded', onBodyLoad);

const input = document.querySelector('#input');
const xEvaluatedTo = document.querySelector('#x-evaluated-to');
const output = document.querySelector('#output');
const runButton = document.querySelector('#run');

runButton.addEventListener('click', run);
runButton.addEventListener(
	'keydown',
	(event) => {
		if (event.repeat && event.key === 'Enter') {
			event.preventDefault();
		}
	}
);

function onBodyLoad() {
	const footer = document.querySelector('#user-agent');
	footer.textContent = window.navigator.userAgent;

	input.addEventListener('input', onInput);
	input.addEventListener(
		'keydown',
		(event) => {
			if (event.ctrlKey && event.code === 'Enter') {
				event.preventDefault();

				if (!event.repeat && !runButton.disabled) {
					run();
				}
			}
		}
	);

	onInput();
}

function onInput() {
	runButton.disabled = !input.value.trim();
	xEvaluatedTo.textContent = 'Not evaluated';
	output.textContent = '';
	output.classList.remove('success', 'error');
}

function describeObject(value, source) {
	try {
		if (Object.getPrototypeOf(value) === Date.prototype && Reflect.ownKeys(value).length === 0) {
			return `const x = ${format(value)};`;
		}
	} catch (error) {
		// A proxy can look like a plain Date but lack the internal timestamp required by getTime.
		if (!(error instanceof TypeError)) {
			throw error;
		}
	}

	return `const x = (${source}\n);`;
}

function describeInput(value, source) {
	if (typeof value === 'symbol') {
		return `x: ${String(value)}`;
	}

	if (typeof value === 'function') {
		return 'x: function';
	}

	// Arbitrary objects can lose properties or invoke user code during JSON serialization.
	if (value !== null && typeof value === 'object') {
		return describeObject(value, source);
	}

	return `const x = ${format(value)};`;
}

function describeError(error) {
	try {
		return String(error);
	} catch {
		return 'The expression threw a value that cannot be displayed.';
	}
}

function run() {
	const source = input.value.replace(/;\s*$/, '');

	try {
		// Indirect eval keeps the result handler's local bindings out of the expression's scope.
		const x = eval?.(`(${source}\n)`);
		const { isInfinite, examples } = giveExamples(x);
		xEvaluatedTo.textContent = describeInput(x, source);
		output.classList.remove('error');
		output.classList.toggle('success', examples.length > 0);

		if (examples.length === 0) {
			output.textContent = 'No loosely equal examples found.';

			return;
		}

		const comparisons = examples.map(({ value, depth }) => `x == ${format(value, depth)}`);
		if (isInfinite) {
			comparisons.push('…');
		}

		output.textContent = comparisons.join('\n');
	} catch (error) {
		xEvaluatedTo.textContent = 'Evaluation failed';
		output.textContent = describeError(error);
		output.classList.add('error');
		output.classList.remove('success');
	}
}
