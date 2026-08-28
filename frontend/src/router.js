import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('./pages/Home.vue'),
  },
  {
    path: '/workspace/:name(.*)',
    name: 'Workspace',
    component: () => import('./pages/WorkspacePage.vue'),
  },
  {
    path: '/:doctype/new',
    name: 'DocTypeNew',
    component: () => import('./pages/DocTypeForm.vue'),
  },
  {
    path: '/:doctype/:name(.*)',
    name: 'DocTypeForm',
    component: () => import('./pages/DocTypeForm.vue'),
  },
  {
    path: '/:doctype',
    name: 'DocTypeList',
    component: () => import('./pages/DocTypeList.vue'),
  },
]

const router = createRouter({
  history: createWebHistory('/uienhancer'),
  routes,
})

export default router
