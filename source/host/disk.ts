module TSOS {

    export class Disk {

        public tracks: number = 4;
        public sectors: number = 8;
        public blocks: number = 8;

        public blockSize: number = 64;
        public headerSize: number = 4;
        public dataSize: number = 60;

        public formatted: boolean = false;

        public revision: number = 0;

        private prefix: string = "FumOS.disk.";

        constructor() {

            this.formatted =
                localStorage.getItem(
                    this.prefix + "formatted"
                ) === "true";
        }

        // Generate a Track:Sector:Block address.
        public makeKey(
            track: number,
            sector: number,
            block: number
        ): string {

            return track + ":" +
                   sector + ":" +
                   block;
        }

        public getAllKeys(): string[] {

            var keys: string[] = [];

            for (var t = 0; t < this.tracks; t++) {

                for (var s = 0; s < this.sectors; s++) {

                    for (var b = 0; b < this.blocks; b++) {

                        keys.push(
                            this.makeKey(t, s, b)
                        );
                    }
                }
            }

            return keys;
        }

        public isValidKey(key: string): boolean {

            return /^[0-3]:[0-7]:[0-7]$/.test(key);
        }

        public readBlock(key: string): string {

            if (!this.isValidKey(key)) {

                throw new Error(
                    "Invalid disk address: " + key
                );
            }

            var value = localStorage.getItem(
                this.prefix + key
            );

            if (value === null) {

                return "00".repeat(this.blockSize);
            }

            if (!/^[0-9A-Fa-f]{128}$/.test(value)) {

                throw new Error(
                    "Corrupted disk block: " + key
                );
            }

            return value.toUpperCase();
        }

        public writeBlock(
            key: string,
            data: string
        ): void {

            if (!this.isValidKey(key)) {

                throw new Error(
                    "Invalid disk address: " + key
                );
            }

            if (!/^[0-9A-Fa-f]{128}$/.test(data)) {

                throw new Error(
                    "Disk blocks must contain 64 hexadecimal bytes."
                );
            }

            localStorage.setItem(
                this.prefix + key,
                data.toUpperCase()
            );

            this.revision++;
        }

        public format(quick: boolean = false): void {

            if (quick && !this.formatted) {

                throw new Error(
                    "Disk must be fully formatted first."
                );
            }

            var keys = this.getAllKeys();

            for (var key of keys) {

                if (quick) {

                    // Reset metadata but preserve payload.
                    var previous = this.readBlock(key);

                    this.writeBlock(
                        key,
                        "00000000" +
                        previous.substring(8)
                    );

                } else {

                    // Clear all 64 bytes.
                    this.writeBlock(
                        key,
                        "00".repeat(this.blockSize)
                    );
                }
            }

            localStorage.setItem(
                this.prefix + "formatted",
                "true"
            );

            this.formatted = true;

            this.revision++;
        }
    }
}