// js/components/order-form.js
Vue.component('order-form', {
  template: '#tpl-order',
  props: {
    paket: { type: Array, default: () => [] },
    ekspedisi: { type: Array, default: () => [] }
  },
  data() {
    return {
      form: {
        nim: '', nama: '', upbjj: '', paket: '', ekspedisi: '',
        catatan: ''
      },
      errors: {},
      selectedPaket: null,
      submitted: false
    };
  },
  methods: {
    fmtHarga(v) { return 'Rp ' + Number(v).toLocaleString('id-ID'); },
    onPaketChange() {
      this.selectedPaket = this.paket.find(p => p.kode === this.form.paket) || null;
    },
    validate() {
      const e = {};
      if (!this.form.nim.trim()) e.nim = 'NIM wajib diisi';
      if (!this.form.nama.trim()) e.nama = 'Nama wajib diisi';
      if (!this.form.upbjj) e.upbjj = 'Pilih UPBJJ';
      if (!this.form.paket) e.paket = 'Pilih paket';
      if (!this.form.ekspedisi) e.ekspedisi = 'Pilih ekspedisi';
      return e;
    },
    submit() {
      this.errors = this.validate();
      if (Object.keys(this.errors).length) return;
      this.$emit('created', { ...this.form, paketDetail: this.selectedPaket });
      this.submitted = true;
    },
    reset() {
      this.form = { nim: '', nama: '', upbjj: '', paket: '', ekspedisi: '', catatan: '' };
      this.errors = {}; this.selectedPaket = null; this.submitted = false;
    },
    keydown(e) { if (e.key === 'Enter') this.submit(); }
  }
});
