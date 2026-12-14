import { Pool } from 'pg';
import { nanoid } from 'nanoid';

// kolom yang ditampilkan untuk setiap job, termasuk nama company & category dari JOIN
const JOB_COLUMNS = `
  jobs.*,
  companies.name AS company_name,
  categories.name AS category_name
`;

// kolom ringkas untuk daftar job
const JOB_LIST_COLUMNS = `
  jobs.id, jobs.company_id, jobs.category_id, jobs.title, jobs.description,
  jobs.job_type, jobs.experience_level, jobs.location_type, jobs.location_city,
  jobs.salary_min, jobs.salary_max, jobs.status,
  companies.name AS company_name
`;

const JOB_JOINS = `
  FROM jobs
  JOIN companies ON companies.id = jobs.company_id
  JOIN categories ON categories.id = jobs.category_id
`;

class JobRepositories {
  constructor() {
    this.pool = new Pool();
  }

  async addJob(payload) {
    const id = `job-${nanoid(16)}`;
    const createdAt = new Date().toISOString();

    const query = {
      text: `INSERT INTO jobs(id, company_id, category_id, title, description, job_type,
               experience_level, location_type, location_city, salary_min, salary_max,
               is_salary_visible, status, created_at, updated_at)
             VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $14)
             RETURNING id`,
      values: [
        id, payload.company_id, payload.category_id, payload.title, payload.description,
        payload.job_type, payload.experience_level, payload.location_type, payload.location_city,
        payload.salary_min, payload.salary_max, payload.is_salary_visible, payload.status,
        createdAt,
      ],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async getJobs({ title = '', companyName = '' } = {}) {
    // ILIKE = LIKE yang tidak peduli huruf besar/kecil; '%teks%' = mengandung teks
    const query = {
      text: `SELECT ${JOB_LIST_COLUMNS} ${JOB_JOINS}
             WHERE jobs.title ILIKE $1 AND companies.name ILIKE $2
             ORDER BY jobs.created_at`,
      values: [`%${title}%`, `%${companyName}%`],
    };

    const result = await this.pool.query(query);
    return result.rows;
  }

  async getJobById(id) {
    const query = {
      text: `SELECT ${JOB_COLUMNS} ${JOB_JOINS} WHERE jobs.id = $1`,
      values: [id],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async getJobsByCompanyId(companyId) {
    const query = {
      text: `SELECT ${JOB_COLUMNS} ${JOB_JOINS} WHERE jobs.company_id = $1 ORDER BY jobs.created_at`,
      values: [companyId],
    };

    const result = await this.pool.query(query);
    return result.rows;
  }

  async getJobsByCategoryId(categoryId) {
    const query = {
      text: `SELECT ${JOB_COLUMNS} ${JOB_JOINS} WHERE jobs.category_id = $1 ORDER BY jobs.created_at`,
      values: [categoryId],
    };

    const result = await this.pool.query(query);
    return result.rows;
  }

  async editJobById(id, payload) {
    const updatedAt = new Date().toISOString();

    const query = {
      text: `UPDATE jobs SET company_id = $1, category_id = $2, title = $3, description = $4,
               job_type = $5, experience_level = $6, location_type = $7, location_city = $8,
               salary_min = $9, salary_max = $10, is_salary_visible = $11, status = $12,
               updated_at = $13
             WHERE id = $14 RETURNING id`,
      values: [
        payload.company_id, payload.category_id, payload.title, payload.description,
        payload.job_type, payload.experience_level, payload.location_type, payload.location_city,
        payload.salary_min, payload.salary_max, payload.is_salary_visible, payload.status,
        updatedAt, id,
      ],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async deleteJobById(id) {
    const query = {
      text: 'DELETE FROM jobs WHERE id = $1 RETURNING id',
      values: [id],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }
}

export default new JobRepositories();
