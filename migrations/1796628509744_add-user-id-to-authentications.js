export const shorthands = undefined;

export const up = (pgm) => {
  // token lama tidak punya pemilik, jadi dihapus dulu (user cukup login ulang)
  pgm.sql('DELETE FROM authentications');

  pgm.addColumn('authentications', {
    user_id: {
      type: 'VARCHAR(50)',
      notNull: true,
      references: 'users',
      onDelete: 'CASCADE',
    },
  });
};

export const down = (pgm) => {
  pgm.dropColumn('authentications', 'user_id');
};
