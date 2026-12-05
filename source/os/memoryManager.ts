module TSOS {

    export class MemoryManager {

        public currentPCB: PCB | null = null;

        public residentList: PCB[] = [];

        public partitions: boolean[] = [
            false, false, false
        ];

        private nextPID: number = 0;

        public loadProgram(program: string): PCB {

            if (!/^[0-9a-fA-F ]+$/.test(program)) {

                throw new Error(
                    "Program must contain only hexadecimal digits and spaces."
                );
            }

            var hex = program.replace(/ /g, "");

            if (hex.length === 0) {
                throw new Error("No program entered.");
            }

            if (hex.length % 2 !== 0) {
                throw new Error(
                    "Each byte must contain two hex digits."
                );
            }

            var byteCount = hex.length / 2;

            if (byteCount > 256) {
                throw new Error("Program exceeds 256 bytes.");
            }

            // Find an available memory partition.
            var segment = this.partitions.indexOf(false);

            if (segment === -1) {
                throw new Error(
                    "Memory is full. No available partitions."
                );
            }

            var base = segment * 256;

            // Clear only the selected partition.
            for (var i = 0; i < 256; i++) {
                _Memory.bytes[base + i] = 0;
            }

            // Copy the program into its partition.
            for (var i = 0; i < byteCount; i++) {

                var byteText = hex.substring(
                    i * 2,
                    i * 2 + 2
                );

                var value = parseInt(byteText, 16);

                _Memory.bytes[base + i] = value;
            }

            // Create a new process.
            var pcb = new PCB(this.nextPID++);

            pcb.segment = segment;
            pcb.base = base;
            pcb.limit = 256;
            pcb.location = "Memory";
            pcb.state = "Resident";

            // Mark the partition as occupied.
            this.partitions[segment] = true;

            this.residentList.push(pcb);

            // Display the loaded process when CPU is idle.
            if (!_CPU.isExecuting &&
                (this.currentPCB === null ||
                 this.currentPCB.state !== "Running")) {

                this.currentPCB = pcb;
            }

            return pcb;
        }

        public getPCB(pid: number): PCB | null {

            for (var pcb of this.residentList) {

                if (pcb.pid === pid) {
                    return pcb;
                }
            }

            return null;
        }

        public releasePartition(pcb: PCB): void {

            if (pcb.location !== "Memory") {
                return;
            }

            if (pcb.segment >= 0 && pcb.segment < 3) {

                this.partitions[pcb.segment] = false;

                pcb.location = "None";
            }
        }

        public getResidentProcesses(): PCB[] {

            return this.residentList.filter(
                pcb => pcb.state === "Resident"
            );
        }
    }
}