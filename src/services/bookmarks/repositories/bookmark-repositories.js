import { Pool } from 'pg';
import { nanoid } from 'nanoid';

// setiap bookmark ditampilkan bersama info job-nya
const BOOKMARK_SELECT = `
  SELECT bookmarks.*,
         jobs.title AS job_title,
         jobs.description AS job_description,
         jobs.job_type,
         jobs.experience_level,
         jobs.location_type,
         jobs.location_city,
         jobs.salary_min,
         jobs.salary_max,
         jobs.status AS job_status,
         companies.id AS company_id,
         companies.name AS company_name,
         companies.location AS company_location,
         categories.id AS category_id,
         categories.name AS category_name
  FROM bookmarks
  JOIN jobs ON jobs.id = bookmarks.job_id
  JOIN companies ON companies.id = jobs.company_id
  JOIN categories ON categories.id = jobs.category_id
`;

class BookmarkRepositories {
  constructor() {
    this.pool = new Pool();
  }

  async addBookmark(userId, jobId) {
    const id = `bookmark-${nanoid(16)}`;
    const createdAt = new Date().toISOString();

    const query = {
      text: 'INSERT INTO bookmarks(id, user_id, job_id, created_at) VALUES($1, $2, $3, $4) RETURNING id',
      values: [id, userId, jobId, createdAt],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async isBookmarkExist(userId, jobId) {
    const query = {
      text: 'SELECT id FROM bookmarks WHERE user_id = $1 AND job_id = $2',
      values: [userId, jobId],
    };

    const result = await this.pool.query(query);
    return result.rowCount > 0;
  }

  async getBookmarkById(id, jobId) {
    const query = {
      text: `${BOOKMARK_SELECT} WHERE bookmarks.id = $1 AND bookmarks.job_id = $2`,
      values: [id, jobId],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async getBookmarksByUserId(userId) {
    const query = {
      text: `${BOOKMARK_SELECT} WHERE bookmarks.user_id = $1 ORDER BY bookmarks.created_at`,
      values: [userId],
    };

    const result = await this.pool.query(query);
    return result.rows;
  }

  async deleteBookmark(userId, jobId) {
    const query = {
      text: 'DELETE FROM bookmarks WHERE user_id = $1 AND job_id = $2 RETURNING id',
      values: [userId, jobId],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }
}

export default new BookmarkRepositories();
