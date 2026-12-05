var TSOS;
(function (TSOS) {
    class MemoryAccessor {
        memory;
        base = 0;
        limit = 256;
        constructor(memory) {
            this.memory = memory;
        }
        setBounds(base, limit) {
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
        read(address) {
            var physicalAddress = this.translate(address);
            return this.memory.bytes[physicalAddress];
        }
        write(address, value) {
            var physicalAddress = this.translate(address);
            if (!Number.isInteger(value) ||
                value < 0 ||
                value > 255) {
                throw new Error("Invalid byte value: " + value);
            }
            this.memory.bytes[physicalAddress] = value;
        }
        translate(address) {
            if (!Number.isInteger(address) ||
                address < 0 ||
                address >= this.limit) {
                throw new Error("Memory access violation: " + address);
            }
            var physicalAddress = this.base + address;
            if (physicalAddress >= this.memory.size) {
                throw new Error("Physical memory address out of bounds.");
            }
            return physicalAddress;
        }
    }
    TSOS.MemoryAccessor = MemoryAccessor;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=memoryAccessor.js.map