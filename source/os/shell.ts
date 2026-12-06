/* ------------
   Shell.ts

   The OS Shell - The "command line interface" (CLI) for the console.

    Note: While fun and learning are the primary goals of all enrichment center activities,
          serious injuries may occur when trying to write your own Operating System.
   ------------ */

// TODO: Write a base class / prototype for system services and let Shell inherit from it.

module TSOS {

    export class Shell {

        // Properties
        public promptStr = ">";
        public commandList = [];
        public aliases: Map<string, string> =
    new Map<string, string>();
        public curses = "[fuvg],[cvff],[shpx],[phag],[pbpxfhpxre],[zbgureshpxre],[gvgf]";
        public apologies = "[sorry]";

        constructor() {
        }

        public init() {

            var sc: ShellCommand;

            //
            // Load the command list.
            //

            // ver
            sc = new ShellCommand(
                this.shellVer,
                "ver",
                "- Displays the current version data."
            );
            this.commandList[this.commandList.length] = sc;

            // date
            sc = new ShellCommand(
                this.shellDate,
                "date",
                "- Displays the current date and time."
            );
            this.commandList[this.commandList.length] = sc;

            // whereami
            sc = new ShellCommand(
                this.shellWhereAmI,
                "whereami",
                "- Displays the current location."
            );
            this.commandList[this.commandList.length] = sc;

            // insult
            sc = new ShellCommand(
                this.shellInsult,
                "insult",
                "- Gives the user a random insult."
            );
            this.commandList[this.commandList.length] = sc;

            // status
            sc = new ShellCommand(
                this.shellStatus,
                "status",
                "<string> - Sets the taskbar status message."
            );
            this.commandList[this.commandList.length] = sc;

            // bsod
            sc = new ShellCommand(
                this.shellBSOD,
                "bsod",
                "- Tests the FumOS blue screen of death."
            );
            this.commandList[this.commandList.length] = sc;

            // load
            sc = new ShellCommand(
                this.shellLoad,
                "load",
                "- Validates the program entered in User Program Input."
            );
            this.commandList[this.commandList.length] = sc;

            // run
            sc = new ShellCommand(
                this.shellRun,
                "run",
                "<pid> - Runs the loaded program."
            );
            this.commandList[this.commandList.length] = sc;

// runall
sc = new ShellCommand(
    this.shellRunAll,
    "runall",
    "- Execute all resident programs."
);

this.commandList[this.commandList.length] = sc;

// ps
sc = new ShellCommand(
    this.shellPs,
    "ps",
    "- Display all processes and their states."
);

this.commandList.push(sc);

// kill
sc = new ShellCommand(
    this.shellKill,
    "kill",
    "<pid> - Terminate a process."
);

this.commandList.push(sc);

// killall
sc = new ShellCommand(
    this.shellKillAll,
    "killall",
    "- Terminate all processes."
);

this.commandList.push(sc);

// clearmem
sc = new ShellCommand(
    this.shellClearMem,
    "clearmem",
    "- Clear all memory partitions."
);

this.commandList.push(sc);

// q
sc = new ShellCommand(
    this.shellQuantum,
    "q",
    "<int> - Set the Round Robin quantum."
);

this.commandList.push(sc);

            // format
sc = new ShellCommand(
    this.shellFormat,
    "format",
    "[-quick] - Format the disk."
);

this.commandList.push(sc);

// File system commands.

sc = new ShellCommand(
    this.shellCreate,
    "create",
    "<filename> - Create a file."
);
this.commandList.push(sc);

sc = new ShellCommand(
    this.shellRead,
    "read",
    "<filename> - Read a file."
);
this.commandList.push(sc);

sc = new ShellCommand(
    this.shellWrite,
    "write",
    '<filename> "data" - Write to a file.'
);
this.commandList.push(sc);

sc = new ShellCommand(
    this.shellDelete,
    "delete",
    "<filename> - Delete a file."
);
this.commandList.push(sc);

sc = new ShellCommand(
    this.shellCopy,
    "copy",
    "<filename> <newfilename> - Copy a file."
);
this.commandList.push(sc);

sc = new ShellCommand(
    this.shellRename,
    "rename",
    "<filename> <newfilename> - Rename a file."
);
this.commandList.push(sc);

sc = new ShellCommand(
    this.shellLs,
    "ls",
    "[-a] - List files."
);
this.commandList.push(sc);

// link
sc = new ShellCommand(
    this.shellLink,
    "link",
    "<filename> <newfilename> - Create a hard link."
);

this.commandList.push(sc);

// alias
sc = new ShellCommand(
    this.shellAlias,
    "alias",
    "<command> <alias> - Create a command alias."
);

this.commandList.push(sc);

// recover
sc = new ShellCommand(
    this.shellRecover,
    "recover",
    "<filename> - Recover a deleted file."
);
this.commandList.push(sc);

// chkdsk
sc = new ShellCommand(
    this.shellCheckDisk,
    "chkdsk",
    "- Reclaim orphaned blocks."
);
this.commandList.push(sc);

// defrag
sc = new ShellCommand(
    this.shellDefrag,
    "defrag",
    "- Compact active files on disk."
);
this.commandList.push(sc);

// fsck
sc = new ShellCommand(
    this.shellFsck,
    "fsck",
    "- Check and defragment the file system."
);
this.commandList.push(sc);

// getschedule
sc = new ShellCommand(
    this.shellGetSchedule,
    "getschedule",
    "- Display the current scheduling algorithm."
);

this.commandList.push(sc);

// setschedule
sc = new ShellCommand(
    this.shellSetSchedule,
    "setschedule",
    "<rr|fcfs|priority> - Set the scheduling algorithm."
);

this.commandList.push(sc);

            // help
            sc = new ShellCommand(
                this.shellHelp,
                "help",
                "- This is the help command. Seek help."
            );
            this.commandList[this.commandList.length] = sc;

            // shutdown
            sc = new ShellCommand(
                this.shellShutdown,
                "shutdown",
                "- Shuts down the virtual OS but leaves the underlying host / hardware simulation running."
            );
            this.commandList[this.commandList.length] = sc;

            // cls
            sc = new ShellCommand(
                this.shellCls,
                "cls",
                "- Clears the screen and resets the cursor position."
            );
            this.commandList[this.commandList.length] = sc;

            // man <topic>
            sc = new ShellCommand(
                this.shellMan,
                "man",
                "<topic> - Displays the MANual page for <topic>."
            );
            this.commandList[this.commandList.length] = sc;

            // trace <on | off>
            sc = new ShellCommand(
                this.shellTrace,
                "trace",
                "<on | off> - Turns the OS trace on or off."
            );
            this.commandList[this.commandList.length] = sc;

            // rot13 <string>
            sc = new ShellCommand(
                this.shellRot13,
                "rot13",
                "<string> - Does rot13 obfuscation on <string>."
            );
            this.commandList[this.commandList.length] = sc;

            // prompt <string>
            sc = new ShellCommand(
                this.shellPrompt,
                "prompt",
                "<string> - Sets the prompt."
            );
            this.commandList[this.commandList.length] = sc;

            // ps  - list the running processes and their IDs
            // kill <id> - kills the specified process id.

            // Display the initial prompt.
            this.putPrompt();
        }

        public putPrompt() {
            _StdOut.putText(this.promptStr);
        }

        public handleInput(buffer) {

            _Kernel.krnTrace("Shell Command~" + buffer);

            // Parse the input.
            var userCommand = this.parseInput(buffer);

            // Assign the command and args to local variables.
            var cmd = userCommand.command;
            var args = userCommand.args;

            var index: number = 0;
            var found: boolean = false;
            var fn = undefined;

            while (!found && index < this.commandList.length) {

                if (this.commandList[index].command === cmd) {
                    found = true;
                    fn = this.commandList[index].func;
                } else {
                    ++index;
                }
            }

            if (found) {

                this.execute(fn, args);

            } else {

                if (this.curses.indexOf("[" + Utils.rot13(cmd) + "]") >= 0) {

                    this.execute(this.shellCurse);

                } else if (this.apologies.indexOf("[" + cmd + "]") >= 0) {

                    this.execute(this.shellApology);

                } else {

                    this.execute(this.shellInvalidCommand);
                }
            }
        }

public execute(fn, args?) {

    if (_Kernel.isShutdown) {
        return;
    }

    _StdOut.advanceLine();

    fn(args);

    // Do not draw another prompt after shutdown or BSOD.
    if (_Kernel.isShutdown) {
        return;
    }

    if (_StdOut.currentXPosition > 0) {
        _StdOut.advanceLine();
    }

    this.putPrompt();
}

        public parseInput(buffer: string): UserCommand {

            var retVal = new UserCommand();

            buffer = buffer.trim();

            var match = buffer.match(
                /^(\S+)(?:\s+([\s\S]*))?$/
            );

            if (!match) {
                retVal.command = "";
                return retVal;
            }

            retVal.command =
                match[1].toLowerCase();

// Resolve aliases before parsing arguments.
retVal.command =
    this.aliases.get(retVal.command) ||
    retVal.command;

            var rawArgs = match[2] || "";

            if (retVal.command === "write") {

                var writeMatch = rawArgs.match(
                    /^(\S+)\s+"([\s\S]*)"$/
                );

                if (writeMatch) {

                    retVal.args = [
                        writeMatch[1],
                        writeMatch[2]
                    ];
                }

                return retVal;
            }

            var fileCommands = [
    "create",
    "read",
    "delete",
    "copy",
    "rename",
    "link",
    "recover"
];

            if (!fileCommands.includes(
                retVal.command
            )) {

                rawArgs = rawArgs.toLowerCase();
            }

            retVal.args = rawArgs
                .split(/\s+/)
                .filter(arg => arg.length > 0);

            return retVal;
        }

        //
        // Shell Command Functions
        //

        public shellInvalidCommand() {

            _StdOut.putText("Invalid Command. ");

            if (_SarcasticMode) {

                _StdOut.putText("Unbelievable. You, [subject name here],");
                _StdOut.advanceLine();
                _StdOut.putText("must be the pride of [subject hometown here].");

            } else {

                _StdOut.putText("Type 'help' for, well... help.");
            }
        }

        public shellCurse() {

            _StdOut.putText("Oh, so that's how it's going to be, eh? Fine.");
            _StdOut.advanceLine();
            _StdOut.putText("Bitch.");

            _SarcasticMode = true;
        }

        public shellApology() {

            if (_SarcasticMode) {

                _StdOut.putText("I think we can put our differences behind us.");
                _StdOut.advanceLine();
                _StdOut.putText("For science . . . You monster.");

                _SarcasticMode = false;

            } else {

                _StdOut.putText("For what?");
            }
        }

        public shellVer(args: string[]) {
            _StdOut.putText("FumOS version 1.0 - Nicholas Blanchard");
        }

        public shellDate(args: string[]) {

            var currentDate = new Date();

            _StdOut.putText(currentDate.toLocaleString());
        }

        public shellWhereAmI(args: string[]) {
            _StdOut.putText("You are inside FumOS.");
        }

        public shellInsult(args: string[]) {

            var insults = [
                "Unruly Beast",
                "Leftovers",
                "Impetuous Hound",
                "Useless"
            ];

            var randomIndex = Math.floor(Math.random() * 4);

            _StdOut.putText(insults[randomIndex]);
        }

        public shellStatus(args: string[]) {

            if (args.length > 0) {

                var status = args.join(" ");
                var statusText =
                    <HTMLElement>document.getElementById("statusText");

                statusText.innerHTML = "Status: " + status;

            } else {

                _StdOut.putText("Usage: status <string>");
            }
        }

        // Tests the kernel trap / blue screen of death.
        public shellBSOD(args: string[]) {
            _Kernel.krnTrapError("Test BSOD");
        }

        public shellPs(args: string[]): void {

    var processes = _MemoryManager.residentList;

    if (processes.length === 0) {

        _StdOut.putText("No processes.");

        return;
    }

    for (var pcb of processes) {

        _StdOut.advanceLine();

        _StdOut.putText(
            "PID: " + pcb.pid +
            " | State: " + pcb.state +
            " | Location: " + pcb.location
        );
    }
}

public shellKill(args: string[]): void {

    if (args.length !== 1 ||
        !/^\d+$/.test(args[0])) {

        _StdOut.putText("Usage: kill <pid>");

        return;
    }

    var pid = Number(args[0]);

    if (_Kernel.killProcess(pid)) {

        _StdOut.putText(
            "Termination requested for PID " + pid
        );

    } else {

        _StdOut.putText(
            "No active process with PID " + pid
        );
    }
}

public shellKillAll(args: string[]): void {

    _Kernel.killAllProcesses();

    _StdOut.putText(
        "All processes terminated."
    );
}

public shellClearMem(args: string[]): void {

    if (_Kernel.clearMemory()) {

        _StdOut.putText(
            "All memory partitions cleared."
        );

    } else {

        _StdOut.putText(
            "Cannot clear memory while processes are executing."
        );
    }
}

public shellQuantum(args: string[]): void {

    if (args.length !== 1 ||
        !/^\d+$/.test(args[0])) {

        _StdOut.putText(
            "Usage: q <positive integer>"
        );

        return;
    }

    var quantum = Number(args[0]);

    if (!Number.isSafeInteger(quantum) ||
        quantum <= 0) {

        _StdOut.putText(
            "Quantum must be a positive integer."
        );

        return;
    }

    _Kernel.quantum = quantum;
    _Kernel.quantumCounter = 0;

    _StdOut.putText(
        "Round Robin quantum set to " + quantum
    );
}

private static diskCommand(
    action: () => void
): void {

    try {

        action();

    } catch (error) {

        var message =
            error instanceof Error
                ? error.message
                : String(error);

        _StdOut.putText(
            "Disk error: " + message
        );
    }
}

public shellGetSchedule(args: string[]): void {

    if (args.length !== 0) {
        _StdOut.putText("Usage: getschedule");
        return;
    }

    _StdOut.putText(
        "Current scheduling algorithm: " +
        _Kernel.scheduleAlgorithm.toUpperCase()
    );
}

public shellSetSchedule(args: string[]): void {

    if (args.length !== 1) {

        _StdOut.putText(
            "Usage: setschedule <rr|fcfs|priority>"
        );

        return;
    }

    var algorithm = args[0].toLowerCase();

    if (!["rr", "fcfs", "priority"].includes(algorithm)) {

        _StdOut.putText("Invalid scheduling algorithm.");

        return;
    }

    _Kernel.scheduleAlgorithm = algorithm;
    _Kernel.quantumCounter = 0;

    Control.hostLog(
        "Scheduling algorithm changed to " +
        algorithm.toUpperCase(),
        "Scheduler"
    );

    _StdOut.putText(
        "Scheduling algorithm set to " +
        algorithm.toUpperCase()
    );
}

public shellRecover(args: string[]): void {

    if (args.length !== 1) {
        _StdOut.putText("Usage: recover <filename>");
        return;
    }

    Shell.diskCommand(() => {

        _krnDiskDriver.recoverFile(args[0]);

        _StdOut.putText(
            "File recovered: " + args[0]
        );
    });
}

public shellCheckDisk(args: string[]): void {

    Shell.diskCommand(() => {

        var reclaimed =
            _krnDiskDriver.checkDisk();

        _StdOut.putText(
            "Disk check completed. " +
            reclaimed +
            " orphaned blocks reclaimed."
        );
    });
}

public shellDefrag(args: string[]): void {

    Shell.diskCommand(() => {

        var blocks =
            _krnDiskDriver.defragmentDisk();

        _StdOut.putText(
            "Defragmentation completed. " +
            blocks +
            " data blocks compacted. " +
            "Deleted-file recovery records cleared."
        );
    });
}

public shellFsck(args: string[]): void {

    Shell.diskCommand(() => {

        var reclaimed =
            _krnDiskDriver.checkDisk();

        var blocks =
            _krnDiskDriver.defragmentDisk();

        _StdOut.putText(
            "File system check completed. " +
            reclaimed +
            " orphaned blocks reclaimed; " +
            blocks +
            " data blocks compacted. " +
            "Deleted-file recovery records cleared."
        );
    });
}

public shellLink(args: string[]): void {

    if (args.length !== 2) {

        _StdOut.putText(
            "Usage: link <filename> <newfilename>"
        );

        return;
    }

    Shell.diskCommand(() => {

        _krnDiskDriver.linkFile(
            args[0],
            args[1]
        );

        _StdOut.putText(
            "Hard link created: " + args[1]
        );
    });
}

public shellAlias(args: string[]): void {

    if (args.length !== 2) {

        _StdOut.putText(
            "Usage: alias <command> <alias>"
        );

        return;
    }

    var original = args[0].toLowerCase();

    var alias = args[1].toLowerCase();

    var command = _OsShell.commandList.find(
        item => item.command === original
    );

    if (!command) {

        _StdOut.putText(
            "Command not found: " + original
        );

        return;
    }

    if (!/^[a-z0-9_-]+$/.test(alias)) {

        _StdOut.putText(
            "Invalid alias name."
        );

        return;
    }

    if (_OsShell.commandList.some(
        item => item.command === alias
    )) {

        _StdOut.putText(
            "Command already exists: " + alias
        );

        return;
    }

    var canonical =
        _OsShell.aliases.get(original) ||
        original;

    _OsShell.aliases.set(
        alias,
        canonical
    );

    var aliasCommand = new ShellCommand(
        command.func,
        alias,
        "- Alias for " + canonical
    );

    _OsShell.commandList.push(aliasCommand);

    _StdOut.putText(
        alias + " is now an alias for " + canonical
    );
}

public shellCreate(args: string[]): void {

    if (args.length !== 1) {

        _StdOut.putText("Usage: create <filename>");
        return;
    }

    Shell.diskCommand(() => {

        _krnDiskDriver.createFile(args[0]);

        _StdOut.putText(
            "File created: " + args[0]
        );
    });
}

public shellRead(args: string[]): void {

    if (args.length !== 1) {

        _StdOut.putText("Usage: read <filename>");
        return;
    }

    Shell.diskCommand(() => {

        var contents =
            _krnDiskDriver.readFile(args[0]);

        _StdOut.putText(contents);
    });
}

public shellWrite(args: string[]): void {

    if (args.length !== 2) {

        _StdOut.putText(
            'Usage: write <filename> "data"'
        );

        return;
    }

    Shell.diskCommand(() => {

        _krnDiskDriver.writeFile(
            args[0],
            args[1]
        );

        _StdOut.putText(
            "File written: " + args[0]
        );
    });
}

public shellDelete(args: string[]): void {

    if (args.length !== 1) {

        _StdOut.putText(
            "Usage: delete <filename>"
        );

        return;
    }

    Shell.diskCommand(() => {

        _krnDiskDriver.deleteFile(args[0]);

        _StdOut.putText(
            "File deleted: " + args[0]
        );
    });
}

public shellCopy(args: string[]): void {

    if (args.length !== 2) {

        _StdOut.putText(
            "Usage: copy <filename> <newfilename>"
        );

        return;
    }

    Shell.diskCommand(() => {

        _krnDiskDriver.copyFile(
            args[0],
            args[1]
        );

        _StdOut.putText(
            "File copied to: " + args[1]
        );
    });
}

public shellRename(args: string[]): void {

    if (args.length !== 2) {

        _StdOut.putText(
            "Usage: rename <filename> <newfilename>"
        );

        return;
    }

    Shell.diskCommand(() => {

        _krnDiskDriver.renameFile(
            args[0],
            args[1]
        );

        _StdOut.putText(
            "File renamed to: " + args[1]
        );
    });
}

public shellLs(args: string[]): void {

    if (args.length > 1 ||
        (args.length === 1 &&
         args[0] !== "-a")) {

        _StdOut.putText("Usage: ls [-a]");

        return;
    }

    Shell.diskCommand(() => {

        var all = args[0] === "-a";

        var files =
            _krnDiskDriver.listFiles(all);

        if (files.length === 0) {

            _StdOut.putText("No files.");
            return;
        }

        for (var file of files) {

            _StdOut.advanceLine();

            if (all) {

                var date = new Date(
                    file.created * 1000
                );

                _StdOut.putText(
                    file.name +
                    " | " + file.size + " bytes" +
                    " | " + date.toLocaleString()
                );

            } else {

                _StdOut.putText(file.name);
            }
        }
    });
}

public shellFormat(args: string[]): void {

    if (args.length > 1 ||
        (args.length === 1 &&
         args[0] !== "-quick")) {

        _StdOut.putText(
            "Usage: format [-quick]"
        );

        return;
    }

    var quick = args[0] === "-quick";

    try {

        _krnDiskDriver.formatDisk(quick);

        if (quick) {

            _StdOut.putText(
                "Quick format completed successfully."
            );

        } else {

            _StdOut.putText(
                "Disk formatted successfully."
            );
        }

    } catch (error) {

        var message =
            error instanceof Error
                ? error.message
                : String(error);

        _StdOut.putText(
            "Disk error: " + message
        );
    }
}

public shellRunAll(args: string[]): void {

    var residents =
        _MemoryManager.getResidentProcesses();

    if (residents.length === 0) {

        _StdOut.putText(
            "No resident programs to execute."
        );

        return;
    }

    for (var pcb of residents) {

        _Kernel.enqueueProcess(pcb);
    }

    var current = _MemoryManager.currentPCB;

    if (!_CPU.isExecuting &&
        (current === null ||
         current.state !== "Running")) {

        _Kernel.dispatchNext();
    }

    _StdOut.putText(
        residents.length + " programs scheduled."
    );
}

public shellRun(args: string[]): void {

    if (args.length !== 1 ||
        !/^\d+$/.test(args[0])) {

        _StdOut.putText("Usage: run <pid>");

        return;
    }

    var pid = Number(args[0]);

    var pcb = _MemoryManager.getPCB(pid);

    if (pcb === null) {

        _StdOut.putText("Process not found.");

        return;
    }

    if (pcb.state !== "Resident") {

        _StdOut.putText(
            "Process is not in the Resident state."
        );

        return;
    }

    _Kernel.enqueueProcess(pcb);

    var current = _MemoryManager.currentPCB;

    if (!_CPU.isExecuting &&
        (current === null ||
         current.state !== "Running")) {

        _Kernel.dispatchNext();
    }

    _StdOut.putText(
        "Process " + pid + " scheduled."
    );
}


                // Loads the user program into memory and displays its PID.
        public shellLoad(args: string[]): void {

            var programInput =
                (<HTMLTextAreaElement>document.getElementById("taProgramInput")).value;

var priority = 0;

if (args.length > 1 ||
    (args.length === 1 &&
     !/^\d+$/.test(args[0]))) {

    _StdOut.putText(
        "Usage: load [priority]"
    );

    return;
}

if (args.length === 1) {

    priority = Number(args[0]);

    if (!Number.isSafeInteger(priority) ||
        priority < 0) {

        _StdOut.putText(
            "Invalid process priority."
        );

        return;
    }
}

            try {
                var pcb = _MemoryManager.loadProgram(programInput);
                pcb.priority = priority;
                pcb.priority = priority;

_StdOut.putText(
    "Program loaded. PID: " + pcb.pid
);
            } catch (error) {
                var message = error instanceof Error
                    ? error.message
                    : String(error);

                _StdOut.putText("Error: " + message);
            }
        }

        public shellHelp(args: string[]) {

            _StdOut.putText("Commands:");

            for (var i in _OsShell.commandList) {

                _StdOut.advanceLine();

                _StdOut.putText(
                    "  " +
                    _OsShell.commandList[i].command +
                    " " +
                    _OsShell.commandList[i].description
                );
            }
        }

        public shellShutdown(args: string[]) {

            _StdOut.putText("Shutting down...");

            _Kernel.krnShutdown();
        }

        public shellCls(args: string[]) {

            _StdOut.clearScreen();
            _StdOut.resetXY();
        }

        public shellMan(args: string[]) {

            if (args.length > 0) {

                var topic = args[0];

                switch (topic) {

                    case "help":

                        _StdOut.putText(
                            "Help displays a list of (hopefully) valid commands."
                        );

                        break;

                    default:

                        _StdOut.putText(
                            "No manual entry for " + args[0] + "."
                        );
                }

            } else {

                _StdOut.putText(
                    "Usage: man <topic>  Please supply a topic."
                );
            }
        }

        public shellTrace(args: string[]) {

            if (args.length > 0) {

                var setting = args[0];

                switch (setting) {

                    case "on":

                        if (_Trace && _SarcasticMode) {

                            _StdOut.putText(
                                "Trace is already on, doofus."
                            );

                        } else {

                            _Trace = true;
                            _StdOut.putText("Trace ON");
                        }

                        break;

                    case "off":

                        _Trace = false;
                        _StdOut.putText("Trace OFF");

                        break;

                    default:

                        _StdOut.putText(
                            "Invalid arguement.  Usage: trace <on | off>."
                        );
                }

            } else {

                _StdOut.putText("Usage: trace <on | off>");
            }
        }

        public shellRot13(args: string[]) {

            if (args.length > 0) {

                _StdOut.putText(
                    args.join(' ') +
                    " = '" +
                    Utils.rot13(args.join(' ')) +
                    "'"
                );

            } else {

                _StdOut.putText(
                    "Usage: rot13 <string>  Please supply a string."
                );
            }
        }

        public shellPrompt(args: string[]) {

            if (args.length > 0) {

                _OsShell.promptStr = args[0];

            } else {

                _StdOut.putText(
                    "Usage: prompt <string>  Please supply a string."
                );
            }
        }
    }
}
