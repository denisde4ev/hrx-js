#!/usr/bin/env node

/** @constant */
const fs = require('fs'), path = require('path');

/** @constant */
var [nodepath, $0, ...args] = process.argv;
const $0_base = path.basename($0);

var 
	stdout    = (...strs) => strs.forEach(str => process.stdout.write(str + '\n')),
	stderr    = (...strs) => strs.forEach(str => process.stderr.write(str + '\n')),
	noop      = ()  => {},
	freezer   = o   => Object.freeze(Object.seal(o)),
	exit      = code => { throw process.exit(code); },
_;

if (args.length === 0) {
	stderr('check --help for usage');
	exit(2);
}

if (args[0] === '--help') {
	stdout(
		`Usage: ${$0_base} <action> [options] [-f FILE|-]`,
		``,
		`Actions: -c (create), -l (list), -x (extract)`,
		``,
		`Options:`,
		`  -f <file|->     file to process (default: -) can be specified multiple times`,
		`  -b <boundary>   (default: <==>)`,
		`  -v              verbose`,
	);
	exit(0);
}

/**
 * @typedef {Object} Options
 * @property {string} boundary - boundary string to use as file delimiter
 * @property {string} action - action to perform: 'c' (create), 'l' (list), 'x' (extract)
 * @property {boolean} verbose - enable verbose output
 * @property {string[]} files - list of files/targets to process
 */

/** @type {Options} */
var _o = {
	//action:   , // c | l | x
	verbose:  false, 
	files:    [],
	boundary: '<==>',
};

/**
 * @class Getopts
 * @description Simple implementation of POSIX-style getopt.
 */
// not tested how well it compares to real getopt
class Getopts {
	/**
	 * @param {string} optstring - POSIX-style option string
	 * @param {string[]} args - array of arguments to parse
	 */
	constructor(optstring, args = process.argv.slice(2)) {
		/** @type {string} */
		this.optstring = optstring;

		/** @type {string[]} */
		this.argsString = args;

		this._arg = null;


		/** @private */
		/** @type {number} */
		this._subind = 1;


		// exposed results:

		/** @type {number} */
		this.optind = 0;

		/** @type {string|void} */
		this.optarg = void 0;
	}

	// note: we start iterating form current, and at the end call next `for (let c = _getCurrentArg(); c ; c = _getNextArg(); )`

	/* returns string or undefined if we are after end, NOTE: no check if at end, leave it to native undefined */
	_getNextArg() {
		this.optind++;
		this._subind = void 0;
		//this._subind = 1;
		if (!this._isNotEnded) {
			this._arg = null;
			//this._subind = NaN;
			return null;
		}
		let arg = this.argsString[this.optind];
		this._arg = arg;
		return arg;
	}


	_isNotEnded() {
		// check if all good
		return this.optind < this.args.length;
	}

	// arg string
	// returns boolean
	static _isOption(arg) {
		return arg[0] === '-' && 2 <= arg.length;
	}


	_getNextChar() {
		return this._arg[this._subind];
	}
	_getCurrentChar() {
		return this._char
	}


	// getNextChar:
	/**
	 * Get next option: returns option char, ':' for missing argument, '?' for unknown option, or null for end of options
	 * @returns {string|null}
	 */
	*[Symbol.iterator]() {


		while (true) {
			this.argsString[this.optind];
			;arg[0] === '-' && 2 <= arg.length;

			this.optind++;
		}


		for (let arg = ; arg ;arg = this._getNextArg()) {
			if (!this.constructor._isOption(arg)) return null;
			if (arg === '--') { this.optind++; return null; }

			;
		}

		let char = arg[this._subind];
		let p = this.optstring.indexOf(char);

		if (p === -1 || char === ':') {
			this._consumeSub();
			return '?';
		}

		if (this.optstring[p + 1] === ':') {
			// requires argument
			if (this._subind + 1 < arg.length) {
				this.optarg = arg.substring(this._subind + 1);
				this.optind++;
				this._subind = 1;
			} else {
				this.optind++;
				this._subind = 1;
				if (this.optind < this.args.length) {
					this.optarg = this.args[this.optind];
					this.optind++;
				} else {
					this.optarg = void 0;
					return (this.optstring[0] === ':') ? ':' : '?';
				}
			}
		} else {
			// flag
			this._consumeSub();
		}
		return char;
	}

	*[Symbol.iterator]() {
		let opt;
		while ((opt = this.next())) {
			yield opt;
		}

		return opt;
	}

	/**
	 * Consume sub-option
	 * @private
	 */
	_consumeSub() {
		this._subind++;
		if (this.args[this.optind].length <= this._subind) { // if we are after end
			this.optind++;
			this._subind = 1;
		}
	}
}

// first arg is always option (action) tar command style:
if (args[0] && !args[0].startsWith('-')) args[0] = '-'+args[0];

let action = [];
var g = new Getopts(":cxlvb:f:", args);
for (let opt of g) {
	switch (opt) {
		case 'c': action.push('c'); break;
		case 'l': action.push('l'); break;
		case 'x': action.push('x'); break;
		case 'b': _o.boundary = g.optarg; break;
		case 'v': _o.verbose = true; break;
		case 'f': _o.files.push(g.optarg); break;
		case '?': stderr(`unknown option: -${args[g.optind-1][g._subind-1]}`); exit(2);
		case ':': stderr(`missing argument for: -${args[g.optind-1][g._subind-1]}`); exit(2);
	}
}
args = args.slice(g.optind);

if (1 === action.length) {
	_o.action = action[0];
} else if (0 === action.length) {
	stderr('E: missing action: -c (create), -l (list) or -x (extract)');
	exit(2);
} else if (1 < action.length) {
	stderr('E: only one action allowed');
	exit(2);
} else {
	exit(4);
}

if (0 === _o.files.length) {
	_o.files.push('-');
}

const o = freezer(_o);
// parsing arguments done




// if you need to detect EOFNL, `readline` wont help
class StreamLines {
	constructor(stream) {
		this.stream = stream; // in the most cases it's process.stdin

		this._createNextPromise();
		this.buffer = [];

		this.init();
	}

	init() {
		this._streamEvents = {};
		this.stream.on('data', this._streamEvents.data = (chunk) => {
			console.log('NODE INTERNAL data', chunk);
			this.onChunk(chunk);
		});

		this.stream.on('end', this._streamEvents.end = () => {
			console.log('NODE INTERNAL end');
			//this.onEnd();
		});
	}

	destructor(destroyStream = true) {
		if (destroyStream) this.stream.destroy();

		const {end,data} = this._streamEvents;
		this.stream.off('data', data);
		this.stream.off('end', end);
	}

	onChunk(chunk) {
		let idx = chunk.indexOf('\n');
		if (typeof chunk !== 'string') {
			console.error('chunk is not string');
			chunk = chunk.toString();
		}
		if (idx !== -1) { // if we found newline
			let line = this.buffer.join('') + chunk.substring(0, idx+1); // then line is buffer + chunk including newline
			this.buffer = [chunk.substring(idx + 1)]; // and buffer is chunk after newline
			this.flushPromise(line);
		} else {
			this.buffer.push(chunk); // otherwise we just add chunk to buffer
		}
	}

	onEnd() {
		this.flushPromise(this.buffer.join(''), true);

		this.destructor(false);
	}

	flushPromise(line = this.buffer.join(''), isEnd = false) {
		let resolve = this._resolveNextLine;
		if (isEnd) {
			this.promiseNextLine = Promise.reject('end of stream');
			this._rejectNextLine = null;
			this._resolveNextLine = null;
			this.buffer = null;
		} else {
			this._createNextPromise();
			this.buffer = [];
		}

		resolve(line);
	}

	async *[Symbol.asyncIterator]() {
		for (let line; line = await this.nextPromise(); ) { // note: line='' when done with EOFNL
			yield line;
			if (!this.promiseNextLine) break;
		}
	}

	_createNextPromise() {
		this.promiseNextLine = new Promise((resolve, reject) => {
			this._resolveNextLine = resolve;
			this._rejectNextLine = reject;
		});
	}

	nextPromise() {
		return this.promiseNextLine;
	}

	static fromFile(path) {
		return new StreamLines(fs.createReadStream(path));
	}
};




void async function () {

	for (let file of _o.files) {



		var lines;
		if (file === '-') {
			//process.stdin.setRawMode(true);
			//process.stdin.resume();

			stdout(`==prepare== stream: ${file}`);
			process.stdin.setEncoding('utf8');
			process.stdin.resume();
			lines = new StreamLines(process.stdin);
			process.stdin.resume();
		} else {
			stdout(`==prepare== file: ${file}`);
			lines = StreamLines.fromFile(file);
		}

		await (async function () {
			stdout(`==start==: ${file}`);

			for await (var line of lines) {
				stdout(`line: '${line}'`);
				if (line[line.length - 1] !== '\n') {
					stdout(`==EOFNL==: ${file}`);
				}
			}

			stdout(`line after end: '${line}'`);

			stdout(`==end==: ${file}`);
		})();

	}

}();


console.log('end of script file');


if (false) {



exit(0);
exit(0);
exit(0);
exit(0);
exit(0);
throw 4;

class ArchiveManager {
	// (ok, bugs:eof-nl,mparents     )	c	Create
	constructor(options) {
		Object.assign(this, options);
		// (consider) async reading/writing
	}

	create() {
		for (let f of this.files) {
			try {
				let fd = (f === '-') ? 0 : fs.openSync(f, 'r');
				let content = fs.readFileSync(fd);
				if (fd !== 0) fs.closeSync(fd);

				process.stdout.write(`${this.boundary} ${f === '-' ? 'stdin' : f}\n`);
				process.stdout.write(content);
				
				// ensure eof newline
				if (content[content.length - 1] !== 10) { // 10 == \n
					process.stdout.write('\n');
				}
			} catch (e) {
				stderr(`failed: ${f}: ${e.message}`);
			}
		}
	}

	// (soon) list() { ... }
	// (soon) extract() { ... }
}

var manager = new ArchiveManager(o);
if (o.action === 'c') manager.create();
// (soon) if (o.action === 'l') manager.list();
// (soon) if (o.action === 'x') manager.extract();

// (todo) recursive directories
// (todo) support stdin for file content if filename is '-'



}
