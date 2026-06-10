// js/app.js
new Vue({
  el: '#app',
  data: {
    tab: 'stok',
    stok: [],
    tracking: [],
    paket: [],
    pengirimanList: [],
    upbjjList: [],
    kategoriList: [],
    loading: true,
    loadError: null
  },
  async created() {
    try {
      const d = await ApiService.loadData();
      this.upbjjList = d.upbjjList || [];
      this.kategoriList = d.kategoriList || [];
      this.pengirimanList = d.pengirimanList || [];
      this.paket = d.paket || [];
      this.stok = d.stok || [];
      // Normalise tracking: flatten array of {noDO: obj} into flat array
      this.tracking = (d.tracking || []).map(entry => {
        const noDO = Object.keys(entry)[0];
        return { noDO, ...entry[noDO] };
      });
      // De-duplicate by noDO
      const seen = new Set();
      this.tracking = this.tracking.filter(t => {
        if (seen.has(t.noDO)) return false;
        seen.add(t.noDO); return true;
      });
    } catch (err) {
      this.loadError = err.message;
    } finally {
      this.loading = false;
    }
  },
  methods: {
    addStok(item) { this.stok.push(item); },
    updateStok(item) {
      const idx = this.stok.findIndex(s => s.kode === item.kode);
      if (idx >= 0) Vue.set(this.stok, idx, item);
    },
    deleteStok(kode) {
      const idx = this.stok.findIndex(s => s.kode === kode);
      if (idx >= 0) this.stok.splice(idx, 1);
    },
    addDO(obj) { this.tracking.push(obj); },
    addProgress({ noDO, waktu, keterangan }) {
      const t = this.tracking.find(x => x.noDO === noDO);
      if (t) t.perjalanan.push({ waktu, keterangan });
    }
  }
});
