import { unlink } from 'node:fs/promises';
import path from 'node:path';
import DocumentRepositories from '../repositories/document-repositories.js';
import { InvariantError, NotFoundError } from '../../../exceptions/index.js';
import response from '../../../utils/response.js';

export const getDocuments = async (req, res) => {
  const documents = await DocumentRepositories.getDocuments();
  return response(res, 200, 'Dokumen berhasil ditampilkan', { documents });
};

export const getDocumentById = async (req, res, next) => {
  const document = await DocumentRepositories.getDocumentById(req.params.id);
  if (!document) throw new NotFoundError('Dokumen tidak ditemukan');

  // nama asli di-encode supaya karakter khusus tidak merusak header
  const name = encodeURIComponent(document.original_name);

  return res.sendFile(path.resolve(document.path), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${name}"`,
    },
  }, (error) => {
    if (error && !res.headersSent) next(new NotFoundError('Berkas tidak ditemukan'));
  });
};

export const deleteDocumentById = async (req, res) => {
  // hanya pemilik dokumen yang bisa menghapus
  const document = await DocumentRepositories.deleteDocumentById(req.params.id, req.user.id);
  if (!document) throw new NotFoundError('Dokumen tidak ditemukan');

  // file yang sudah hilang tidak perlu dianggap gagal
  await unlink(document.path).catch(() => {});

  return response(res, 200, 'Dokumen berhasil dihapus', { id: document.id });
};

export const addDocument = async (req, res) => {
  // 1. Cek apakah file tersedia
  if (!req.file) {
    throw new InvariantError('File is required');
  }

  // 2. Ambil informasi file dan pemilik
  const { filename, originalname, size, mimetype, path } = req.file;
  const owner = req.user.id;

  // 3. Simpan dokumen melalui repository
  const documentId = await DocumentRepositories.addDocument({
    filename,
    originalName: originalname,
    size,
    mimeType: mimetype,
    path,
    owner,
  });

  // 4. Kirim response
  return response(res, 201, 'Dokumen berhasil ditambahkan', {
    documentId,
    filename,
    originalName: originalname,
    size,
  });
};
