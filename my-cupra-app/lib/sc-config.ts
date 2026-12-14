// Which Experience Workspace site and folder hold the app's records (shared by server and client).
export const SC_SITE = process.env.NEXT_PUBLIC_SC_SITE || "martinbuergi/cupra";
export const SC_ROOT = (process.env.NEXT_PUBLIC_SC_ROOT || "/omnichannel/app").replace(/\/+$/, "");
