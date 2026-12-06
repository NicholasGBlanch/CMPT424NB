/* ------------
   Shell.ts

   The OS Shell - The "command line interface" (CLI) for the console.

    Note: While fun and learning are the primary goals of all enrichment center activities,
          serious injuries may occur when trying to write your own Operating System.
   ------------ */
// TODO: Write a base class / prototype for system services and let Shell inherit from it.
var TSOS;
(function (TSOS) {
    class Shell {
        // Properties
        promptStr = ">";
        commandList = [];
        aliases = new Map();
        curses = "[fuvg],[cvff],[shpx],[phag],[pbpxfhpxre],[zbgureshpxre],[gvgf]";
        apologies = "[sorry]";
        constructor() {
        }
        init() {
            var sc;
            //
            // Load the command list.
            //
            // ver
            sc = new TSOS.ShellCommand(this.shellVer, "ver", "- Displays the current version data.");
            this.commandList[this.commandList.length] = sc;
            // date
            sc = new TSOS.ShellCommand(this.shellDate, "date", "- Displays the current date and time.");
            this.commandList[this.commandList.length] = sc;
            // whereami
            sc = new TSOS.ShellCommand(this.shellWhereAmI, "whereami", "- Displays the current location.");
            this.commandList[this.commandList.length] = sc;
            // insult
            sc = new TSOS.ShellCommand(this.shellInsult, "insult", "- Gives the user a random insult.");
            this.commandList[this.commandList.length] = sc;
            // status
            sc = new TSOS.ShellCommand(this.shellStatus, "status", "<string> - Sets the taskbar status message.");
            this.commandList[this.commandList.length] = sc;
            // bsod
            sc = new TSOS.ShellCommand(this.shellBSOD, "bsod", "- Tests the FumOS blue screen of death.");
            this.commandList[this.commandList.length] = sc;
            // load
            sc = new TSOS.ShellCommand(this.shellLoad, "load", "- Validates the program entered in User Program Input.");
            this.commandList[this.commandList.length] = sc;
            // run
            sc = new TSOS.ShellCommand(this.shellRun, "run", "<pid> - Runs the loaded program.");
            this.commandList[this.commandList.length] = sc;
            // runall
            sc = new TSOS.ShellCommand(this.shellRunAll, "runall", "- Execute all resident programs.");
            this.commandList[this.commandList.length] = sc;
            // ps
            sc = new TSOS.ShellCommand(this.shellPs, "ps", "- Display all processes and their states.");
            this.commandList.push(sc);
            // kill
            sc = new TSOS.ShellCommand(this.shellKill, "kill", "<pid> - Terminate a process.");
            this.commandList.push(sc);
            // killall
            sc = new TSOS.ShellCommand(this.shellKillAll, "killall", "- Terminate all processes.");
            this.commandList.push(sc);
            // clearmem
            sc = new TSOS.ShellCommand(this.shellClearMem, "clearmem", "- Clear all memory partitions.");
            this.commandList.push(sc);
            // q
            sc = new TSOS.ShellCommand(this.shellQuantum, "q", "<int> - Set the Round Robin quantum.");
            this.commandList.push(sc);
            // format
            sc = new TSOS.ShellCommand(this.shellFormat, "format", "[-quick] - Format the disk.");
            this.commandList.push(sc);
            // File system commands.
            sc = new TSOS.ShellCommand(this.shellCreate, "create", "<filename> - Create a file.");
            this.commandList.push(sc);
            sc = new TSOS.ShellCommand(this.shellRead, "read", "<filename> - Read a file.");
            this.commandList.push(sc);
            sc = new TSOS.ShellCommand(this.shellWrite, "write", '<filename> "data" - Write to a file.');
            this.commandList.push(sc);
            sc = new TSOS.ShellCommand(this.shellDelete, "delete", "<filename> - Delete a file.");
            this.commandList.push(sc);
            sc = new TSOS.ShellCommand(this.shellCopy, "copy", "<filename> <newfilename> - Copy a file.");
            this.commandList.push(sc);
            sc = new TSOS.ShellCommand(this.shellRename, "rename", "<filename> <newfilename> - Rename a file.");
            this.commandList.push(sc);
            sc = new TSOS.ShellCommand(this.shellLs, "ls", "[-a] - List files.");
            this.commandList.push(sc);
            // link
            sc = new TSOS.ShellCommand(this.shellLink, "link", "<filename> <newfilename> - Create a hard link.");
            this.commandList.push(sc);
            // alias
            sc = new TSOS.ShellCommand(this.shellAlias, "alias", "<command> <alias> - Create a command alias.");
            this.commandList.push(sc);
            // recover
            sc = new TSOS.ShellCommand(this.shellRecover, "recover", "<filename> - Recover a deleted file.");
            this.commandList.push(sc);
            // chkdsk
            sc = new TSOS.ShellCommand(this.shellCheckDisk, "chkdsk", "- Reclaim orphaned blocks.");
            this.commandList.push(sc);
            // defrag
            sc = new TSOS.ShellCommand(this.shellDefrag, "defrag", "- Compact active files on disk.");
            this.commandList.push(sc);
            // fsck
            sc = new TSOS.ShellCommand(this.shellFsck, "fsck", "- Check and defragment the file system.");
            this.commandList.push(sc);
            // getschedule
            sc = new TSOS.ShellCommand(this.shellGetSchedule, "getschedule", "- Display the current scheduling algorithm.");
            this.commandList.push(sc);
            // setschedule
            sc = new TSOS.ShellCommand(this.shellSetSchedule, "setschedule", "<rr|fcfs|priority> - Set the scheduling algorithm.");
            this.commandList.push(sc);
            // help
            sc = new TSOS.ShellCommand(this.shellHelp, "help", "- This is the help command. Seek help.");
            this.commandList[this.commandList.length] = sc;
            // shutdown
            sc = new TSOS.ShellCommand(this.shellShutdown, "shutdown", "- Shuts down the virtual OS but leaves the underlying host / hardware simulation running.");
            this.commandList[this.commandList.length] = sc;
            // cls
            sc = new TSOS.ShellCommand(this.shellCls, "cls", "- Clears the screen and resets the cursor position.");
            this.commandList[this.commandList.length] = sc;
            // man <topic>
            sc = new TSOS.ShellCommand(this.shellMan, "man", "<topic> - Displays the MANual page for <topic>.");
            this.commandList[this.commandList.length] = sc;
            // trace <on | off>
            sc = new TSOS.ShellCommand(this.shellTrace, "trace", "<on | off> - Turns the OS trace on or off.");
            this.commandList[this.commandList.length] = sc;
            // rot13 <string>
            sc = new TSOS.ShellCommand(this.shellRot13, "rot13", "<string> - Does rot13 obfuscation on <string>.");
            this.commandList[this.commandList.length] = sc;
            // prompt <string>
            sc = new TSOS.ShellCommand(this.shellPrompt, "prompt", "<string> - Sets the prompt.");
            this.commandList[this.commandList.length] = sc;
            // ps  - list the running processes and their IDs
            // kill <id> - kills the specified process id.
            // Display the initial prompt.
            this.putPrompt();
        }
        putPrompt() {
            _StdOut.putText(this.promptStr);
        }
        handleInput(buffer) {
            _Kernel.krnTrace("Shell Command~" + buffer);
            // Parse the input.
            var userCommand = this.parseInput(buffer);
            // Assign the command and args to local variables.
            var cmd = userCommand.command;
            var args = userCommand.args;
            var index = 0;
            var found = false;
            var fn = undefined;
            while (!found && index < this.commandList.length) {
                if (this.commandList[index].command === cmd) {
                    found = true;
                    fn = this.commandList[index].func;
                }
                else {
                    ++index;
                }
            }
            if (found) {
                this.execute(fn, args);
            }
            else {
                if (this.curses.indexOf("[" + TSOS.Utils.rot13(cmd) + "]") >= 0) {
                    this.execute(this.shellCurse);
                }
                else if (this.apologies.indexOf("[" + cmd + "]") >= 0) {
                    this.execute(this.shellApology);
                }
                else {
                    this.execute(this.shellInvalidCommand);
                }
            }
        }
        execute(fn, args) {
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
        parseInput(buffer) {
            var retVal = new TSOS.UserCommand();
            buffer = buffer.trim();
            var match = buffer.match(/^(\S+)(?:\s+([\s\S]*))?$/);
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
                var writeMatch = rawArgs.match(/^(\S+)\s+"([\s\S]*)"$/);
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
            if (!fileCommands.includes(retVal.command)) {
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
        shellInvalidCommand() {
            _StdOut.putText("Invalid Command. ");
            if (_SarcasticMode) {
                _StdOut.putText("Unbelievable. You, [subject name here],");
                _StdOut.advanceLine();
                _StdOut.putText("must be the pride of [subject hometown here].");
            }
            else {
                _StdOut.putText("Type 'help' for, well... help.");
            }
        }
        shellCurse() {
            _StdOut.putText("Oh, so that's how it's going to be, eh? Fine.");
            _StdOut.advanceLine();
            _StdOut.putText("Bitch.");
            _SarcasticMode = true;
        }
        shellApology() {
            if (_SarcasticMode) {
                _StdOut.putText("I think we can put our differences behind us.");
                _StdOut.advanceLine();
                _StdOut.putText("For science . . . You monster.");
                _SarcasticMode = false;
            }
            else {
                _StdOut.putText("For what?");
            }
        }
        shellVer(args) {
            _StdOut.putText("FumOS version 1.0 - Nicholas Blanchard");
        }
        shellDate(args) {
            var currentDate = new Date();
            _StdOut.putText(currentDate.toLocaleString());
        }
        shellWhereAmI(args) {
            _StdOut.putText("You are inside FumOS.");
        }
        shellInsult(args) {
            var insults = [
                "Unruly Beast",
                "Leftovers",
                "Impetuous Hound",
                "Useless"
            ];
            var randomIndex = Math.floor(Math.random() * 4);
            _StdOut.putText(insults[randomIndex]);
        }
        shellStatus(args) {
            if (args.length > 0) {
                var status = args.join(" ");
                var statusText = document.getElementById("statusText");
                statusText.innerHTML = "Status: " + status;
            }
            else {
                _StdOut.putText("Usage: status <string>");
            }
        }
        // Tests the kernel trap / blue screen of death.
        shellBSOD(args) {
            _Kernel.krnTrapError("Test BSOD");
        }
        shellPs(args) {
            var processes = _MemoryManager.residentList;
            if (processes.length === 0) {
                _StdOut.putText("No processes.");
                return;
            }
            for (var pcb of processes) {
                _StdOut.advanceLine();
                _StdOut.putText("PID: " + pcb.pid +
                    " | State: " + pcb.state +
                    " | Location: " + pcb.location);
            }
        }
        shellKill(args) {
            if (args.length !== 1 ||
                !/^\d+$/.test(args[0])) {
                _StdOut.putText("Usage: kill <pid>");
                return;
            }
            var pid = Number(args[0]);
            if (_Kernel.killProcess(pid)) {
                _StdOut.putText("Termination requested for PID " + pid);
            }
            else {
                _StdOut.putText("No active process with PID " + pid);
            }
        }
        shellKillAll(args) {
            _Kernel.killAllProcesses();
            _StdOut.putText("All processes terminated.");
        }
        shellClearMem(args) {
            if (_Kernel.clearMemory()) {
                _StdOut.putText("All memory partitions cleared.");
            }
            else {
                _StdOut.putText("Cannot clear memory while processes are executing.");
            }
        }
        shellQuantum(args) {
            if (args.length !== 1 ||
                !/^\d+$/.test(args[0])) {
                _StdOut.putText("Usage: q <positive integer>");
                return;
            }
            var quantum = Number(args[0]);
            if (!Number.isSafeInteger(quantum) ||
                quantum <= 0) {
                _StdOut.putText("Quantum must be a positive integer.");
                return;
            }
            _Kernel.quantum = quantum;
            _Kernel.quantumCounter = 0;
            _StdOut.putText("Round Robin quantum set to " + quantum);
        }
        static diskCommand(action) {
            try {
                action();
            }
            catch (error) {
                var message = error instanceof Error
                    ? error.message
                    : String(error);
                _StdOut.putText("Disk error: " + message);
            }
        }
        shellGetSchedule(args) {
            if (args.length !== 0) {
                _StdOut.putText("Usage: getschedule");
                return;
            }
            _StdOut.putText("Current scheduling algorithm: " +
                _Kernel.scheduleAlgorithm.toUpperCase());
        }
        shellSetSchedule(args) {
            if (args.length !== 1) {
                _StdOut.putText("Usage: setschedule <rr|fcfs|priority>");
                return;
            }
            var algorithm = args[0].toLowerCase();
            if (!["rr", "fcfs", "priority"].includes(algorithm)) {
                _StdOut.putText("Invalid scheduling algorithm.");
                return;
            }
            _Kernel.scheduleAlgorithm = algorithm;
            _Kernel.quantumCounter = 0;
            TSOS.Control.hostLog("Scheduling algorithm changed to " +
                algorithm.toUpperCase(), "Scheduler");
            _StdOut.putText("Scheduling algorithm set to " +
                algorithm.toUpperCase());
        }
        shellRecover(args) {
            if (args.length !== 1) {
                _StdOut.putText("Usage: recover <filename>");
                return;
            }
            Shell.diskCommand(() => {
                _krnDiskDriver.recoverFile(args[0]);
                _StdOut.putText("File recovered: " + args[0]);
            });
        }
        shellCheckDisk(args) {
            Shell.diskCommand(() => {
                var reclaimed = _krnDiskDriver.checkDisk();
                _StdOut.putText("Disk check completed. " +
                    reclaimed +
                    " orphaned blocks reclaimed.");
            });
        }
        shellDefrag(args) {
            Shell.diskCommand(() => {
                var blocks = _krnDiskDriver.defragmentDisk();
                _StdOut.putText("Defragmentation completed. " +
                    blocks +
                    " data blocks compacted. " +
                    "Deleted-file recovery records cleared.");
            });
        }
        shellFsck(args) {
            Shell.diskCommand(() => {
                var reclaimed = _krnDiskDriver.checkDisk();
                var blocks = _krnDiskDriver.defragmentDisk();
                _StdOut.putText("File system check completed. " +
                    reclaimed +
                    " orphaned blocks reclaimed; " +
                    blocks +
                    " data blocks compacted. " +
                    "Deleted-file recovery records cleared.");
            });
        }
        shellLink(args) {
            if (args.length !== 2) {
                _StdOut.putText("Usage: link <filename> <newfilename>");
                return;
            }
            Shell.diskCommand(() => {
                _krnDiskDriver.linkFile(args[0], args[1]);
                _StdOut.putText("Hard link created: " + args[1]);
            });
        }
        shellAlias(args) {
            if (args.length !== 2) {
                _StdOut.putText("Usage: alias <command> <alias>");
                return;
            }
            var original = args[0].toLowerCase();
            var alias = args[1].toLowerCase();
            var command = _OsShell.commandList.find(item => item.command === original);
            if (!command) {
                _StdOut.putText("Command not found: " + original);
                return;
            }
            if (!/^[a-z0-9_-]+$/.test(alias)) {
                _StdOut.putText("Invalid alias name.");
                return;
            }
            if (_OsShell.commandList.some(item => item.command === alias)) {
                _StdOut.putText("Command already exists: " + alias);
                return;
            }
            var canonical = _OsShell.aliases.get(original) ||
                original;
            _OsShell.aliases.set(alias, canonical);
            var aliasCommand = new TSOS.ShellCommand(command.func, alias, "- Alias for " + canonical);
            _OsShell.commandList.push(aliasCommand);
            _StdOut.putText(alias + " is now an alias for " + canonical);
        }
        shellCreate(args) {
            if (args.length !== 1) {
                _StdOut.putText("Usage: create <filename>");
                return;
            }
            Shell.diskCommand(() => {
                _krnDiskDriver.createFile(args[0]);
                _StdOut.putText("File created: " + args[0]);
            });
        }
        shellRead(args) {
            if (args.length !== 1) {
                _StdOut.putText("Usage: read <filename>");
                return;
            }
            Shell.diskCommand(() => {
                var contents = _krnDiskDriver.readFile(args[0]);
                _StdOut.putText(contents);
            });
        }
        shellWrite(args) {
            if (args.length !== 2) {
                _StdOut.putText('Usage: write <filename> "data"');
                return;
            }
            Shell.diskCommand(() => {
                _krnDiskDriver.writeFile(args[0], args[1]);
                _StdOut.putText("File written: " + args[0]);
            });
        }
        shellDelete(args) {
            if (args.length !== 1) {
                _StdOut.putText("Usage: delete <filename>");
                return;
            }
            Shell.diskCommand(() => {
                _krnDiskDriver.deleteFile(args[0]);
                _StdOut.putText("File deleted: " + args[0]);
            });
        }
        shellCopy(args) {
            if (args.length !== 2) {
                _StdOut.putText("Usage: copy <filename> <newfilename>");
                return;
            }
            Shell.diskCommand(() => {
                _krnDiskDriver.copyFile(args[0], args[1]);
                _StdOut.putText("File copied to: " + args[1]);
            });
        }
        shellRename(args) {
            if (args.length !== 2) {
                _StdOut.putText("Usage: rename <filename> <newfilename>");
                return;
            }
            Shell.diskCommand(() => {
                _krnDiskDriver.renameFile(args[0], args[1]);
                _StdOut.putText("File renamed to: " + args[1]);
            });
        }
        shellLs(args) {
            if (args.length > 1 ||
                (args.length === 1 &&
                    args[0] !== "-a")) {
                _StdOut.putText("Usage: ls [-a]");
                return;
            }
            Shell.diskCommand(() => {
                var all = args[0] === "-a";
                var files = _krnDiskDriver.listFiles(all);
                if (files.length === 0) {
                    _StdOut.putText("No files.");
                    return;
                }
                for (var file of files) {
                    _StdOut.advanceLine();
                    if (all) {
                        var date = new Date(file.created * 1000);
                        _StdOut.putText(file.name +
                            " | " + file.size + " bytes" +
                            " | " + date.toLocaleString());
                    }
                    else {
                        _StdOut.putText(file.name);
                    }
                }
            });
        }
        shellFormat(args) {
            if (args.length > 1 ||
                (args.length === 1 &&
                    args[0] !== "-quick")) {
                _StdOut.putText("Usage: format [-quick]");
                return;
            }
            var quick = args[0] === "-quick";
            try {
                _krnDiskDriver.formatDisk(quick);
                if (quick) {
                    _StdOut.putText("Quick format completed successfully.");
                }
                else {
                    _StdOut.putText("Disk formatted successfully.");
                }
            }
            catch (error) {
                var message = error instanceof Error
                    ? error.message
                    : String(error);
                _StdOut.putText("Disk error: " + message);
            }
        }
        shellRunAll(args) {
            var residents = _MemoryManager.getResidentProcesses();
            if (residents.length === 0) {
                _StdOut.putText("No resident programs to execute.");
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
            _StdOut.putText(residents.length + " programs scheduled.");
        }
        shellRun(args) {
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
                _StdOut.putText("Process is not in the Resident state.");
                return;
            }
            _Kernel.enqueueProcess(pcb);
            var current = _MemoryManager.currentPCB;
            if (!_CPU.isExecuting &&
                (current === null ||
                    current.state !== "Running")) {
                _Kernel.dispatchNext();
            }
            _StdOut.putText("Process " + pid + " scheduled.");
        }
        // Loads the user program into memory and displays its PID.
        shellLoad(args) {
            var programInput = document.getElementById("taProgramInput").value;
            var priority = 0;
            if (args.length > 1 ||
                (args.length === 1 &&
                    !/^\d+$/.test(args[0]))) {
                _StdOut.putText("Usage: load [priority]");
                return;
            }
            if (args.length === 1) {
                priority = Number(args[0]);
                if (!Number.isSafeInteger(priority) ||
                    priority < 0) {
                    _StdOut.putText("Invalid process priority.");
                    return;
                }
            }
            try {
                var pcb = _MemoryManager.loadProgram(programInput);
                pcb.priority = priority;
                pcb.priority = priority;
                _StdOut.putText("Program loaded. PID: " + pcb.pid);
            }
            catch (error) {
                var message = error instanceof Error
                    ? error.message
                    : String(error);
                _StdOut.putText("Error: " + message);
            }
        }
        shellHelp(args) {
            _StdOut.putText("Commands:");
            for (var i in _OsShell.commandList) {
                _StdOut.advanceLine();
                _StdOut.putText("  " +
                    _OsShell.commandList[i].command +
                    " " +
                    _OsShell.commandList[i].description);
            }
        }
        shellShutdown(args) {
            _StdOut.putText("Shutting down...");
            _Kernel.krnShutdown();
        }
        shellCls(args) {
            _StdOut.clearScreen();
            _StdOut.resetXY();
        }
        shellMan(args) {
            if (args.length > 0) {
                var topic = args[0];
                switch (topic) {
                    case "help":
                        _StdOut.putText("Help displays a list of (hopefully) valid commands.");
                        break;
                    default:
                        _StdOut.putText("No manual entry for " + args[0] + ".");
                }
            }
            else {
                _StdOut.putText("Usage: man <topic>  Please supply a topic.");
            }
        }
        shellTrace(args) {
            if (args.length > 0) {
                var setting = args[0];
                switch (setting) {
                    case "on":
                        if (_Trace && _SarcasticMode) {
                            _StdOut.putText("Trace is already on, doofus.");
                        }
                        else {
                            _Trace = true;
                            _StdOut.putText("Trace ON");
                        }
                        break;
                    case "off":
                        _Trace = false;
                        _StdOut.putText("Trace OFF");
                        break;
                    default:
                        _StdOut.putText("Invalid arguement.  Usage: trace <on | off>.");
                }
            }
            else {
                _StdOut.putText("Usage: trace <on | off>");
            }
        }
        shellRot13(args) {
            if (args.length > 0) {
                _StdOut.putText(args.join(' ') +
                    " = '" +
                    TSOS.Utils.rot13(args.join(' ')) +
                    "'");
            }
            else {
                _StdOut.putText("Usage: rot13 <string>  Please supply a string.");
            }
        }
        shellPrompt(args) {
            if (args.length > 0) {
                _OsShell.promptStr = args[0];
            }
            else {
                _StdOut.putText("Usage: prompt <string>  Please supply a string.");
            }
        }
    }
    TSOS.Shell = Shell;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=shell.js.map