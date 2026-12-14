import { createClient } from 'redis';

const ONE_HOUR = 3600;

const client = createClient({
  socket: {
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT || 6379),
  },
  password: process.env.REDIS_PASSWORD || undefined,
  // kalau Redis mati, perintah langsung gagal dan data diambil dari database
  disableOfflineQueue: true,
});

client.on('error', (error) => console.error('Redis:', error.message));
client.connect().catch((error) => console.error('Redis:', error.message));

const safely = async (action) => {
  try {
    return await action();
  } catch (error) {
    console.error('Redis:', error.message);
    return null;
  }
};

export const deleteCache = (...keys) => safely(() => client.del(keys));

export const deleteCacheByPattern = (...patterns) => safely(async () => {
  for (const pattern of patterns) {
    for await (const batch of client.scanIterator({ MATCH: pattern })) {
      const keys = [batch].flat();
      if (keys.length) await client.del(keys);
    }
  }
});

// dipakai saat data job/perusahaan berubah, karena namanya ikut tampil di lamaran dan bookmark
export const deleteRelatedCache = () => deleteCacheByPattern('application:*', 'applications:*', 'bookmarks:*');

// ambil dari cache; kalau tidak ada, ambil dari database lalu simpan 1 jam
export const remember = async (res, key, getData) => {
  const cached = await safely(() => client.get(key));

  if (cached) {
    res.set('X-Data-Source', 'cache');
    return JSON.parse(cached);
  }

  const data = await getData();
  if (data) {
    await safely(() => client.set(key, JSON.stringify(data), { EX: ONE_HOUR }));
  }

  res.set('X-Data-Source', 'database');
  return data;
};
