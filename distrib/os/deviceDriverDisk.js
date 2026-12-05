var TSOS;
(function (TSOS) {
    class DeviceDriverDisk extends TSOS.DeviceDriver {
        disk;
        END = "000000";
        constructor(disk) {
            super();
            this.disk = disk;
            this.driverEntry =
                this.krnDiskDriverEntry;
        }
        krnDiskDriverEntry() {
            this.status = "loaded";
        }
        isFormatted() {
            return this.disk.formatted;
        }
        formatDisk(quick = false) {
            this.disk.format(quick);
            TSOS.Control.hostLog(quick
                ? "Quick disk format completed."
                : "Full disk format completed.", "Disk Driver");
        }
        readBlock(key) {
            if (!this.disk.formatted) {
                throw new Error("Disk is not formatted.");
            }
            return this.disk.readBlock(key);
        }
        writeBlock(key, data) {
            if (!this.disk.formatted) {
                throw new Error("Disk is not formatted.");
            }
            this.disk.writeBlock(key, data);
        }
        getDirectoryKeys() {
            return this.disk.getAllKeys().filter(key => key.startsWith("0:") &&
                key !== "0:0:0");
        }
        getDataKeys() {
            return this.disk.getAllKeys().filter(key => !key.startsWith("0:"));
        }
        // Convert a number to hexadecimal.
        hex(value, length) {
            return value.toString(16)
                .toUpperCase()
                .padStart(length, "0");
        }
        // Convert text to UTF-8 hexadecimal bytes.
        encode(text) {
            return Array.from(new TextEncoder().encode(text)).map(byte => this.hex(byte, 2)).join("");
        }
        // Convert hexadecimal bytes back to text.
        decode(hex) {
            var bytes = [];
            for (var i = 0; i < hex.length; i += 2) {
                bytes.push(parseInt(hex.substring(i, i + 2), 16));
            }
            return new TextDecoder().decode(new Uint8Array(bytes));
        }
        encodePointer(key) {
            return key.split(":").map(part => this.hex(Number(part), 2)).join("");
        }
        decodePointer(pointer) {
            return [
                parseInt(pointer.substring(0, 2), 16),
                parseInt(pointer.substring(2, 4), 16),
                parseInt(pointer.substring(4, 6), 16)
            ].join(":");
        }
        isUsed(key) {
            return this.readBlock(key)
                .substring(0, 2) === "01";
        }
        validateFilename(name) {
            if (!name ||
                /\s/.test(name) ||
                name.includes('"') ||
                this.encode(name).length > 106) {
                throw new Error("Invalid filename. Maximum 53 UTF-8 bytes, no spaces or quotes.");
            }
        }
        // Directory payload:
        // 1 byte: filename length
        // 2 bytes: file size
        // 4 bytes: creation timestamp
        // 53 bytes: filename and padding
        makeDirectoryEntry(name, size, created, firstBlock) {
            var encodedName = this.encode(name);
            var payload = this.hex(encodedName.length / 2, 2) +
                this.hex(size, 4) +
                this.hex(created, 8) +
                encodedName;
            return "01" +
                firstBlock +
                payload.padEnd(120, "0");
        }
        getEntry(key) {
            var block = this.readBlock(key);
            var length = parseInt(block.substring(8, 10), 16);
            return {
                key: key,
                name: this.decode(block.substring(22, 22 + length * 2)),
                size: parseInt(block.substring(10, 14), 16),
                created: parseInt(block.substring(14, 22), 16),
                firstBlock: block.substring(2, 8)
            };
        }
        findEntry(name) {
            for (var key of this.getDirectoryKeys()) {
                if (this.isUsed(key)) {
                    var entry = this.getEntry(key);
                    if (entry.name === name) {
                        return entry;
                    }
                }
            }
            return null;
        }
        requireEntry(name) {
            var entry = this.findEntry(name);
            if (entry === null) {
                throw new Error("File not found: " + name);
            }
            return entry;
        }
        // Follow a linked chain of data blocks.
        getChain(pointer) {
            var chain = [];
            while (pointer !== this.END) {
                var key = this.decodePointer(pointer);
                if (!this.getDataKeys().includes(key) ||
                    chain.includes(key) ||
                    !this.isUsed(key)) {
                    throw new Error("Invalid or corrupted file chain.");
                }
                chain.push(key);
                pointer = this.readBlock(key)
                    .substring(2, 8);
            }
            return chain;
        }
        // Mark a block free without destroying its payload.
        releaseBlock(key) {
            var previous = this.readBlock(key);
            this.writeBlock(key, "00" + previous.substring(2));
        }
        createFile(name) {
            this.validateFilename(name);
            if (this.findEntry(name) !== null) {
                throw new Error("File already exists: " + name);
            }
            var directoryKey = this.getDirectoryKeys().find(key => !this.isUsed(key));
            var dataKey = this.getDataKeys().find(key => !this.isUsed(key));
            if (!directoryKey || !dataKey) {
                throw new Error("Insufficient disk space.");
            }
            var created = Math.floor(Date.now() / 1000);
            // Allocate one empty data block.
            this.writeBlock(dataKey, "01" + this.END + "00".repeat(60));
            this.writeBlock(directoryKey, this.makeDirectoryEntry(name, 0, created, this.encodePointer(dataKey)));
        }
        readFile(name) {
            var entry = this.requireEntry(name);
            var chain = this.getChain(entry.firstBlock);
            if (entry.size > chain.length * 60) {
                throw new Error("File size exceeds its allocated blocks.");
            }
            var data = "";
            for (var key of chain) {
                data += this.readBlock(key)
                    .substring(8);
            }
            return this.decode(data.substring(0, entry.size * 2));
        }
        getLinkedEntries(firstBlock) {
            return this.listFiles(true).filter(entry => entry.firstBlock === firstBlock);
        }
        linkFile(source, destination) {
            var entry = this.requireEntry(source);
            this.validateFilename(destination);
            if (this.findEntry(destination) !== null) {
                throw new Error("File already exists: " + destination);
            }
            var directoryKey = this.getDirectoryKeys().find(key => !this.isUsed(key));
            if (!directoryKey) {
                throw new Error("No available directory entries.");
            }
            // Create another directory entry pointing
            // to the same underlying data blocks.
            this.writeBlock(directoryKey, this.makeDirectoryEntry(destination, entry.size, entry.created, entry.firstBlock));
        }
        writeFile(name, text) {
            var entry = this.requireEntry(name);
            var encoded = this.encode(text);
            var size = encoded.length / 2;
            var required = Math.max(1, Math.ceil(size / 60));
            var oldChain = this.getChain(entry.firstBlock);
            var available = this.getDataKeys().filter(key => !this.isUsed(key));
            var candidates = oldChain.concat(available);
            if (candidates.length < required) {
                throw new Error("Insufficient disk space.");
            }
            // Reserve enough blocks before writing.
            var selected = candidates.slice(0, required);
            for (var i = 0; i < selected.length; i++) {
                var pointer = i + 1 < selected.length
                    ? this.encodePointer(selected[i + 1])
                    : this.END;
                var payload = encoded.substring(i * 120, (i + 1) * 120);
                payload = payload.padEnd(120, "0");
                this.writeBlock(selected[i], "01" + pointer + payload);
            }
            // Release previously allocated surplus blocks.
            for (var key of oldChain) {
                if (!selected.includes(key)) {
                    this.releaseBlock(key);
                }
            }
            // Update metadata for every hard link.
            var links = this.getLinkedEntries(entry.firstBlock);
            for (var linkedEntry of links) {
                this.writeBlock(linkedEntry.key, this.makeDirectoryEntry(linkedEntry.name, size, linkedEntry.created, this.encodePointer(selected[0])));
            }
        }
        deleteFile(name) {
            var entry = this.requireEntry(name);
            var links = this.getLinkedEntries(entry.firstBlock);
            // Only release data when deleting the final link.
            if (links.length === 1) {
                var chain = this.getChain(entry.firstBlock);
                for (var key of chain) {
                    this.releaseBlock(key);
                }
            }
            // Release this directory entry.
            this.releaseBlock(entry.key);
        }
        copyFile(source, destination) {
            var contents = this.readFile(source);
            this.createFile(destination);
            try {
                this.writeFile(destination, contents);
            }
            catch (error) {
                this.deleteFile(destination);
                throw error;
            }
        }
        renameFile(oldName, newName) {
            var entry = this.requireEntry(oldName);
            this.validateFilename(newName);
            if (this.findEntry(newName) !== null) {
                throw new Error("File already exists: " + newName);
            }
            this.writeBlock(entry.key, this.makeDirectoryEntry(newName, entry.size, entry.created, entry.firstBlock));
        }
        listFiles(showHidden = false) {
            var entries = [];
            for (var key of this.getDirectoryKeys()) {
                if (this.isUsed(key)) {
                    var entry = this.getEntry(key);
                    if (showHidden ||
                        !entry.name.startsWith(".")) {
                        entries.push(entry);
                    }
                }
            }
            return entries;
        }
    }
    TSOS.DeviceDriverDisk = DeviceDriverDisk;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=deviceDriverDisk.js.map