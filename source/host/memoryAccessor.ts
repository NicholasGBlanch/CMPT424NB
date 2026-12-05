module TSOS {

    export class MemoryAccessor {

        public base: number = 0;
        public limit: number = 256;

        constructor(private memory: Memory) {}

        public setBounds(base: number, limit: number): void {

            if (!Number.isInteger(base) ||
                !Number.isInteger(limit) ||
                base < 0 ||
                limit <= 0 ||
                base + limit > this.memory.size) {

                throw new Error("Invalid memory bounds.");
            }

            this.base = base;
            this.limit = limit;
        }

        public read(address: number): number {

            var physicalAddress = this.translate(address);

            return this.memory.bytes[physicalAddress];
        }

        public write(address: number, value: number): void {

            var physicalAddress = this.translate(address);

            if (!Number.isInteger(value) ||
                value < 0 ||
                value > 255) {

                throw new Error("Invalid byte value: " + value);
            }

            this.memory.bytes[physicalAddress] = value;
        }

        private translate(address: number): number {

            if (!Number.isInteger(address) ||
                address < 0 ||
                address >= this.limit) {

                throw new Error(
                    "Memory access violation: " + address
                );
            }

            var physicalAddress = this.base + address;

            if (physicalAddress >= this.memory.size) {

                throw new Error(
                    "Physical memory address out of bounds."
                );
            }

            return physicalAddress;
        }
    }
}