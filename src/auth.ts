export function extractToken(req: import("http").IncomingMessage): string | null {
    const url = new URL(req.url || "", `http://${req.headers.host}`);
    const bearer = req.headers["authorization"]?.toString();
    if (bearer?.startsWith("Bearer ")) return bearer.slice(7);
    const qp = url.searchParams.get("token");
    return qp || null;
}


export function isOriginAllowed(origin: string | undefined, allowed: string): boolean {
    if (!origin) return true; // allow non-browser clients
    if (allowed === "*") return true;
    return allowed.split(",").map(s => s.trim()).includes(origin);
}