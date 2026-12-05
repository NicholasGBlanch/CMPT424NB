var TSOS;
(function (TSOS) {
    class Disk {
        tracks = 4;
        sectors = 8;
        blocks = 8;
        blockSize = 64;
        headerSize = 4;
        dataSize = 60;
        formatted = false;
        revision = 0;
        prefix = "FumOS.disk.";
        constructor() {
            this.formatted =
                localStorage.getItem(this.prefix + "formatted") === "true";
        }
        // Generate a Track:Sector:Block address.
        makeKey(track, sector, block) {
            return track + ":" +
                sector + ":" +
                block;
        }
        getAllKeys() {
            var keys = [];
            for (var t = 0; t < this.tracks; t++) {
                for (var s = 0; s < this.sectors; s++) {
                    for (var b = 0; b < this.blocks; b++) {
                        keys.push(this.makeKey(t, s, b));
                    }
                }
            }
            return keys;
        }
        isValidKey(key) {
            return /^[0-3]:[0-7]:[0-7]$/.test(key);
        }
        readBlock(key) {
            if (!this.isValidKey(key)) {
                throw new Error("Invalid disk address: " + key);
            }
            var value = localStorage.getItem(this.prefix + key);
            if (value === null) {
                return "00".repeat(this.blockSize);
            }
            if (!/^[0-9A-Fa-f]{128}$/.test(value)) {
                throw new Error("Corrupted disk block: " + key);
            }
            return value.toUpperCase();
        }
        writeBlock(key, data) {
            if (!this.isValidKey(key)) {
                throw new Error("Invalid disk address: " + key);
            }
            if (!/^[0-9A-Fa-f]{128}$/.test(data)) {
                throw new Error("Disk blocks must contain 64 hexadecimal bytes.");
            }
            localStorage.setItem(this.prefix + key, data.toUpperCase());
            this.revision++;
        }
        format(quick = false) {
            if (quick && !this.formatted) {
                throw new Error("Disk must be fully formatted first.");
            }
            var keys = this.getAllKeys();
            for (var key of keys) {
                if (quick) {
                    // Reset metadata but preserve payload.
                    var previous = this.readBlock(key);
                    this.writeBlock(key, "00000000" +
                        previous.substring(8));
                }
                else {
                    // Clear all 64 bytes.
                    this.writeBlock(key, "00".repeat(this.blockSize));
                }
            }
            localStorage.setItem(this.prefix + "formatted", "true");
            this.formatted = true;
            this.revision++;
        }
    }
    TSOS.Disk = Disk;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=disk.js.map