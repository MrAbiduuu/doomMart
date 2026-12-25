export function ok(data, message, meta) {
    return { success: true, ...(message ? { message } : {}), data, ...(meta ? { meta } : {}) };
}
export function fail(message, meta) {
    return { success: false, message, ...(meta ? { meta } : {}) };
}
