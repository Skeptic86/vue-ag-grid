<script setup lang="ts">
defineProps<{ isGroup: boolean }>()
</script>

<template>
  <span :class="isGroup ? 'badge-group' : 'badge-item'">
    {{ isGroup ? 'Группа' : 'Элемент' }}
  </span>
</template>
