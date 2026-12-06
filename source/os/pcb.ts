module TSOS {

    export class PCB {

        public state: string = "Resident";

        // CPU registers
        public PC: number = 0;
        public IR: number = 0;
        public Acc: number = 0;
        public Xreg: number = 0;
        public Yreg: number = 0;
        public Zflag: number = 0;

        // Memory management
        public segment: number = 0;
        public base: number = 0;
        public limit: number = 256;
        public location: string = "Memory";
        public swapFile: string = "";   

        // Scheduling
        public priority: number = 0;
        public turnaroundTime: number = 0;
        public waitTime: number = 0;
        public cpuCycles: number = 0;

        constructor(public pid: number) {}
    }
}