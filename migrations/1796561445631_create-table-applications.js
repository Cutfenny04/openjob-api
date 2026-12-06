export const shorthands = undefined;

export const up = (pgm) => {
  pgm.createTable('applications', {
    id: { type: 'VARCHAR(50)', primaryKey: true },
    user_id: {
      type: 'VARCHAR(50)',
      notNull: true,
      references: 'users',
      onDelete: 'CASCADE',
    },
    job_id: {
      type: 'VARCHAR(50)',
      notNull: true,
      references: 'jobs',
      onDelete: 'CASCADE',
    },
    status: { type: 'VARCHAR(20)', notNull: true, default: 'pending' },
    created_at: { type: 'TEXT', notNull: true },
    updated_at: { type: 'TEXT', notNull: true },
  }, {
    constraints: { unique: ['user_id', 'job_id'] },
  });
};

export const down = (pgm) => {
  pgm.dropTable('applications');
};
