/** An ILIKE pattern matching the words literally: "%", "_" and "*" are wildcards to the database. */
export const contains = (value: string) => `%${value.replace(/\*/g, '').replace(/[\\%_]/g, '\\$&')}%`

export const words = (value: string) => value.split(/\s+/).filter(Boolean).slice(0, 6)
