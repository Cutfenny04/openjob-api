const response = (res, statusCode, message, data) => {
  return res
    .status(statusCode)
    .json({
      code: statusCode,
      status: statusCode < 400 ? 'success' : 'failed',
      message,
      data,
    })
    .end();
};

export default response;
//Fungsi response di atas adalah utility untuk menyeragamkan format response API. Ia menerima parameter res, statusCode, message, dan data.
// Lalu, membangun respons JSON dengan struktur yang konsisten: code berisi status HTTP, status bernilai 'success' jika kode < 400 atau 'failed' jika ≥ 400, diikuti dengan message dan data.
// Dengan pola ini, setiap endpoint maupun middleware error akan menghasilkan respons yang konsisten dan mudah diproses oleh klien atau dipahami oleh pengguna.