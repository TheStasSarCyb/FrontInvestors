<!-- components/ModalDialog.vue -->
<template>
  <div class="modal-overlay" @click="close">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h2>{{ title }}</h2>
        <button @click="close" class="close-btn">&times;</button>
      </div>
      <div class="modal-body">
        <slot name="body"></slot>
      </div>
      <div class="modal-footer">
        <button @click="close" class="btn-secondary">Отмена</button>
        <button
          @click="save"
          class="btn-primary"
          :disabled="disabled || loading"
        >
          <i v-if="loading" class="fas fa-spinner fa-spin"></i>
          {{ loading ? 'Сохранение...' : 'Подтвердить' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: ['title', 'disabled', 'loading'],
  methods: {
    close() {
      this.$emit('close');
    },
    save() {
      this.$emit('save');
    }
  }
};
</script>