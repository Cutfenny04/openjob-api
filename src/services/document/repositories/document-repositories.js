import { Pool } from 'pg';
import { nanoid } from 'nanoid';

const pool = new Pool();

const DocumentRepositories = {
  async getDocuments() {
    const result = await pool.query(
      `SELECT id, filename, original_name, size, created_at
       FROM documents ORDER BY created_at`
    );
    return result.rows;
  },

  async addDocument(document) {
    const {
      filename,
      originalName,
      size,
      mimeType,
      path,
      owner,
    } = document;

    const id = `document-${nanoid(16)}`;
    const createdAt = new Date().toISOString();

    const result = await pool.query(
      `INSERT INTO documents
       (id, filename, original_name, size, mime_type, path, owner, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [id, filename, originalName, size, mimeType, path, owner, createdAt]
    );

    return result.rows[0].id;
  },

  async getDocumentById(id) {
    const result = await pool.query(
      'SELECT * FROM documents WHERE id = $1',
      [id]
    );

    return result.rows[0];
  },

  async deleteDocumentById(id, owner) {
    const result = await pool.query(
      'DELETE FROM documents WHERE id = $1 AND owner = $2 RETURNING *',
      [id, owner]
    );

    return result.rows[0];
  },
};

export default DocumentRepositories;
