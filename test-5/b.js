#!/usr/bin/env node





// TODOs:
/*

https://github.com/google/hrx/blob/master/example/invalid/duplicates.hrx//*
meh, if you really wan to, I won't stop you [rejected]
BUT: TODO: add option to append more content to duplicated file


https://github.com/google/hrx/blob/master/example/invalid/invalid-boundaries.hrx
TODO: add noncritical error warning for arguments parsing if boundary doesn't match /<=+>/
TODO: also add digit boundary to stringtranslating

https://github.com/google/hrx/blob/master/example/invalid/invalid-boundaries.hrx//none.hrx: A HRX file must begin with a boundary.
ok, but just a noncritical error warning


https://github.com/google/hrx/blob/master/example/invalid/multi-comment.hrx:2: A comment can't be followed by another comment.
what?! [rejected]



----------
https://github.com/google/hrx/blob/master/example/invalid/invalid-paths.hrx:

//initial-slash.hrx: <======> /file
OK

//backslash.hrx:                      <======> dir\file
why? [rejected]

//colon.hrx:                          <======> C:/file
why? [partial reject]{exept if on that platform, TODO:!!!! test on windows}
who says so? never heard of her! whoever wants to test on windows can test on windows



//double-slash.hrx:                   <======> dir//file
//final-slash.hrx:                    <======> dir//
no. [reject]

//no-space-before-path.hrx:           <======>file
um, I'll allow it. [rejected]

//single-dot-component.hrx:           <======> dir/./file


//single-dot.hrx:                     <======> .
//double-dot.hrx:                     <======> ..
ok, TODO: FIXME
lol: `Error: EISDIR: illegal operation on a directory, open '.'`

//double-dot-component.hrx:           <======> dir/../file
why, no really? [reject]


//invalid-ascii.hrx | bat -A:         <======>·"␡"
TODO: I'll consider


todo: add option --force to work the way I expect, not as official HRX's limits
*/





/** @constant */
const fs = require('fs'), path = require('path');

/** @constant */
var [nodepath, $0, ...args] = process.argv;
const $0_base = path.basename($0);

var 
	stdout    = (...strs) => process.stdout.write(!strs ? '\n' : strs.join('\n') + '\n'),
	stderr    = (...strs) => process.stderr.write(!strs ? '\n' : strs.join('\n') + '\n'),
	stdoutRaw = (...strs) => process.stdout.write(!strs ? ''   : strs.join('\n')),
	stderrRaw = (...strs) => process.stderr.write(!strs ? ''   : strs.join('\n')),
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
		`Actions: -c (create), -t (test), -x (extract)`,
		``,
		`Options:`,
		`  -f <file|->     file to process (default: -) can be specified multiple times`,
		`  -b <boundary>   (default: <===>)`,
		`  -v              verbose (can be specified multiple times, -vvv max)`,
		``,
		`Log Prefixes:`,
		`  E: error`,
		`  W: warning`,
		`  L: log`,
		`  C: comment (from hrx when 1<=options.verbose )`,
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
	//action:   , // c | t | x
	verbose:  0, 
	files:    [],
	boundary: '<===>',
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
		if (optstring[0] === ':') {
			this.opterr = false;
			this.optstring = optstring.substring(1);
		} else {
			this.opterr = true;
			this.optstring = optstring;
		}

		/** @type {string[]} */
		this.args = args;


		this.reset();
	}


	/** @private */
	_incrementSubind() {
		this._subind++;
		if (!(this._subind < this.args[this.optind].length)) { // if we are after end of current arg
			this.optind++;
			this._subind = 1;
		}
	}

	/**
	 * Get next option: returns option char, ':' for missing argument, '?' for unknown option, or null for end of options
	 * @returns {string|null}
	 */
	next() {
		this.optarg = void 0;

		if (this.args.length <= this.optind) return null; // if we are over args
		const arg = this.args[this.optind];
		if (!( !arg || arg[0] !== '-' || 2 <= arg.length )) return null; // if not (a option)
		if (arg === '--') { this.optind++; return null; } // if end of option

		const char = arg[this._subind];
		if (char === ':') {
			this._incrementSubind();
			this.optarg = null; // NOTE: as in original getopts
			if (this.opterr) stderr(`illegal option -- ${char}`);
			return '?';
		}

		let p = this.optstring.indexOf(char);
		if (p === -1) {
			this._incrementSubind();
			this.optarg = char;
			if (this.opterr) stderr(`illegal option -- ${char}`);
			return '?';
		}


		if (this.optstring[p + 1] !== ':') { // if option requires argument
			// flag
			this._incrementSubind();
		} else {
			// requires argument
			if (this._subind + 1 < arg.length) { // if there is chars after `subind`
				this.optarg = arg.substring(this._subind + 1);
				this.optind++; // go to next arg
				this._subind = 1;
			} else {
				this.optind++; // go to next arg
				this._subind = 1;
				if (this.optind < this.args.length) { // if there is more arguments
					this.optarg = this.args[this.optind];
					this.optind++;
				} else { // when no more args, but it requires arg:
					this.optarg = void 0;
					if (this.opterr) {
						// stderr(`missing argument for: -${char}`);
						stderr(`option requires an argument -- ${char}`);
						return '?';
					} else {
						return ':';
					}
				}
			}
		}

		return char;
	}

	reset() {
		/** @private */
		/** @type {number} */
		this._subind = 1;


		// exposed results:

		/** @type {number} */
		this.optind = 0;
		/** @type {string|void} */
		this.optarg = void 0;
	}


	*[Symbol.iterator]() {
		this.reset();

		let opt;
		while ((opt = this.next())) {
			yield opt;
		}
	}

}

// first arg is always option (action) tar command style:
if (args[0] && !args[0].startsWith('-')) args[0] = '-'+args[0];

let setOptAction = opt => {
	if (_o.action) {
		stderr('E: only one action allowed');
		throw exit(2);
	}
	_o.action = opt;
}

var g = new Getopts("ctxb:f:v", args);
for (let opt of g) {
	switch (opt) {

		// option flags - actions:
		case 'c': setOptAction('c'); break;
		case 't': setOptAction('t'); break;
		case 'x': setOptAction('x'); break;

		// option arguments:
		case 'b': _o.boundary = g.optarg; break;
		case 'f': _o.files.push(g.optarg); break;

		// option flags:
		case 'v': _o.verbose += 1; break;

		// case '?': exit(2);
		default: exit(2);

		//case '?': stderr(`unknown option: -${g.optarg}`); exit(2);
		//case ':': stderr(`missing argument for: -${g.optarg}`); exit(2);
	}
}
args = args.slice(g.optind);


if (!_o.action) {
	stderr('E: missing action: -c (create), -t (test) or -x (extract)');
	exit(2);
}

if (0 === _o.files.length) {
	_o.files.push('-');
}


const o = freezer(_o);


// parsing arguments done




class ErrorExtended extends Error {
	constructor(message, details) {
		super(message);
		this.details = details;
	}
}





// if you need to detect EOFNL, `readline` wont help
class StreamLines {
	constructor(stream) {
		this.stream = stream; // in the most cases it's process.stdin

		this._queue = [];   // lines ready to be consumed
		this._resolve = null; // pending .next() resolver, if iterator is waiting
		this.buffer = [];

		this.init();
	}

	init() {
		this._streamEvents = {};
		this.stream.on('data', this._streamEvents.data = (chunk) => {
			// sometimes chunk is Uint8Array
			//console.log('NODE INTERNAL data', chunk);
			if (typeof chunk !== 'string') {
				console.error('chunk is not string!')
				throw chunk;
				//chunk = chunk.toString();
			}
			this.onChunk(chunk);
		});

		this.stream.on('end', this._streamEvents.end = () => {
			//console.log('NODE INTERNAL end');
			this.onEnd();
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
		if (idx !== -1) { // if we found newline
			let line = this.buffer.join('') + chunk.substring(0, idx+1); // then line is buffer + chunk including newline
			this.buffer = [];
			this.pushLine(line);
			this.onChunk(chunk.substring(idx + 1)); // handle rest of chunk (may contain more newlines)
		} else {
			this.buffer.push(chunk); // otherwise we just add chunk to buffer
		}
	}

	onEnd() {
		let buffer = this.buffer;
		this.buffer = null;
		this.pushLine(buffer.join(''), true);

		this.destructor(false);
	}

	pushLine(line = this.buffer.join(''), isEnd = false) {
		if (this._resolve) { this._resolve(line); this._resolve = null; }
		else this._queue.push(line);
		if (isEnd) { // signal end after the last line
			if (this._resolve) { this._resolve(void 0); this._resolve = null; }
			else this._queue.push(void 0);
		}
	}

	async *[Symbol.asyncIterator]() {
		this[Symbol.asyncIterator] = () => { throw new Error('only one iteration allowed'); };

		let item;
		while (true) {
			item =
				this._queue.length
				? this._queue.shift()
				: await new Promise(r => { this._resolve = r; })
			;
			if (item == null) break;
			yield item;
		}
	}

	// static fromFile(path) {
	// 	return new StreamLines();
	// }
};




const hrx = function() {
	class Extractor {
		constructor(streamLines, {boundary, verbose}) {
			this.boundary = boundary;
			this.verbose = verbose;
			if (streamLines instanceof StreamLines) {
				this.streamLines = streamLines;
			} else if (streamLines instanceof ReadableStream) {
				this.streamLines = new StreamLines(streamLines); // TOFIX: this will make the chunks red to be uint8array
			} else {
				console.error(new Error('Invalid streamLines'));
				throw exit(3);
			}

			this.errors = [];
			this.reset();

			// this.__initPromise__ = this.init();
		}

		reset() {
			this.currentOutFilePath = null;
			this.currentOutputStream = null;
			this.firstLine = true;
			this.bodyPrependNl = '';
			this.isComment = false;
			this.ignored = false;
			this.isDir = false;
		}

		async init() {
			for await (let line of this.streamLines) {
				await this.parseLine(line);
			}
		}


		async parseLine(line) {
			//// due to '\n' or '\r\n' its hard to detec tit here
			// if (line === this.boundary) {
			// 	this.reset();
			// 	this.isComment = true;
			// 	return;
			// }

			if (line.startsWith(this.boundary)) {
				await this.parseLineBoundary(line);
			} else {
				await this.parseLineBody(line);
			}
		}

		async parseLineBoundary(line) {
			if (this.currentOutputStream) this.currentOutputStream.end();

			let boundarySpace = line[this.boundary.length] === ' ';
			let filePath;
			{ // parse filePath:
				// let nl = ''; // never used
				if (line.endsWith('\r\n')) {
					filePath = line.substring(this.boundary.length + +boundarySpace, line.length - 2);
					// nl = '\r\n';
				} else if (line.endsWith('\n')) {
					filePath = line.substring(this.boundary.length + +boundarySpace, line.length - 1);
					// nl = '\n';
				} else {
					filePath = line.substring(this.boundary.length + +boundarySpace);
				}
			}


			this.reset();
			if (!filePath) {
				if (1 <= this.verbose && boundarySpace) {
					stderr(`W: comment has space after boundary`);
				}
				this.isComment = true;
			} else {
				if (1 <= this.verbose && !boundarySpace) {
					stderr(`W: boundary without space before path, path: ${filePath}`);
				}

				let unsanitizedPath = filePath;
				filePath = path.normalize(filePath);
				if (
					// filePath.startsWith('/') ||
					// filePath[1] === ':' ||
					path.isAbsolute(filePath) ||

					filePath.startsWith('..'+path.sep) ||
					filePath.includes(path.sep+'..'+path.sep) ||
				false) {
					// TODO:!!! better sanitization of path
					stderr(`E: invalid file path: ${unsanitizedPath}, will ignore body content`);
					this.errors.push('unsanitized path');
					this.reset();
					this.ignored = true;
				}

				// SECURITY hole: for now no strict check
				let resolved = path.resolve(filePath);
				if (filePath.endsWith(path.sep) && !resolved.endsWith(path.sep)) resolved += path.sep; // WHY DO I NEED TO DO THIS!!!

				if (resolved !== path.join(process.cwd(), filePath)) {
					stderr(`E: strict check for file path failed. path: ${unsanitizedPath}`);
					this.errors.push('unsanitized strict path');
					console.error(new ErrorExtended('strict check for file path failed',  { missmatch: [resolved, path.join(process.cwd(), filePath)] , unsanitizedPath, filePath, cwd: process.cwd(), this: this}));
					// this.reset();
					// this.ignored = true;
				}

				if (filePath.endsWith('/')) {
					this.isDir = true;
					filePath = filePath.slice(0, -1);
					await fs.promises.mkdir(filePath, {recursive: true});
					this.currentOutFilePath = unsanitizedPath;
				} else {
					this.currentOutFilePath = unsanitizedPath;
					let filePath_dirname = path.dirname(filePath);
					if (filePath_dirname !== '.') {
						await fs.promises.mkdir(filePath_dirname, {recursive: true});
					}
					this.currentOutputStream = fs.createWriteStream(filePath);
					this.currentOutputStream.setDefaultEncoding('utf8'); // TODO: check if its needed
				}
			}
		}

		parseLineBody(line) {
			if (this.ignored) return;

			if (this.isComment) {
				if (1 <= this.verbose) {
					stderrRaw('C:' + line);
				}
				return;
			}

			if (!this.currentOutputStream) {
				if (line === '') {
					// when EOF without NL
					return;
				}

				if (this.isDir) {
					this.firstLine = false;
					if (line === '\n' || line === '\r\n') {
						stderr(`W: unexpected empty line in directory=${this.currentOutFilePath}`);
					} else {
						stderr(`E: unexpected content in directory=${this.currentOutFilePath}`);
						this.errors.push('unexpected content in directory');
					}
				} else if (this.firstLine) {
					this.firstLine = false;
					stderrRaw(`E: unexpected content before first boundary, line: ${line}`);
					if (this.currentOutFilePath) stderrRaw('in file=', this.currentOutFilePath);
					//stderr();
					this.errors.push('unexpected content before first boundary');
					//throw exit(2); // for now no error
				} else {
					this.errors.push(new ErrorExtended('missing contentOutputStream', {this: this}));
					exit(4);
				}

				return;
			}

			let nl = '';
			if (line.endsWith('\r\n')) {
				line = line.slice(0, -2);
				nl = '\r\n';
			} else if (line.endsWith('\n')) {
				line = line.slice(0, -1);
				nl = '\n';
			}

			if (this.bodyPrependNl) {
				this.currentOutputStream.write(this.bodyPrependNl);
			}
			this.bodyPrependNl = nl;

			this.currentOutputStream.write(line);
		}
	};


	// TOFUTURE TOFIX: what if the file path contains '\n'?
	// we have to eather print error? or warning? (or escape it? but probably not possible)
	class Creator {
		constructor(outputStream, files, {boundary, verbose}) {
			this.boundary = boundary;
			this.verbose = verbose;
			this.outputStream = outputStream;
			this.files = files;

			//this.__initPromise__ = this.init();
		}

		async init() {
			for (let file of this.files) {
				this.outputStream.write(this.boundary + ' ' + file + '\n');
				// async read file and write to outputStream
				// NEVER TESTED
				const stream = fs.createReadStream(file);
				stream.pipe(this.outputStream);
				await new Promise(r => stream.on('end', r));
				this.outputStream.write('\n');
			}
		}
	};


	class Tester extends Extractor { // TODO: not finished
		constructor(stream, {boundary, verbose}) {
			stderr('-t test action, NOT FINISHED');
			throw exit(123);
			super(stream, {boundary, verbose});
		}

		write(line) {
			if (this.verbose === 3) stdout(line);
		}

	}

	return {
		Extractor,
		Tester,
		Creator
	};
}();



let someNonCriticalErrors = false;

void async function () {
	if (_o.action === 'x') {
		for (let file of _o.files) {

			var lines, stream;
			if (file === '-') {
				stream = process.stdin;
				stream.resume();
			} else {
				stream = fs.createReadStream(file);
			}
			stream.setEncoding('utf8');
			lines = new StreamLines(stream);

			await (async function () {
				//stdout(`==start==: ${file}`);
				if (2 <= _o.verbose) {
					stderr(`L: extracting file: ${file}`);
				}

				const extractor = new hrx.Extractor(lines, o);
				await extractor.init();

				// TODO/CONSIDER: using extractor.errors array
				if (extractor.errors.length) {
					someNonCriticalErrors = true;
				}

				if (2 <= _o.verbose) {
					stderr(`L: extracted file: ${file}`);
				}
			})();

		}

		if (someNonCriticalErrors) {
			stderr('');
			stderr(`E: some non-critical errors occurred`);
			exit(1);
		}

	}
}();



//console.log('end of script file');






if (false) {
void async function () {

	for (let file of _o.files) {


		var lines, steam;
		stdout(`==prepare== stream: ${file}`);
		if (file === '-') {
			stream = process.stdin;
			stream.resume();
		} else {
			stdout(`==prepare== file: ${file}`);
			let stream = fs.createReadStream(file);
		}
		stream.setEncoding('utf8');
		lines = new StreamLines(stream);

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


}






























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
