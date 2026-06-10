// js/components/app-modal.js
Vue.component('app-modal', {
  template: '#tpl-modal',
  props: {
    show: { type: Boolean, default: false },
    title: { type: String, default: '' }
  },
  methods: {
    close() { this.$emit('close'); }
  }
});
