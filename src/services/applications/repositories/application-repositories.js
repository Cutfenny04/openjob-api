import { Pool } from 'pg';
import { nanoid } from 'nanoid';

// setiap lamaran ditampilkan bersama judul job dan nama perusahaannya
const APPLICATION_SELECT = `
  SELECT applications.*,
         jobs.title AS job_title,
         jobs.job_type,
         jobs.location_city,
         companies.id AS company_id,
         companies.name AS company_name,
         users.name AS user_name,
         users.email AS user_email
  FROM applications
  JOIN jobs ON jobs.id = applications.job_id
  JOIN companies ON companies.id = jobs.company_id
  JOIN users ON users.id = applications.user_id
`;

class ApplicationRepositories {
  constructor() {
    this.pool = new Pool();
  }

  async addApplication({ user_id, job_id, status }) {
    const id = `application-${nanoid(16)}`;
    const createdAt = new Date().toISOString();

    const query = {
      text: `INSERT INTO applications(id, user_id, job_id, status, created_at, updated_at)
             VALUES($1, $2, $3, $4, $5, $5) RETURNING id, user_id, job_id, status`,
      values: [id, user_id, job_id, status, createdAt],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async isApplicationExist(userId, jobId) {
    const query = {
      text: 'SELECT id FROM applications WHERE user_id = $1 AND job_id = $2',
      values: [userId, jobId],
    };

    const result = await this.pool.query(query);
    return result.rowCount > 0;
  }

  async getApplications() {
    const result = await this.pool.query(`${APPLICATION_SELECT} ORDER BY applications.created_at`);
    return result.rows;
  }

  async getApplicationById(id) {
    const query = {
      text: `${APPLICATION_SELECT} WHERE applications.id = $1`,
      values: [id],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async getApplicationsByUserId(userId) {
    const query = {
      text: `${APPLICATION_SELECT} WHERE applications.user_id = $1 ORDER BY applications.created_at`,
      values: [userId],
    };

    const result = await this.pool.query(query);
    return result.rows;
  }

  async getApplicationsByJobId(jobId) {
    const query = {
      text: `${APPLICATION_SELECT} WHERE applications.job_id = $1 ORDER BY applications.created_at`,
      values: [jobId],
    };

    const result = await this.pool.query(query);
    return result.rows;
  }

  // untuk /profile/applications: ditambah detail lowongan
  async getProfileApplications(userId) {
    const rows = await this.getApplicationsByUserId(userId);
    const result = await this.pool.query(
      'SELECT id, experience_level, location_type FROM jobs WHERE id = ANY($1)',
      [rows.map((row) => row.job_id)],
    );
    const jobs = new Map(result.rows.map(({ id, ...job }) => [id, job]));
    return rows.map((row) => ({ ...row, ...jobs.get(row.job_id) }));
  }

  async editApplicationStatusById(id, status) {
    const updatedAt = new Date().toISOString();

    const query = {
      text: 'UPDATE applications SET status = $1, updated_at = $2 WHERE id = $3 RETURNING id, user_id, job_id',
      values: [status, updatedAt, id],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async deleteApplicationById(id) {
    const query = {
      text: 'DELETE FROM applications WHERE id = $1 RETURNING id, user_id, job_id',
      values: [id],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }
}

export default new ApplicationRepositories();
