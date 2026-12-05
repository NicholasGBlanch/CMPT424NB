var TSOS;
(function (TSOS) {
    class DeviceDriverDisk extends TSOS.DeviceDriver {
        disk;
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
    }
    TSOS.DeviceDriverDisk = DeviceDriverDisk;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=deviceDriverDisk.js.map