// js/components/do-tracking.js
Vue.component('do-tracking', {
  template: '#tpl-tracking',
  props: {
    data: { type: Array, required: true },
    paketList: { type: Array, default: () => [] },
    pengirimanList: { type: Array, default: () => [] }
  },
  data() {
    return {
      searchQuery: '',
      showAddModal: false,
      showProgressModal: false,
      progressTargetNo: null,
      progressKet: '',
      progressErr: '',

      // Add DO form
      newDO: this.emptyDO(),
      addErrors: {},
      selectedPaketDetail: null
    };
  },
  computed: {
    searchResult() {
      const q = this.searchQuery.trim().toLowerCase();
      if (!q) return [];
      return this.data.filter(d =>
        d.noDO.toLowerCase().includes(q) || d.nim.toLowerCase().includes(q)
      );
    },
    nextNoDO() {
      const year = new Date().getFullYear();
      const prefix = 'DO' + year + '-';
      const nums = this.data
        .map(d => { const m = d.noDO.match(/DO\d+-(\d+)$/); return m ? parseInt(m[1]) : 0; })
        .filter(n => !isNaN(n));
      const next = nums.length ? Math.max(...nums) + 1 : 1;
      return prefix + String(next).padStart(3, '0');
    }
  },
  methods: {
    searchKeydown(e) {
      if (e.key === 'Escape') { this.searchQuery = ''; }
    },
    fmtHarga(v) { return 'Rp ' + Number(v).toLocaleString('id-ID'); },
    fmtTanggal(v) {
      if (!v) return '-';
      const d = new Date(v);
      return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
    },
    fmtWaktu(v) {
      if (!v) return '';
      const d = new Date(v.replace(' ', 'T'));
      return d.toLocaleString('id-ID');
    },

    emptyDO() {
      const today = new Date().toISOString().split('T')[0];
      return { nim: '', nama: '', ekspedisi: '', paket: '', tanggalKirim: today };
    },
    onPaketChange() {
      const p = this.paketList.find(x => x.kode === this.newDO.paket);
      this.selectedPaketDetail = p || null;
    },
    validateDO(d) {
      const e = {};
      if (!d.nim.trim()) e.nim = 'NIM wajib diisi';
      if (!d.nama.trim()) e.nama = 'Nama wajib diisi';
      if (!d.ekspedisi) e.ekspedisi = 'Pilih ekspedisi';
      if (!d.paket) e.paket = 'Pilih paket';
      if (!d.tanggalKirim) e.tanggalKirim = 'Tanggal wajib diisi';
      return e;
    },
    saveDO() {
      this.addErrors = this.validateDO(this.newDO);
      if (Object.keys(this.addErrors).length) return;
      const paket = this.paketList.find(p => p.kode === this.newDO.paket);
      const obj = {
        noDO: this.nextNoDO,
        nim: this.newDO.nim.trim(),
        nama: this.newDO.nama.trim(),
        status: 'Dalam Perjalanan',
        ekspedisi: this.newDO.ekspedisi,
        tanggalKirim: this.newDO.tanggalKirim,
        paket: this.newDO.paket,
        total: paket ? paket.harga : 0,
        perjalanan: [{
          waktu: new Date().toISOString().replace('T', ' ').slice(0, 19),
          keterangan: 'DO dibuat, menunggu pickup'
        }]
      };
      this.$emit('add-do', obj);
      this.newDO = this.emptyDO();
      this.addErrors = {};
      this.selectedPaketDetail = null;
      this.showAddModal = false;
    },
    doKeydown(e) { if (e.key === 'Enter') this.saveDO(); },

    openProgress(noDO) { this.progressTargetNo = noDO; this.progressKet = ''; this.progressErr = ''; this.showProgressModal = true; },
    saveProgress() {
      if (!this.progressKet.trim()) { this.progressErr = 'Keterangan tidak boleh kosong'; return; }
      this.$emit('add-progress', {
        noDO: this.progressTargetNo,
        waktu: new Date().toISOString().replace('T', ' ').slice(0, 19),
        keterangan: this.progressKet.trim()
      });
      this.showProgressModal = false;
    },
    progressKeydown(e) { if (e.key === 'Enter') this.saveProgress(); }
  }
});
