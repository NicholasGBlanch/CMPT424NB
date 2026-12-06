module TSOS {

    export class DeviceDriverDisk extends DeviceDriver {

        private readonly END = "000000";

        constructor(private disk: Disk) {

            super();

            this.driverEntry =
                this.krnDiskDriverEntry;
        }

        public krnDiskDriverEntry(): void {

    this.status = "loaded";

    if (this.disk.formatted) {

        var staleFiles = this.listFiles(true).filter(
            file => /^\.fumos-swap-\d+$/.test(file.name)
        );

        for (var file of staleFiles) {

            this.deleteSwapFile(file.name);

            Control.hostLog(
                "Removed stale swap file: " + file.name,
                "Disk Driver"
            );
        }
    }
}

        public isFormatted(): boolean {
            return this.disk.formatted;
        }

        public formatDisk(quick: boolean = false): void {
if (_MemoryManager &&
    _MemoryManager.residentList.some(
        pcb =>
            pcb.state !== "Terminated" &&
            pcb.location === "Disk"
    )) {

    throw new Error(
        "Cannot format while swapped processes exist."
    );
}
            this.disk.format(quick);

            Control.hostLog(
                quick
                    ? "Quick disk format completed."
                    : "Full disk format completed.",
                "Disk Driver"
            );
        }

        public readBlock(key: string): string {

            if (!this.disk.formatted) {
                throw new Error("Disk is not formatted.");
            }

            return this.disk.readBlock(key);
        }

        public writeBlock(
            key: string,
            data: string
        ): void {

            if (!this.disk.formatted) {
                throw new Error("Disk is not formatted.");
            }

 if (!key.startsWith("0:") &&
    data.startsWith("01") &&
    this.disk.readBlock(key).startsWith("00")) {

    this.invalidateRecoveryRecords(key);
}

this.disk.writeBlock(key, data);
        }

        public getDirectoryKeys(): string[] {

            return this.disk.getAllKeys().filter(
                key =>
                    key.startsWith("0:") &&
                    key !== "0:0:0"
            );
        }

        public getDataKeys(): string[] {

            return this.disk.getAllKeys().filter(
                key => !key.startsWith("0:")
            );
        }

        // Convert a number to hexadecimal.
        private hex(value: number, length: number): string {

            return value.toString(16)
                .toUpperCase()
                .padStart(length, "0");
        }

        // Convert text to UTF-8 hexadecimal bytes.
        private encode(text: string): string {

            return Array.from(
                new TextEncoder().encode(text)
            ).map(
                byte => this.hex(byte, 2)
            ).join("");
        }

        // Convert hexadecimal bytes back to text.
        private decode(hex: string): string {

            var bytes: number[] = [];

            for (var i = 0; i < hex.length; i += 2) {

                bytes.push(
                    parseInt(hex.substring(i, i + 2), 16)
                );
            }

            return new TextDecoder().decode(
                new Uint8Array(bytes)
            );
        }

        private encodePointer(key: string): string {

            return key.split(":").map(
                part => this.hex(Number(part), 2)
            ).join("");
        }

        private decodePointer(pointer: string): string {

            return [
                parseInt(pointer.substring(0, 2), 16),
                parseInt(pointer.substring(2, 4), 16),
                parseInt(pointer.substring(4, 6), 16)
            ].join(":");
        }

        private isUsed(key: string): boolean {

            return this.readBlock(key)
                .substring(0, 2) === "01";
        }

        private validateFilename(name: string): void {

            if (name.startsWith(".fumos-swap-") &&
    !this.swapAccess) {

    throw new Error(
        "Reserved system filename."
    );
}
            if (!name ||
                /\s/.test(name) ||
                name.includes('"') ||
                this.encode(name).length > 106) {

                throw new Error(
                    "Invalid filename. Maximum 53 UTF-8 bytes, no spaces or quotes."
                );
            }
        }

        // Directory payload:
        // 1 byte: filename length
        // 2 bytes: file size
        // 4 bytes: creation timestamp
        // 53 bytes: filename and padding

        private makeDirectoryEntry(
            name: string,
            size: number,
            created: number,
            firstBlock: string
        ): string {

            var encodedName = this.encode(name);

            var payload =
                this.hex(encodedName.length / 2, 2) +
                this.hex(size, 4) +
                this.hex(created, 8) +
                encodedName;

            return "01" +
                firstBlock +
                payload.padEnd(120, "0");
        }

        private getEntry(key: string) {

            var block = this.readBlock(key);

            var length = parseInt(
                block.substring(8, 10),
                16
            );

            return {

                key: key,

                name: this.decode(
                    block.substring(
                        22,
                        22 + length * 2
                    )
                ),

                size: parseInt(
                    block.substring(10, 14),
                    16
                ),

                created: parseInt(
                    block.substring(14, 22),
                    16
                ),

                firstBlock: block.substring(2, 8)
            };
        }

        private findEntry(name: string) {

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

        private requireEntry(name: string) {
if (name.startsWith(".fumos-swap-") &&
    !this.swapAccess) {

    throw new Error(
        "Cannot access a system swap file."
    );
}
            var entry = this.findEntry(name);

            if (entry === null) {

                throw new Error(
                    "File not found: " + name
                );
            }

            return entry;
        }

        // Follow a linked chain of data blocks.
        private getChain(pointer: string): string[] {

            var chain: string[] = [];

            while (pointer !== this.END) {

                var key = this.decodePointer(pointer);

                if (!this.getDataKeys().includes(key) ||
                    chain.includes(key) ||
                    !this.isUsed(key)) {

                    throw new Error(
                        "Invalid or corrupted file chain."
                    );
                }

                chain.push(key);

                pointer = this.readBlock(key)
                    .substring(2, 8);
            }

            return chain;
        }

        // Mark a block free without destroying its payload.
        private releaseBlock(key: string): void {

            var previous = this.readBlock(key);

            this.writeBlock(
                key,
                "00" + previous.substring(2)
            );
        }

        public createFile(name: string): void {

            this.validateFilename(name);

            if (this.findEntry(name) !== null) {

                throw new Error(
                    "File already exists: " + name
                );
            }

            var directoryKey =
                this.getDirectoryKeys().find(
                    key => !this.isUsed(key)
                );

            var dataKey =
                this.getDataKeys().find(
                    key => !this.isUsed(key)
                );

            if (!directoryKey || !dataKey) {

                throw new Error(
                    "Insufficient disk space."
                );
            }

            var created = Math.floor(
                Date.now() / 1000
            );

            // Allocate one empty data block.
            this.writeBlock(
                dataKey,
                "01" + this.END + "00".repeat(60)
            );

            this.writeBlock(
                directoryKey,

                this.makeDirectoryEntry(
                    name,
                    0,
                    created,
                    this.encodePointer(dataKey)
                )
            );
        }

        public readFile(name: string): string {

            var entry = this.requireEntry(name);

            var chain =
                this.getChain(entry.firstBlock);

            if (entry.size > chain.length * 60) {

                throw new Error(
                    "File size exceeds its allocated blocks."
                );
            }

            var data = "";

            for (var key of chain) {

                data += this.readBlock(key)
                    .substring(8);
            }

            return this.decode(
                data.substring(0, entry.size * 2)
            );
        }

private getLinkedEntries(
    firstBlock: string
) {

    return this.listFiles(true).filter(
        entry =>
            entry.firstBlock === firstBlock
    );
}

public linkFile(
    source: string,
    destination: string
): void {

    var entry = this.requireEntry(source);

    this.validateFilename(destination);

    if (this.findEntry(destination) !== null) {

        throw new Error(
            "File already exists: " + destination
        );
    }

    var directoryKey =
        this.getDirectoryKeys().find(
            key => !this.isUsed(key)
        );

    if (!directoryKey) {

        throw new Error(
            "No available directory entries."
        );
    }

    // Create another directory entry pointing
    // to the same underlying data blocks.
    this.writeBlock(
        directoryKey,

        this.makeDirectoryEntry(
            destination,
            entry.size,
            entry.created,
            entry.firstBlock
        )
    );
}

        public writeFile(
            name: string,
            text: string
        ): void {

            var entry = this.requireEntry(name);

            var encoded = this.encode(text);

            var size = encoded.length / 2;

            var required = Math.max(
                1,
                Math.ceil(size / 60)
            );

            var oldChain =
                this.getChain(entry.firstBlock);

            var available = this.getDataKeys().filter(
                key => !this.isUsed(key)
            );

            var candidates =
                oldChain.concat(available);

            if (candidates.length < required) {

                throw new Error(
                    "Insufficient disk space."
                );
            }

            // Reserve enough blocks before writing.
            var selected =
                candidates.slice(0, required);

            for (var i = 0; i < selected.length; i++) {

                var pointer =
                    i + 1 < selected.length

                        ? this.encodePointer(
                            selected[i + 1]
                        )

                        : this.END;

                var payload = encoded.substring(
                    i * 120,
                    (i + 1) * 120
                );

                payload = payload.padEnd(120, "0");

                this.writeBlock(
                    selected[i],
                    "01" + pointer + payload
                );
            }

            // Release previously allocated surplus blocks.
            for (var key of oldChain) {

                if (!selected.includes(key)) {
                    this.releaseBlock(key);
                }
            }

            // Update metadata for every hard link.
var links = this.getLinkedEntries(
    entry.firstBlock
);

for (var linkedEntry of links) {

    this.writeBlock(
        linkedEntry.key,

        this.makeDirectoryEntry(
            linkedEntry.name,
            size,
            linkedEntry.created,
            this.encodePointer(selected[0])
        )
    );
}
        }
public deleteFile(name: string): void {

    var entry = this.requireEntry(name);

    var links = this.getLinkedEntries(
        entry.firstBlock
    );

    if (links.length === 1) {

        var chain =
            this.getChain(entry.firstBlock);

        for (var key of chain) {

            this.releaseBlock(key);
        }

        // Mark the directory entry as recoverable.
        var previous = this.readBlock(entry.key);

        this.writeBlock(
            entry.key,
            "02" + previous.substring(2)
        );

    } else {

        // Another hard link still owns the data.
        this.writeBlock(
            entry.key,
            "00".repeat(64)
        );
    }
}

        public copyFile(
            source: string,
            destination: string
        ): void {

            var contents = this.readFile(source);

            this.createFile(destination);

            try {

                this.writeFile(
                    destination,
                    contents
                );

            } catch (error) {

                this.deleteFile(destination);

                throw error;
            }
        }

        public renameFile(
            oldName: string,
            newName: string
        ): void {

            var entry = this.requireEntry(oldName);

            this.validateFilename(newName);

            if (this.findEntry(newName) !== null) {

                throw new Error(
                    "File already exists: " + newName
                );
            }

            this.writeBlock(
                entry.key,

                this.makeDirectoryEntry(
                    newName,
                    entry.size,
                    entry.created,
                    entry.firstBlock
                )
            );
        }

// Follow a deleted file's original block chain.
private getDeletedChain(pointer: string): string[] {

    var chain: string[] = [];

    while (pointer !== this.END) {

        var address = this.decodePointer(pointer);

        if (!this.getDataKeys().includes(address) ||
            chain.includes(address)) {

            throw new Error(
                "Deleted file chain is corrupted."
            );
        }

        var block = this.readBlock(address);

        if (block.substring(0, 2) !== "00") {

            throw new Error(
                "Deleted file data has been reused."
            );
        }

        chain.push(address);

        pointer = block.substring(2, 8);
    }

    return chain;
}

// Prevent recovery records from referring
// to data blocks that are about to be reused.
private invalidateRecoveryRecords(
    address: string
): void {

    for (var directoryKey of this.getDirectoryKeys()) {

        var block = this.readBlock(directoryKey);

        if (!block.startsWith("02")) {
            continue;
        }

        try {

            var chain = this.getDeletedChain(
                block.substring(2, 8)
            );

            if (chain.includes(address)) {

                this.disk.writeBlock(
                    directoryKey,
                    "00".repeat(64)
                );
            }

        } catch (error) {

            this.disk.writeBlock(
                directoryKey,
                "00".repeat(64)
            );
        }
    }
}

public recoverFile(name: string): void {

    if (this.findEntry(name) !== null) {

        throw new Error(
            "A file with that name already exists."
        );
    }

    for (var directoryKey of this.getDirectoryKeys()) {

        var raw = this.readBlock(directoryKey);

        if (!raw.startsWith("02")) {
            continue;
        }

        var entry = this.getEntry(directoryKey);

        if (entry.name !== name) {
            continue;
        }

        var chain =
            this.getDeletedChain(entry.firstBlock);

        var expected = Math.max(
            1,
            Math.ceil(entry.size / 60)
        );

        if (chain.length !== expected) {

            throw new Error(
                "Deleted file is incomplete."
            );
        }

        // Restore the data blocks directly so
        // recovery does not invalidate its own record.
        for (var address of chain) {

            var previous = this.readBlock(address);

            this.disk.writeBlock(
                address,
                "01" + previous.substring(2)
            );
        }

        this.disk.writeBlock(
            directoryKey,
            "01" + raw.substring(2)
        );

        return;
    }

    throw new Error(
        "No recoverable file named " + name
    );
}

// Identify allocated blocks that are not
// referenced by any active directory entry.
public checkDisk(): number {

    var referenced = new Set<string>();

    for (var entry of this.listFiles(true)) {

        var chain =
            this.getChain(entry.firstBlock);

        for (var address of chain) {

            referenced.add(address);
        }
    }

    var reclaimed = 0;

    for (var dataKey of this.getDataKeys()) {

        if (this.isUsed(dataKey) &&
            !referenced.has(dataKey)) {

            // Clear orphaned data and its pointer.
            this.writeBlock(
                dataKey,
                "00".repeat(64)
            );

            reclaimed++;
        }
    }

    return reclaimed;
}

// Compact active files into consecutive data blocks.
public defragmentDisk(): number {

    var entries = this.listFiles(true);

    var dataKeys = this.getDataKeys();

    var groups: {
        entries: typeof entries;
        blocks: string[];
    }[] = [];

    // Capture all file contents before changing disk.
    // Group hard links so shared data is stored once.
    var pointers = new Set<string>();

    for (var entry of entries) {

        if (pointers.has(entry.firstBlock)) {
            continue;
        }

        pointers.add(entry.firstBlock);

        var chain =
            this.getChain(entry.firstBlock);

        var linkedEntries =
            this.getLinkedEntries(entry.firstBlock);

        var expected = Math.max(
            1,
            Math.ceil(entry.size / 60)
        );

        if (chain.length !== expected) {

            throw new Error(
                "Cannot defragment corrupted file: " +
                entry.name
            );
        }

        groups.push({

            entries: linkedEntries,

            blocks: chain.map(
                address =>
                    this.readBlock(address)
                        .substring(8)
            )
        });
    }

    var required = groups.reduce(
        (total, group) =>
            total + group.blocks.length,
        0
    );

    if (required > dataKeys.length) {

        throw new Error(
            "Invalid disk allocation."
        );
    }

    // Discard old deleted-file recovery records.
    for (var directoryKey of this.getDirectoryKeys()) {

        if (!this.isUsed(directoryKey)) {

            this.writeBlock(
                directoryKey,
                "00".repeat(64)
            );
        }
    }

    // Clear the data area.
    for (var dataKey of dataKeys) {

        this.writeBlock(
            dataKey,
            "00".repeat(64)
        );
    }

    var position = 0;

    // Rewrite files in consecutive blocks.
    for (var group of groups) {

        var selected = dataKeys.slice(
            position,
            position + group.blocks.length
        );

        for (var i = 0; i < selected.length; i++) {

            var nextPointer =
                i + 1 < selected.length

                    ? this.encodePointer(
                        selected[i + 1]
                    )

                    : this.END;

            this.writeBlock(
                selected[i],
                "01" +
                nextPointer +
                group.blocks[i]
            );
        }

        // Update all hard links to the new location.
        for (var linkedEntry of group.entries) {

            this.writeBlock(
                linkedEntry.key,

                this.makeDirectoryEntry(
                    linkedEntry.name,
                    linkedEntry.size,
                    linkedEntry.created,
                    this.encodePointer(selected[0])
                )
            );
        }

        position += selected.length;
    }

    return position;
}

private swapAccess: boolean = false;

public createSwapFile(
    name: string,
    image: string
): void {

    if (!/^[0-9A-F]{512}$/.test(image)) {
        throw new Error("Invalid swap image.");
    }

    this.swapAccess = true;

    try {

        this.createFile(name);

        try {
            this.writeFile(name, image);
        } catch (error) {
            this.deleteSwapFile(name);
            throw error;
        }

    } finally {
        this.swapAccess = false;
    }
}

public readSwapFile(name: string): string {

    this.swapAccess = true;

    try {

        var image = this.readFile(name);

        if (!/^[0-9A-F]{512}$/.test(image)) {

            throw new Error(
                "Corrupted swap image."
            );
        }

        return image;

    } finally {
        this.swapAccess = false;
    }
}

public replaceSwapFile(
    name: string,
    image: string
): void {

    if (!/^[0-9A-F]{512}$/.test(image)) {
        throw new Error("Invalid swap image.");
    }

    this.swapAccess = true;

    try {

        this.writeFile(name, image);

    } finally {
        this.swapAccess = false;
    }
}

public deleteSwapFile(name: string): void {

    var previousAccess = this.swapAccess;

    this.swapAccess = true;

    try {

        var entry = this.findEntry(name);

        if (entry !== null) {

            var chain =
                this.getChain(entry.firstBlock);

            for (var key of chain) {

                this.writeBlock(
                    key,
                    "00".repeat(64)
                );
            }

            this.writeBlock(
                entry.key,
                "00".repeat(64)
            );
        }

    } finally {

        this.swapAccess = previousAccess;
    }
}

        public listFiles(showHidden: boolean = false) {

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
}