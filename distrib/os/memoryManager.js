var TSOS;
(function (TSOS) {
    class MemoryManager {
        currentPCB = null;
        residentList = [];
        partitions = [
            false, false, false
        ];
        nextPID = 0;
        loadProgram(program) {
            if (!/^[0-9a-fA-F ]+$/.test(program)) {
                throw new Error("Program must contain only hexadecimal digits and spaces.");
            }
            var hex = program
                .replace(/ /g, "")
                .toUpperCase();
            if (hex.length === 0) {
                throw new Error("No program entered.");
            }
            if (hex.length % 2 !== 0) {
                throw new Error("Each byte must contain two hex digits.");
            }
            if (hex.length > 512) {
                throw new Error("Program exceeds 256 bytes.");
            }
            // Pad the program to a complete partition.
            var image = hex.padEnd(512, "0");
            var pcb = new TSOS.PCB(this.nextPID);
            var segment = this.partitions.indexOf(false);
            if (segment !== -1) {
                // Load directly into physical memory.
                this.loadImageIntoMemory(pcb, image, segment);
            }
            else {
                // Physical memory is full.
                if (!_krnDiskDriver ||
                    !_krnDiskDriver.isFormatted()) {
                    throw new Error("Memory is full. Format the disk to enable swapping.");
                }
                var name = ".fumos-swap-" + pcb.pid;
                _krnDiskDriver.createSwapFile(name, image);
                pcb.swapFile = name;
                pcb.location = "Disk";
                pcb.segment = -1;
                pcb.base = -1;
                pcb.limit = 256;
                TSOS.Control.hostLog("PID " + pcb.pid +
                    " loaded onto disk.", "Swapper");
            }
            this.nextPID++;
            pcb.state = "Resident";
            this.residentList.push(pcb);
            if (!_CPU.isExecuting &&
                (this.currentPCB === null ||
                    this.currentPCB.state !== "Running")) {
                this.currentPCB = pcb;
            }
            return pcb;
        }
        // Copy a complete memory image into RAM.
        loadImageIntoMemory(pcb, image, segment) {
            if (!/^[0-9A-F]{512}$/.test(image)) {
                throw new Error("Invalid process memory image.");
            }
            var base = segment * 256;
            for (var i = 0; i < 256; i++) {
                _Memory.bytes[base + i] =
                    parseInt(image.substring(i * 2, i * 2 + 2), 16);
            }
            this.partitions[segment] = true;
            pcb.segment = segment;
            pcb.base = base;
            pcb.limit = 256;
            pcb.location = "Memory";
            pcb.swapFile = "";
        }
        // Read a process's entire physical partition.
        getMemoryImage(pcb) {
            if (pcb.location !== "Memory") {
                throw new Error("Process is not in physical memory.");
            }
            return _Memory.bytes
                .slice(pcb.base, pcb.base + 256)
                .map(byte => byte.toString(16)
                .toUpperCase()
                .padStart(2, "0"))
                .join("");
        }
        // Roll a process out of RAM and onto disk.
        rollOut(pcb) {
            if (pcb.location !== "Memory" ||
                pcb.state === "Running" ||
                pcb.state === "Terminated") {
                throw new Error("Process cannot be swapped out.");
            }
            var image = this.getMemoryImage(pcb);
            var name = ".fumos-swap-" + pcb.pid;
            _krnDiskDriver.createSwapFile(name, image);
            this.partitions[pcb.segment] = false;
            pcb.swapFile = name;
            pcb.location = "Disk";
            pcb.segment = -1;
            pcb.base = -1;
            TSOS.Control.hostLog("Rolled out PID " + pcb.pid, "Swapper");
        }
        // Roll a process into free physical memory,
        // or exchange its disk image with a victim.
        rollIn(pcb) {
            if (pcb.location === "Memory") {
                return;
            }
            if (pcb.location !== "Disk" ||
                !pcb.swapFile) {
                throw new Error("Process has no valid swap file.");
            }
            var swapName = pcb.swapFile;
            var image = _krnDiskDriver.readSwapFile(swapName);
            var segment = this.partitions.indexOf(false);
            if (segment !== -1) {
                // A partition is available.
                _krnDiskDriver.deleteSwapFile(swapName);
                this.loadImageIntoMemory(pcb, image, segment);
            }
            else {
                // Find a process that is not running.
                var victim = this.residentList.find(process => process.pid !== pcb.pid &&
                    process.location === "Memory" &&
                    (process.state === "Ready" ||
                        process.state === "Resident"));
                if (!victim) {
                    throw new Error("No eligible process to swap out.");
                }
                segment = victim.segment;
                var victimImage = this.getMemoryImage(victim);
                // Reuse the incoming process's disk
                // space for the outgoing process.
                _krnDiskDriver.replaceSwapFile(swapName, victimImage);
                victim.swapFile = swapName;
                victim.location = "Disk";
                victim.segment = -1;
                victim.base = -1;
                TSOS.Control.hostLog("Rolled out PID " + victim.pid, "Swapper");
                this.loadImageIntoMemory(pcb, image, segment);
            }
            TSOS.Control.hostLog("Rolled in PID " + pcb.pid, "Swapper");
        }
        getPCB(pid) {
            return this.residentList.find(pcb => pcb.pid === pid) || null;
        }
        releasePartition(pcb) {
            if (pcb.location === "Disk") {
                if (pcb.swapFile) {
                    _krnDiskDriver.deleteSwapFile(pcb.swapFile);
                }
                pcb.swapFile = "";
            }
            else if (pcb.location === "Memory") {
                if (pcb.segment >= 0 &&
                    pcb.segment < 3) {
                    this.partitions[pcb.segment] =
                        false;
                }
            }
            pcb.location = "None";
        }
        getResidentProcesses() {
            return this.residentList.filter(pcb => pcb.state === "Resident");
        }
    }
    TSOS.MemoryManager = MemoryManager;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=memoryManager.js.map