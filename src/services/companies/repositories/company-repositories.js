import { Pool } from 'pg';
import { nanoid } from 'nanoid';

class CompanyRepositories {
  constructor() {
    this.pool = new Pool();
  }

  async addCompany({ name, location, description }, userId) {
    const id = `company-${nanoid(16)}`;
    const createdAt = new Date().toISOString();

    const query = {
      text: `INSERT INTO companies(id, name, location, description, created_at, updated_at, user_id)
             VALUES($1, $2, $3, $4, $5, $5, $6) RETURNING id`,
      values: [id, name, location, description, createdAt, userId],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async getCompanies() {
    const result = await this.pool.query('SELECT id, name, location, description, created_at, updated_at FROM companies ORDER BY created_at');
    return result.rows;
  }

  async getCompanyById(id) {
    const query = {
      text: 'SELECT id, name, location, description, created_at, updated_at FROM companies WHERE id = $1',
      values: [id],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async editCompanyById(id, { name, location, description }) {
    const updatedAt = new Date().toISOString();

    const query = {
      text: `UPDATE companies SET name = $1, location = $2, description = $3, updated_at = $4
             WHERE id = $5 RETURNING id`,
      values: [name, location, description, updatedAt, id],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async deleteCompanyById(id) {
    const query = {
      text: 'DELETE FROM companies WHERE id = $1 RETURNING id',
      values: [id],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }
}

export default new CompanyRepositories();
