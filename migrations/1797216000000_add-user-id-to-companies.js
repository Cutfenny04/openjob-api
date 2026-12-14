export const shorthands = undefined;

export const up = (pgm) => {
  pgm.addColumn('companies', {
    user_id: { type: 'VARCHAR(50)', references: 'users', onDelete: 'SET NULL' },
  });
};

export const down = (pgm) => {
  pgm.dropColumn('companies', 'user_id');
};
