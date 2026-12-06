/* ------------
     Kernel.ts

     Routines for the Operating System, NOT the host.

     This code references page numbers in the text book:
     Operating System Concepts 8th edition by Silberschatz, Galvin, and Gagne.  ISBN 978-0-470-12872-5
     ------------ */
var TSOS;
(function (TSOS) {
    class Kernel {
        //
        // OS Startup and Shutdown Routines
        //
        krnBootstrap() {
            TSOS.Control.hostLog("bootstrap", "host"); // Use hostLog because we ALWAYS want this, even if _Trace is off.
            _MemoryManager = new TSOS.MemoryManager(); // Initialize our global queues.
            _KernelInterruptQueue = new TSOS.Queue(); // A (currently) non-priority queue for interrupt requests (IRQs).
            _KernelBuffers = new Array(); // Buffers... for the kernel.
            _KernelInputQueue = new TSOS.Queue(); // Where device input lands before being processed out somewhere.
            // Initialize the console.
            _Console = new TSOS.Console(); // The command line interface / console I/O device.
            _Console.init();
            // Initialize standard input and output to the _Console.
            _StdIn = _Console;
            _StdOut = _Console;
            // Load the Keyboard Device Driver
            this.krnTrace("Loading the keyboard device driver.");
            _krnKeyboardDriver = new TSOS.DeviceDriverKeyboard(); // Construct it.
            _krnKeyboardDriver.driverEntry(); // Call the driverEntry() initialization routine.
            this.krnTrace(_krnKeyboardDriver.status);
            // Initialize simulated disk hardware.
            _Disk = new TSOS.Disk();
            // Load the disk device driver.
            this.krnTrace("Loading the disk device driver.");
            _krnDiskDriver = new TSOS.DeviceDriverDisk(_Disk);
            _krnDiskDriver.driverEntry();
            this.krnTrace(_krnDiskDriver.status);
            //
            // ... more?
            //
            // Enable the OS Interrupts.  (Not the CPU clock interrupt, as that is done in the hardware sim.)
            this.krnTrace("Enabling the interrupts.");
            this.krnEnableInterrupts();
            // Launch the shell.
            this.krnTrace("Creating and Launching the shell.");
            _OsShell = new TSOS.Shell();
            _OsShell.init();
            // Finally, initiate student testing protocol.
            if (_GLaDOS) {
                _GLaDOS.afterStartup();
            }
        }
        isShutdown = false;
        krnShutdown() {
            if (this.isShutdown) {
                return;
            }
            this.isShutdown = true;
            this.krnTrace("begin shutdown OS");
            // Stop CPU execution.
            _CPU.isExecuting = false;
            // Reset single-step execution.
            _SingleStep = false;
            _StepRequested = false;
            var pcb = _MemoryManager.currentPCB;
            // Save the final process state.
            if (pcb !== null && pcb.state === "Running") {
                pcb.PC = _CPU.PC;
                pcb.IR = _CPU.IR;
                pcb.Acc = _CPU.Acc;
                pcb.Xreg = _CPU.Xreg;
                pcb.Yreg = _CPU.Yreg;
                pcb.Zflag = _CPU.Zflag;
                pcb.state = "Terminated";
                this.krnTrace("Process " + pcb.pid + " terminated during shutdown.");
            }
            // Terminate all remaining processes.
            for (var process of _MemoryManager.residentList) {
                process.state = "Terminated";
                _MemoryManager.releasePartition(process);
            }
            // Empty the ready queue.
            this.readyQueue = [];
            this.quantumCounter = 0;
            // Discard pending interrupts.
            while (_KernelInterruptQueue.getSize() > 0) {
                _KernelInterruptQueue.dequeue();
            }
            // Discard pending keyboard input.
            while (_KernelInputQueue.getSize() > 0) {
                _KernelInputQueue.dequeue();
            }
            // Disable keyboard interrupts.
            this.krnDisableInterrupts();
            // Stop the hardware clock.
            clearInterval(_hardwareClockID);
            // Display the final system state.
            TSOS.Control.updateDisplays();
            this.krnTrace("end shutdown OS");
        }
        krnOnCPUClockPulse() {
            if (this.isShutdown) {
                return;
            }
            // Process pending interrupts first.
            if (_KernelInterruptQueue.getSize() > 0) {
                var interrupt = _KernelInterruptQueue.dequeue();
                this.krnInterruptHandler(interrupt.irq, interrupt.params);
            }
            else if (_CPU.isExecuting) {
                if (!_SingleStep || _StepRequested) {
                    _StepRequested = false;
                    _CPU.cycle();
                    // Count one completed instruction cycle.
                    this.schedulerCycle();
                }
            }
            else {
                _StepRequested = false;
                if (this.readyQueue.length > 0) {
                    this.dispatchNext();
                }
                else {
                    this.krnTrace("Idle");
                }
            }
        }
        //
        // Interrupt Handling
        //
        krnEnableInterrupts() {
            // Keyboard
            TSOS.Devices.hostEnableKeyboardInterrupt();
            // Put more here.
        }
        krnDisableInterrupts() {
            // Keyboard
            TSOS.Devices.hostDisableKeyboardInterrupt();
            // Put more here.
        }
        krnInterruptHandler(irq, params) {
            // This is the Interrupt Handler Routine.  See pages 8 and 560.
            // Trace our entrance here so we can compute Interrupt Latency by analyzing the log file later on. Page 766.
            this.krnTrace("Handling IRQ~" + irq);
            // Invoke the requested Interrupt Service Routine via Switch/Case rather than an Interrupt Vector.
            // TODO: Consider using an Interrupt Vector in the future.
            // Note: There is no need to "dismiss" or acknowledge the interrupts in our design here.
            //       Maybe the hardware simulation will grow to support/require that in the future.
            switch (irq) {
                case TIMER_IRQ:
                    this.krnTimerISR(); // Kernel built-in routine for timers (not the clock).
                    break;
                case KEYBOARD_IRQ:
                    _krnKeyboardDriver.isr(params); // Kernel mode device driver
                    _StdIn.handleInput();
                    break;
                case SYSTEM_CALL_IRQ:
                    try {
                        var x = params[0];
                        var y = params[1];
                        if (x === 1) {
                            _StdOut.putText(String(y));
                        }
                        else if (x === 2) {
                            var text = "";
                            var address = y;
                            var character = _MemoryAccessor.read(address);
                            while (character !== 0) {
                                text += String.fromCharCode(character);
                                address++;
                                character = _MemoryAccessor.read(address);
                            }
                            _StdOut.putText(text);
                        }
                        else {
                            throw new Error("Unsupported system call: X = " + x);
                        }
                    }
                    catch (error) {
                        var message = error instanceof Error
                            ? error.message
                            : String(error);
                        _StdOut.putText("Execution error: " + message);
                        _CPU.isExecuting = false;
                        _KernelInterruptQueue.enqueue(new TSOS.Interrupt(PROCESS_EXIT_IRQ, []));
                    }
                    break;
                case PROCESS_EXIT_IRQ:
                    _CPU.isExecuting = false;
                    var pcb = _MemoryManager.currentPCB;
                    if (pcb !== null) {
                        pcb.PC = _CPU.PC;
                        pcb.IR = _CPU.IR;
                        pcb.Acc = _CPU.Acc;
                        pcb.Xreg = _CPU.Xreg;
                        pcb.Yreg = _CPU.Yreg;
                        pcb.Zflag = _CPU.Zflag;
                        pcb.state = "Terminated";
                        _MemoryManager.releasePartition(pcb);
                        this.krnTrace("Process " + pcb.pid + " terminated.");
                    }
                    _StdOut.advanceLine();
                    this.dispatchNext();
                    if (!_CPU.isExecuting) {
                        _OsShell.putPrompt();
                    }
                    break;
                case CONTEXT_SWITCH_IRQ:
                    this.contextSwitch();
                    break;
                default:
                    this.krnTrapError("Invalid Interrupt Request. irq=" + irq + " params=[" + params + "]");
            }
        }
        krnTerminateCurrentProcess() {
            var pcb = _MemoryManager.currentPCB;
            if (pcb !== null &&
                pcb.state === "Running" &&
                _CPU.isExecuting) {
                _CPU.isExecuting = false;
                _StepRequested = false;
                this.krnTrace("Process " + pcb.pid + " interrupted by Ctrl+C.");
                _StdOut.putText("^C");
                _KernelInterruptQueue.enqueue(new TSOS.Interrupt(PROCESS_EXIT_IRQ, []));
            }
        }
        // Round Robin scheduling
        scheduleAlgorithm = "rr";
        readyQueue = [];
        quantum = 6;
        quantumCounter = 0;
        enqueueProcess(pcb) {
            if (pcb.state !== "Resident") {
                return;
            }
            pcb.state = "Ready";
            this.readyQueue.push(pcb);
            TSOS.Control.hostLog("PID " + pcb.pid + " added to ready queue.", "Scheduler");
        }
        // Save the current CPU registers into a PCB.
        saveContext(pcb) {
            pcb.PC = _CPU.PC;
            pcb.IR = _CPU.IR;
            pcb.Acc = _CPU.Acc;
            pcb.Xreg = _CPU.Xreg;
            pcb.Yreg = _CPU.Yreg;
            pcb.Zflag = _CPU.Zflag;
        }
        // Dispatcher: select the next ready process.
        dispatchNext() {
            this.quantumCounter = 0;
            _StepRequested = false;
            if (this.readyQueue.length === 0) {
                _CPU.isExecuting = false;
                return;
            }
            var selectedIndex = 0;
            // Select the highest-priority process.
            // A lower number represents higher priority.
            if (this.scheduleAlgorithm === "priority") {
                for (var i = 1; i < this.readyQueue.length; i++) {
                    if (this.readyQueue[i].priority <
                        this.readyQueue[selectedIndex].priority) {
                        selectedIndex = i;
                    }
                }
            }
            // Remove the selected process from the queue.
            var pcb = this.readyQueue.splice(selectedIndex, 1)[0];
            // Ensure the selected process is in RAM.
            try {
                _MemoryManager.rollIn(pcb);
            }
            catch (error) {
                var message = error instanceof Error
                    ? error.message
                    : String(error);
                TSOS.Control.hostLog("Swap failed for PID " +
                    pcb.pid + ": " + message, "Swapper");
                pcb.state = "Terminated";
                try {
                    _MemoryManager.releasePartition(pcb);
                }
                catch (cleanupError) {
                    TSOS.Control.hostLog(String(cleanupError), "Swapper");
                }
                this.dispatchNext();
                return;
            }
            _MemoryManager.currentPCB = pcb;
            _MemoryAccessor.setBounds(pcb.base, pcb.limit);
            _CPU.PC = pcb.PC;
            _CPU.IR = pcb.IR;
            _CPU.Acc = pcb.Acc;
            _CPU.Xreg = pcb.Xreg;
            _CPU.Yreg = pcb.Yreg;
            _CPU.Zflag = pcb.Zflag;
            pcb.state = "Running";
            _CPU.isExecuting = true;
            TSOS.Control.hostLog("Dispatching PID " + pcb.pid, "Dispatcher");
        }
        // Save the running process and dispatch the next one.
        contextSwitch() {
            if (this.scheduleAlgorithm !== "rr") {
                return;
            }
            var pcb = _MemoryManager.currentPCB;
            if (!_CPU.isExecuting ||
                pcb === null ||
                pcb.state !== "Running") {
                return;
            }
            if (this.readyQueue.length === 0) {
                this.quantumCounter = 0;
                return;
            }
            this.saveContext(pcb);
            pcb.state = "Ready";
            this.readyQueue.push(pcb);
            TSOS.Control.hostLog("Context switch from PID " + pcb.pid, "Scheduler");
            this.dispatchNext();
        }
        // Called after each completed CPU instruction.
        schedulerCycle() {
            var pcb = _MemoryManager.currentPCB;
            if (pcb === null ||
                pcb.state !== "Running") {
                return;
            }
            pcb.cpuCycles++;
            pcb.turnaroundTime++;
            for (var waiting of this.readyQueue) {
                waiting.waitTime++;
                waiting.turnaroundTime++;
            }
            this.quantumCounter++;
            if (this.scheduleAlgorithm === "rr" &&
                this.quantumCounter >= this.quantum) {
                this.quantumCounter = 0;
                if (_CPU.isExecuting &&
                    this.readyQueue.length > 0) {
                    _KernelInterruptQueue.enqueue(new TSOS.Interrupt(CONTEXT_SWITCH_IRQ, []));
                }
            }
        }
        killProcess(pid) {
            var pcb = _MemoryManager.getPCB(pid);
            if (pcb === null ||
                pcb.state === "Terminated") {
                return false;
            }
            // Terminate the currently running process.
            if (pcb.state === "Running") {
                if (_CPU.isExecuting) {
                    _CPU.isExecuting = false;
                    _StepRequested = false;
                    _KernelInterruptQueue.enqueue(new TSOS.Interrupt(PROCESS_EXIT_IRQ, []));
                }
            }
            else {
                // Remove the process from the ready queue.
                this.readyQueue = this.readyQueue.filter(process => process.pid !== pid);
                pcb.state = "Terminated";
                _MemoryManager.releasePartition(pcb);
            }
            TSOS.Control.hostLog("Kill requested for PID " + pid, "Kernel");
            return true;
        }
        killAllProcesses() {
            var current = _MemoryManager.currentPCB;
            if (current !== null &&
                current.state === "Running") {
                this.saveContext(current);
            }
            _CPU.isExecuting = false;
            _StepRequested = false;
            this.readyQueue = [];
            this.quantumCounter = 0;
            for (var pcb of _MemoryManager.residentList) {
                pcb.state = "Terminated";
                _MemoryManager.releasePartition(pcb);
            }
            // Remove obsolete process-related interrupts.
            var remaining = [];
            while (_KernelInterruptQueue.getSize() > 0) {
                var interrupt = _KernelInterruptQueue.dequeue();
                if (interrupt.irq !== PROCESS_EXIT_IRQ &&
                    interrupt.irq !== CONTEXT_SWITCH_IRQ &&
                    interrupt.irq !== SYSTEM_CALL_IRQ) {
                    remaining.push(interrupt);
                }
            }
            for (var pendingInterrupt of remaining) {
                _KernelInterruptQueue.enqueue(pendingInterrupt);
            }
            TSOS.Control.hostLog("All processes terminated.", "Kernel");
        }
        clearMemory() {
            // Do not clear memory during active execution.
            if (_CPU.isExecuting ||
                this.readyQueue.length > 0 ||
                (_MemoryManager.currentPCB !== null &&
                    _MemoryManager.currentPCB.state === "Running")) {
                return false;
            }
            this.killAllProcesses();
            _Memory.init();
            _MemoryAccessor.setBounds(0, 256);
            _MemoryManager.currentPCB = null;
            _CPU.init();
            return true;
        }
        krnTimerISR() {
            // The built-in TIMER (not clock) Interrupt Service Routine (as opposed to an ISR coming from a device driver). {
            // Check multiprogramming parameters and enforce quanta here. Call the scheduler / context switch here if necessary.
            // Or do it elsewhere in the Kernel. We don't really need this.
        }
        //
        // System Calls... that generate software interrupts via tha Application Programming Interface library routines.
        //
        // Some ideas:
        // - ReadConsole
        // - WriteConsole
        // - CreateProcess
        // - ExitProcess
        // - WaitForProcessToExit
        // - CreateFile
        // - OpenFile
        // - ReadFile
        // - WriteFile
        // - CloseFile
        //
        // OS Utility Routines
        //
        krnTrace(msg) {
            // Check globals to see if trace is set ON.  If so, then (maybe) log the message.
            if (_Trace) {
                if (msg === "Idle") {
                    // We can't log every idle clock pulse because it would quickly lag the browser quickly.
                    if (_OSclock % 10 == 0) {
                        // Check the CPU_CLOCK_INTERVAL in globals.ts for an
                        // idea of the tick rate and adjust this line accordingly.
                        TSOS.Control.hostLog(msg, "OS");
                    }
                }
                else {
                    TSOS.Control.hostLog(msg, "OS");
                }
            }
        }
        krnTrapError(msg) {
            TSOS.Control.hostLog("OS ERROR - TRAP: " + msg);
            // Create a blue screen of death.
            _DrawingContext.fillStyle = "blue";
            _DrawingContext.fillRect(0, 0, _Canvas.width, _Canvas.height);
            _DrawingContext.fillStyle = "white";
            _DrawingContext.font = "20px Arial";
            _DrawingContext.fillText("FumOS has encountered a fatal error.", 30, 100);
            _DrawingContext.fillText("ERROR: " + msg, 30, 140);
            _DrawingContext.fillText("System halted.", 30, 180);
            this.krnShutdown();
        }
    }
    TSOS.Kernel = Kernel;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=kernel.js.map