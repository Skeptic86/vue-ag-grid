<template>
  <div id="app">
    <header>
      <h1>Tree Store with AgGrid</h1>
      <p>Демонстрация работы с древовидной структурой данных</p>
    </header>
    <main>
      <TreeGrid />
    </main>
  </div>
</template>

<script setup lang="ts">
import TreeGrid from './components/TreeGrid/TreeGrid.vue'
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans',
    'Helvetica Neue', sans-serif;
}

#app {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

header {
  background: #2c3e50;
  color: white;
  padding: 20px;
  text-align: center;
}

header h1 {
  margin-bottom: 10px;
}

main {
  flex: 1;
  overflow: hidden;
}
</style>
