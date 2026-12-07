/* ------------
     Control.ts

     Routines for the hardware simulation, NOT for our client OS itself.
     These are static because we are never going to instantiate them, because they represent the hardware.
     In this manner, it's A LITTLE BIT like a hypervisor, in that the Document environment inside a browser
     is the "bare metal" (so to speak) for which we write code that hosts our client OS.
     But that analogy only goes so far, and the lines are blurred, because we are using TypeScript/JavaScript
     in both the host and client environments.

     This (and other host/simulation scripts) is the only place that we should see "web" code, such as
     DOM manipulation and event handling, and so on.  (Index.html is -- obviously -- the only place for markup.)

     This code references page numbers in the text book:
     Operating System Concepts 8th edition by Silberschatz, Galvin, and Gagne.  ISBN 978-0-470-12872-5
     ------------ */
//
// Control Services
//
var TSOS;
(function (TSOS) {
    class Control {
        static activityTimer;
        static showCpuActivity() {
            const track = document.getElementById("gallopTrack");
            if (!track)
                return;
            track.classList.add("running");
            track.setAttribute("aria-label", "CPU executing");
            window.clearTimeout(Control.activityTimer);
            Control.activityTimer = window.setTimeout(() => {
                track.classList.remove("running");
                track.setAttribute("aria-label", "CPU idle");
            }, CPU_CLOCK_INTERVAL * 4);
        }
        static hostInit() {
            // This is called from index.html's onLoad event via the onDocumentLoad function pointer.
            // Get a global reference to the canvas.  TODO: Should we move this stuff into a Display Device Driver?
            _Canvas = document.getElementById('display');
            // Get a global reference to the drawing context.
            _DrawingContext = _Canvas.getContext("2d");
            // Enable the added-in canvas text functions (see canvastext.ts for provenance and details).
            TSOS.CanvasTextFunctions.enable(_DrawingContext); // Text functionality is now built in to the HTML5 canvas. But this is old-school, and fun, so we'll keep it.
            // Clear the log text box.
            // Use the TypeScript cast to HTMLInputElement
            document.getElementById("taHostLog").value = "";
            // Set focus on the start button.
            // Use the TypeScript cast to HTMLInputElement
            document.getElementById("btnStartOS").focus();
            // Check for our testing and enrichment core, which
            // may be referenced here (from index.html) as function Glados().
            if (typeof Glados === "function") {
                // function Glados() is here, so instantiate Her into
                // the global (and properly capitalized) _GLaDOS variable.
                _GLaDOS = new Glados();
                _GLaDOS.init();
            }
            // Update the taskbar clock.
            Control.updateDateTime();
            setInterval(Control.updateDateTime, 1000);
        }
        static updateDateTime() {
            var dateTime = document.getElementById("dateTime");
            var now = new Date();
            dateTime.innerHTML = now.toLocaleString();
        }
        static hostSingleStepChange(checkbox) {
            _SingleStep = checkbox.checked;
            _StepRequested = false;
            if (_CPU) {
                document.getElementById("display").focus();
            }
        }
        static hostStepClick() {
            if (_CPU && _CPU.isExecuting && _SingleStep) {
                _StepRequested = true;
            }
        }
        static lastDiskRevision = -1;
        static updateDiskDisplay() {
            var display = document.getElementById("diskDisplay");
            if (!display || !_Disk) {
                return;
            }
            if (!_Disk.formatted) {
                display.textContent =
                    "Disk is not formatted. Use format.";
                return;
            }
            if (Control.lastDiskRevision === _Disk.revision) {
                return;
            }
            var rows = [];
            rows.push("TSB     Used    Next      Data");
            rows.push("-".repeat(100));
            for (var key of _Disk.getAllKeys()) {
                var block = _Disk.readBlock(key);
                var used = block.substring(0, 2) === "01";
                var pointer = block.substring(2, 8);
                var next = pointer.substring(0, 2) +
                    ":" + pointer.substring(2, 4) +
                    ":" + pointer.substring(4, 6);
                var data = block.substring(8);
                rows.push(key.padEnd(8) +
                    (used ? "Yes" : "No").padEnd(8) +
                    next.padEnd(10) +
                    data.match(/.{1,2}/g).join(" "));
            }
            display.textContent =
                rows.join("\n");
            Control.lastDiskRevision =
                _Disk.revision;
        }
        static updateDisplays() {
            Control.updateDiskDisplay();
            if (!_CPU || !_Memory || !_MemoryManager) {
                return;
            }
            var hex = (value) => {
                return value.toString(16).toUpperCase().padStart(2, "0");
            };
            var cpuDisplay = document.getElementById("cpuDisplay");
            var pcbDisplay = document.getElementById("pcbDisplay");
            var memoryDisplay = document.getElementById("memoryDisplay");
            if (cpuDisplay) {
                cpuDisplay.textContent =
                    "PC: " + hex(_CPU.PC) +
                        "  IR: " + hex(_CPU.IR) +
                        "  Acc: " + hex(_CPU.Acc) +
                        "  X: " + hex(_CPU.Xreg) +
                        "  Y: " + hex(_CPU.Yreg) +
                        "  Z: " + _CPU.Zflag +
                        "\nExecuting: " + _CPU.isExecuting;
            }
            var pcb = _MemoryManager.currentPCB;
            if (pcbDisplay) {
                if (pcb === null) {
                    pcbDisplay.textContent = "No program loaded.";
                }
                else {
                    pcbDisplay.textContent =
                        "PID: " + pcb.pid +
                            "  State: " + pcb.state +
                            "\nPC: " + hex(pcb.PC) +
                            "  IR: " + hex(pcb.IR) +
                            "  Acc: " + hex(pcb.Acc) +
                            "  X: " + hex(pcb.Xreg) +
                            "  Y: " + hex(pcb.Yreg) +
                            "  Z: " + pcb.Zflag;
                }
            }
            var processQueueDisplay = document.getElementById("processQueueDisplay");
            if (processQueueDisplay && _Kernel) {
                var processRows = [];
                var scheduleName = "";
                switch (_Kernel.scheduleAlgorithm) {
                    case "rr":
                        scheduleName = "Round Robin";
                        break;
                    case "fcfs":
                        scheduleName = "First Come, First Served";
                        break;
                    case "priority":
                        scheduleName = "Non-preemptive Priority";
                        break;
                }
                processRows.push("Scheduler: " + scheduleName);
                processRows.push("Quantum: " + _Kernel.quantum +
                    " | Used: " + _Kernel.quantumCounter);
                processRows.push("");
                processRows.push("Ready Queue: " +
                    _Kernel.readyQueue.map(pcb => pcb.pid).join(" -> "));
                processRows.push("");
                processRows.push("PID".padEnd(6) +
                    "State".padEnd(13) +
                    "Location".padEnd(10) +
                    "Segment".padEnd(9) +
                    "Base".padEnd(8) +
                    "Limit".padEnd(8) +
                    "Priority".padEnd(10) +
                    "CPU".padEnd(6) +
                    "Wait".padEnd(7) +
                    "Turnaround");
                for (var process of _MemoryManager.residentList) {
                    processRows.push(String(process.pid).padEnd(6) +
                        process.state.padEnd(13) +
                        process.location.padEnd(10) +
                        String(process.segment).padEnd(9) +
                        (process.location === "Memory"
                            ? process.base.toString(16)
                                .toUpperCase()
                                .padStart(4, "0")
                            : "N/A").padEnd(8) +
                        String(process.limit).padEnd(8) +
                        String(process.priority).padEnd(10) +
                        String(process.cpuCycles).padEnd(6) +
                        String(process.waitTime).padEnd(7) +
                        String(process.turnaroundTime));
                }
                processQueueDisplay.textContent =
                    processRows.join("\n");
            }
            if (memoryDisplay) {
                var rows = [];
                for (var address = 0; address < _Memory.size; address += 16) {
                    var bytes = [];
                    for (var offset = 0; offset < 16; offset++) {
                        bytes.push(hex(_Memory.bytes[address + offset]));
                    }
                    rows.push(address.toString(16).toUpperCase().padStart(4, "0") +
                        ": " + bytes.join(" "));
                }
                memoryDisplay.textContent = rows.join("\n");
            }
        }
        static hostLog(msg, source = "?") {
            // Note the OS CLOCK.
            var clock = _OSclock;
            // Note the REAL clock in milliseconds since January 1, 1970.
            var now = new Date().getTime();
            // Build the log string.
            var str = "({ clock:" + clock + ", source:" + source + ", msg:" + msg + ", now:" + now + " })" + "\n";
            // Update the log console.
            var taLog = document.getElementById("taHostLog");
            taLog.value = str + taLog.value;
            // TODO in the future: Optionally update a log database or some streaming service.
        }
        //
        // Host Events
        //
        static hostBtnStartOS_click(btn) {
            // Disable the (passed-in) start button...
            btn.disabled = true;
            // .. enable the Halt and Reset buttons ...
            document.getElementById("btnHaltOS").disabled = false;
            document.getElementById("btnReset").disabled = false;
            // .. set focus on the OS console display ...
            document.getElementById("display").focus();
            // ... Create and initialize the CPU (because it's part of the hardware)  ...
            _CPU = new TSOS.Cpu(); // Note: We could simulate multi-core systems by instantiating more than one instance of the CPU here.
            _CPU.init(); //       There's more to do, like dealing with scheduling and such, but this would be a start. Pretty cool.
            _Memory = new TSOS.Memory();
            _MemoryAccessor = new TSOS.MemoryAccessor(_Memory);
            // ... then set the host clock pulse ...
            _hardwareClockID = setInterval(TSOS.Devices.hostClockPulse, CPU_CLOCK_INTERVAL);
            // .. and call the OS Kernel Bootstrap routine.
            _Kernel = new TSOS.Kernel();
            _Kernel.krnBootstrap(); // _GLaDOS.afterStartup() will get called in there, if configured.
        }
        static hostBtnHaltOS_click(btn) {
            Control.hostLog("Emergency halt", "host");
            Control.hostLog("Attempting Kernel shutdown.", "host");
            // Call the OS shutdown routine.
            _Kernel.krnShutdown();
            // Stop the interval that's simulating our clock pulse.
            clearInterval(_hardwareClockID);
            // TODO: Is there anything else we need to do here?
        }
        static hostBtnReset_click(btn) {
            // The easiest and most thorough way to do this is to reload (not refresh) the document.
            location.reload();
        }
    }
    TSOS.Control = Control;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=control.js.map