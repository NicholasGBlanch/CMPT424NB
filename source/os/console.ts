module TSOS {

    export class Console {

        private lines: string[] = [""];

        constructor(
            public currentFont = _DefaultFontFamily,
            public currentFontSize = _DefaultFontSize,
            public currentXPosition = 0,
            public currentYPosition = _DefaultFontSize,
            public buffer = "",
            public commandHistory: string[] = [],
            public historyIndex = 0
        ) {}

        public init(): void {
            this.clearScreen();
            this.resetXY();
        }

        public clearScreen(): void {
            this.lines = [""];
            this.resetXY();
            this.render();
        }

        public resetXY(): void {
            this.currentXPosition = 0;
            this.currentYPosition = this.currentFontSize;
        }

        private measure(text: string): number {
            return _DrawingContext.measureText(
                this.currentFont,
                this.currentFontSize,
                text
            );
        }

        private render(): void {

            var lineHeight =
                this.currentFontSize +
                _DrawingContext.fontDescent(
                    this.currentFont,
                    this.currentFontSize
                ) +
                _FontHeightMargin;

            var visibleLines = Math.max(
                1,
                Math.floor(_Canvas.height / lineHeight)
            );

            var start = Math.max(
                0,
                this.lines.length - visibleLines
            );

            _DrawingContext.clearRect(
                0,
                0,
                _Canvas.width,
                _Canvas.height
            );

            for (var i = start; i < this.lines.length; i++) {

                var y =
                    this.currentFontSize +
                    (i - start) * lineHeight;

                _DrawingContext.drawText(
                    this.currentFont,
                    this.currentFontSize,
                    0,
                    y,
                    this.lines[i]
                );
            }

            this.currentXPosition = this.measure(
                this.lines[this.lines.length - 1]
            );

            this.currentYPosition =
                this.currentFontSize +
                (this.lines.length - 1 - start) * lineHeight;
        }

        public putText(text: string): void {

            if (!text) {
                return;
            }

            for (var chr of text) {

                if (chr === "\n") {
                    this.lines.push("");
                    continue;
                }

                var index = this.lines.length - 1;

                var candidate = this.lines[index] + chr;

                if (
                    this.measure(candidate) > _Canvas.width &&
                    this.lines[index].length > 0
                ) {
                    this.lines.push(chr);
                } else {
                    this.lines[index] = candidate;
                }
            }

            this.render();
        }

        public advanceLine(): void {
            this.lines.push("");
            this.render();
        }

        private eraseLastCharacter(): void {

            var index = this.lines.length - 1;

            while (
                index > 0 &&
                this.lines[index].length === 0
            ) {
                this.lines.pop();
                index--;
            }

            if (this.lines[index].length > 0) {

                this.lines[index] =
                    this.lines[index].slice(0, -1);
            }

            if (
                index > 0 &&
                this.lines[index].length === 0
            ) {
                this.lines.pop();
            }

            this.render();
        }

        public clearCurrentInput(): void {

            for (var i = 0; i < this.buffer.length; i++) {
                this.eraseLastCharacter();
            }

            this.buffer = "";
        }

        public handleInput(): void {

            while (_KernelInputQueue.getSize() > 0) {

                var chr = _KernelInputQueue.dequeue();

                // Enter
                if (chr === String.fromCharCode(13)) {

                    if (this.buffer.length > 0) {
                        this.commandHistory.push(this.buffer);
                    }

                    this.historyIndex =
                        this.commandHistory.length;

                    var command = this.buffer;
                    this.buffer = "";

                    _OsShell.handleInput(command);
                }

                // Backspace
                else if (chr === String.fromCharCode(8)) {

                    if (this.buffer.length > 0) {

                        this.eraseLastCharacter();

                        this.buffer =
                            this.buffer.slice(0, -1);
                    }
                }

                // Tab completion
                else if (chr === String.fromCharCode(9)) {

                    var matches: string[] = [];

                    for (var i = 0;
                         i < _OsShell.commandList.length;
                         i++) {

                        var commandName =
                            _OsShell.commandList[i].command;

                        if (commandName.indexOf(this.buffer) === 0) {
                            matches.push(commandName);
                        }
                    }

                    if (matches.length === 1) {

                        var completion =
                            matches[0].substring(
                                this.buffer.length
                            );

                        this.putText(completion);
                        this.buffer += completion;
                    }
                }

                // Up Arrow
                else if (chr === "UP") {

                    if (this.commandHistory.length > 0) {

                        if (this.historyIndex > 0) {
                            this.historyIndex--;
                        }

                        this.clearCurrentInput();

                        this.buffer =
                            this.commandHistory[this.historyIndex];

                        this.putText(this.buffer);
                    }
                }

                // Down Arrow
                else if (chr === "DOWN") {

                    if (this.commandHistory.length > 0) {

                        this.clearCurrentInput();

                        if (
                            this.historyIndex <
                            this.commandHistory.length - 1
                        ) {

                            this.historyIndex++;

                            this.buffer =
                                this.commandHistory[this.historyIndex];

                            this.putText(this.buffer);

                        } else {

                            this.historyIndex =
                                this.commandHistory.length;

                            this.buffer = "";
                        }
                    }
                }

                // Normal character
                else {

                    this.putText(chr);
                    this.buffer += chr;
                }
            }
        }
    }
}