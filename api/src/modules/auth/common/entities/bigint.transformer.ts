export const bigintColumnTransformer = {
    to: (value?: number | null) => value,
    from: (value: string | null) => (value === null ? null : Number(value)),
};