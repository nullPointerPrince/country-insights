export function parseRegions(q){
    if(!q) return [];
    const parts = q.split(',').map((s)=>s.trim()).filter(Boolean);
    return Array.from(new Set(parts));
}