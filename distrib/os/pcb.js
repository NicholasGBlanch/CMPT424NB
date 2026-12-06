var TSOS;
(function (TSOS) {
    class PCB {
        pid;
        state = "Resident";
        // CPU registers
        PC = 0;
        IR = 0;
        Acc = 0;
        Xreg = 0;
        Yreg = 0;
        Zflag = 0;
        // Memory management
        segment = 0;
        base = 0;
        limit = 256;
        location = "Memory";
        swapFile = "";
        // Scheduling
        priority = 0;
        turnaroundTime = 0;
        waitTime = 0;
        cpuCycles = 0;
        constructor(pid) {
            this.pid = pid;
        }
    }
    TSOS.PCB = PCB;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=pcb.js.map