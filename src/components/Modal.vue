<template>
  <div class="modal-overlay">
    <div class="modal-content">
      <span class="close-btn" @click="$emit('close')">&times;</span>
      <h2>{{ project.name }}</h2>
      <p>{{ project.description }}</p>
      <button>Инвестировать</button>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal-content {
  background-color: #1a202c;
  padding: 30px;
  border-radius: 10px;
  text-align: center;
}

.close-btn {
  float: right;
  cursor: pointer;
  font-size: 24px;
}
</style>

<script>
export default{
    props:{
        "project": Object
    }
}
</script>