module TSOS {

    export class DeviceDriverDisk
        extends DeviceDriver {

        constructor(private disk: Disk) {

            super();

            this.driverEntry =
                this.krnDiskDriverEntry;
        }

        public krnDiskDriverEntry(): void {

            this.status = "loaded";
        }

        public isFormatted(): boolean {

            return this.disk.formatted;
        }

        public formatDisk(
            quick: boolean = false
        ): void {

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

                throw new Error(
                    "Disk is not formatted."
                );
            }

            return this.disk.readBlock(key);
        }

        public writeBlock(
            key: string,
            data: string
        ): void {

            if (!this.disk.formatted) {

                throw new Error(
                    "Disk is not formatted."
                );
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
    }
}