export type Snapshot = {
    host: string;
    platform: NodeJS.Platform;
    arch: string;
    uptimeSeconds: number;
    timestamp: string; // ISO
    cpu: {
        percent: number; // 0..100
        load1: number; // 1-min load avg
        cores: number;
    };
    memory: {
        total: number; // bytes
        free: number; // bytes
        used: number; // bytes
        percent: number; // 0..100
    };
    disk?: {
        path: string;
        usedPercent: number; // 0..100
    };
};