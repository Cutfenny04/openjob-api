import { Pool } from 'pg';
import { nanoid } from 'nanoid';

class CategoryRepositories {
  constructor() {
    this.pool = new Pool();
  }

  async addCategory({ name }) {
    const id = `category-${nanoid(16)}`;
    const createdAt = new Date().toISOString();

    const query = {
      text: 'INSERT INTO categories(id, name, created_at, updated_at) VALUES($1, $2, $3, $3) RETURNING id',
      values: [id, name, createdAt],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async getCategories() {
    const result = await this.pool.query('SELECT * FROM categories ORDER BY created_at');
    return result.rows;
  }

  async getCategoryById(id) {
    const query = {
      text: 'SELECT * FROM categories WHERE id = $1',
      values: [id],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async editCategoryById(id, { name }) {
    const updatedAt = new Date().toISOString();

    const query = {
      text: 'UPDATE categories SET name = $1, updated_at = $2 WHERE id = $3 RETURNING id',
      values: [name, updatedAt, id],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async deleteCategoryById(id) {
    const query = {
      text: 'DELETE FROM categories WHERE id = $1 RETURNING id',
      values: [id],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }
}

export default new CategoryRepositories();
