import os from "node:os";
import { exec } from "node:child_process";
import { promisify } from "node:util";
import type { Snapshot } from "./types";

const pexec = promisify(exec);


type CpuTimes = ReturnType<typeof os.cpus>[number]["times"];


function readCpuTimes(): CpuTimes[] {
    return os.cpus().map(c => c.times);
}


function cpuBusyIdle(times: CpuTimes) {
    const busy = times.user + times.nice + times.sys + times.irq;
    const idle = times.idle;
    return { busy, idle };
}


function avg(arr: number[]): number { return arr.reduce((a, b) => a + b, 0) / (arr.length || 1); }


export async function cpuPercentOver(intervalMs: number): Promise<number> {
    const before = readCpuTimes().map(cpuBusyIdle);
    await new Promise(r => setTimeout(r, intervalMs));
    const after = readCpuTimes().map(cpuBusyIdle);
    const percents = after.map((a, i) => {
        const b = before[i];
        const busy = a.busy - b.busy;
        const idle = a.idle - b.idle;
        const total = busy + idle;
        return total > 0 ? (busy / total) * 100 : 0;
    });
    return Number(avg(percents).toFixed(2));
}


export async function diskUsedPercent(path: string): Promise<number | null> {
    try {
        // POSIX df parsing; works on Linux. Fallback to null if it fails.
        const { stdout } = await pexec(`df -P ${path}`);
        const lines = stdout.trim().split(/\n/);
        const data = lines[lines.length - 1].split(/\s+/);
        const usedPctStr = data[4]; // e.g. "58%"
        const val = parseFloat(usedPctStr.replace("%", ""));
        return Number.isFinite(val) ? val : null;
    } catch {
        return null;
    }
}


export async function snapshot(cpuPercent: number, diskPath: string): Promise<Snapshot> {
    const memInfo = {
        total: os.totalmem(),
        free: os.freemem(),
        used: os.totalmem() - os.freemem(),
        percent: Number(((os.totalmem() - os.freemem()) / os.totalmem() * 100).toFixed(2))
    };

    const diskUsage = await diskUsedPercent(diskPath);

    return {
        host: os.hostname(),
        platform: os.platform(),
        arch: os.arch(),
        uptimeSeconds: Math.floor(os.uptime()),
        timestamp: new Date().toISOString(),
        cpu: {
            percent: cpuPercent,
            load1: os.loadavg()[0],
            cores: os.cpus().length
        },
        memory: memInfo,
        disk: diskUsage !== null ? {
            path: diskPath,
            usedPercent: diskUsage
        } : undefined
    };
}