// utils/dates.ts
/** Local date as YYYY-MM-DD. toISOString() is UTC and gives yesterday's date early in the morning. */
export const todayIso = () => new Date().toLocaleDateString('en-CA');
