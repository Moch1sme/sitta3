// js/components/stock-table.js
Vue.component('ba-stock-table', {
  template: '#tpl-stock',
  props: {
    items: { type: Array, required: true },
    upbjjList: { type: Array, default: () => [] },
    kategoriList: { type: Array, default: () => [] }
  },
  data() {
    return {
      // Filters
      filterUpbjj: '',
      filterKategori: '',
      filterReorder: false,
      sortKey: '',
      sortDir: 1,

      // Add form
      showAddForm: false,
      newItem: this.emptyItem(),
      addErrors: {},

      // Edit
      editingKode: null,
      editItem: {},
      editErrors: {},

      // Delete confirm
      deleteTarget: null,
      showDeleteModal: false,
    };
  },
  computed: {
    // Dependent filter: kategori only shows when upbjj is selected
    showKategoriFilter() { return !!this.filterUpbjj; },

    filteredItems() {
      let list = this.items.slice();

      if (this.filterUpbjj) list = list.filter(i => i.upbjj === this.filterUpbjj);
      if (this.filterKategori) list = list.filter(i => i.kategori === this.filterKategori);
      if (this.filterReorder) list = list.filter(i => i.qty === 0 || i.qty < i.safety);

      if (this.sortKey) {
        list.sort((a, b) => {
          let va = a[this.sortKey], vb = b[this.sortKey];
          if (typeof va === 'string') return va.localeCompare(vb) * this.sortDir;
          return (va - vb) * this.sortDir;
        });
      }
      return list;
    }
  },
  methods: {
    fmtHarga(v) { return 'Rp' + Number(v).toLocaleString('id-ID'); },
    fmtQty(v) { return v + ' buah'; },

    sort(key) {
      if (this.sortKey === key) this.sortDir *= -1;
      else { this.sortKey = key; this.sortDir = 1; }
    },
    sortIcon(key) {
      if (this.sortKey !== key) return '↕';
      return this.sortDir === 1 ? '↑' : '↓';
    },
    resetFilter() {
      this.filterUpbjj = '';
      this.filterKategori = '';
      this.filterReorder = false;
      this.sortKey = '';
      this.sortDir = 1;
    },

    // ---- Add ----
    emptyItem() {
      return { kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '', harga: '', qty: '', safety: '', catatanHTML: '' };
    },
    validateItem(item) {
      const e = {};
      if (!item.kode.trim()) e.kode = 'Kode wajib diisi';
      if (!item.judul.trim()) e.judul = 'Judul wajib diisi';
      if (!item.kategori) e.kategori = 'Pilih kategori';
      if (!item.upbjj) e.upbjj = 'Pilih UPBJJ';
      if (!item.lokasiRak.trim()) e.lokasiRak = 'Lokasi rak wajib diisi';
      if (isNaN(item.harga) || item.harga === '') e.harga = 'Harga harus angka';
      if (isNaN(item.qty) || item.qty === '') e.qty = 'Qty harus angka';
      if (isNaN(item.safety) || item.safety === '') e.safety = 'Safety stock harus angka';
      return e;
    },
    saveAdd() {
      this.addErrors = this.validateItem(this.newItem);
      if (Object.keys(this.addErrors).length) return;
      const exists = this.items.find(i => i.kode === this.newItem.kode.trim());
      if (exists) { this.addErrors.kode = 'Kode sudah ada'; return; }
      this.$emit('add', {
        ...this.newItem,
        kode: this.newItem.kode.trim(),
        judul: this.newItem.judul.trim(),
        harga: Number(this.newItem.harga),
        qty: Number(this.newItem.qty),
        safety: Number(this.newItem.safety)
      });
      this.newItem = this.emptyItem();
      this.addErrors = {};
      this.showAddForm = false;
    },
    addKeydown(e) { if (e.key === 'Enter') this.saveAdd(); },

    // ---- Edit ----
    startEdit(item) {
      this.editingKode = item.kode;
      this.editItem = { ...item };
      this.editErrors = {};
    },
    cancelEdit() { this.editingKode = null; this.editItem = {}; this.editErrors = {}; },
    saveEdit() {
      this.editErrors = this.validateItem(this.editItem);
      if (Object.keys(this.editErrors).length) return;
      this.$emit('update', {
        ...this.editItem,
        harga: Number(this.editItem.harga),
        qty: Number(this.editItem.qty),
        safety: Number(this.editItem.safety)
      });
      this.cancelEdit();
    },
    editKeydown(e) { if (e.key === 'Enter') this.saveEdit(); },

    // ---- Delete ----
    confirmDelete(item) { this.deleteTarget = item; this.showDeleteModal = true; },
    doDelete() {
      if (this.deleteTarget) this.$emit('delete', this.deleteTarget.kode);
      this.showDeleteModal = false;
      this.deleteTarget = null;
    },
    cancelDelete() { this.showDeleteModal = false; this.deleteTarget = null; }
  }
});
