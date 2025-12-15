import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'

import { ModuleRegistry } from 'ag-grid-community'
import { ClientSideRowModelModule } from 'ag-grid-community'
import { RowGroupingModule } from 'ag-grid-enterprise'
import { TreeDataModule } from 'ag-grid-enterprise'

ModuleRegistry.registerModules([ClientSideRowModelModule, RowGroupingModule, TreeDataModule])

createApp(App).mount('#app')
