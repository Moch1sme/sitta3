// js/services/api.js
// Handles JSON data access for Bahan Ajar app

const ApiService = {
  async loadData() {
    const res = await fetch('/data/dataBahanAjar.json');
    if (!res.ok) throw new Error('Gagal memuat data');
    return res.json();
  }
};
