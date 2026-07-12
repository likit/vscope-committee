import Vue from 'vue'
import { auth, authReady } from '../firebase'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

const routes = [
    {
        path: '/',
        name: 'Main',
        meta: {
            title: 'Main Page',
        },
        component: () => import('../views/Main')
    },
    {
        path: '/index',
        name: 'Index',
        meta: {
            title: 'Main Page',
            requiresAuth: true
        },
        component: () => import('../views/Index')
    },
    {
        path: '/admin',
        name: 'Admin',
        meta: {
            title: 'Admin Control',
            requiresAuth: true
        },
        component: () => import('../views/Admin')
    },
    {
        path: '/admin/videos',
        name: 'AdminVideos',
        meta: {
            title: 'Specimen Video Administration',
            requiresAuth: true
        },
        component: () => import('../views/AdminVideos')
    },
    {
        path: '/admin/videos/new',
        name: 'AdminVideoNew',
        meta: {
            title: 'Create New Set',
            requiresAuth: true
        },
        component: () => import('../views/AdminVideoNew')
    },
    {
        path: '/admin/videos/:specimensId/new-video',
        name: 'AdminVideoForm',
        meta: {
            title: 'New Video',
            requiresAuth: true
        },
        component: () => import('../views/AdminVideoForm')
    },
    {
        path: '/admin/videos/:specimensId',
        name: 'AdminVideoDetail',
        meta: {
            title: 'Specimen Videos',
            requiresAuth: true
        },
        component: () => import('../views/AdminVideoDetail')
    },
    {
        path: '/videos/:specimensId',
        name: 'Videos',
        meta: {
            title: 'Video Main Page',
            requiresAuth: true
        },
        component: () => import('../views/Videos')
    },
]

const router = new VueRouter({
    mode: 'history',
    // eslint-disable-next-line no-undef
    base: process.env.BASE_URL,
    routes
})

router.beforeEach(async (to, from, next) => {
    await authReady
    const requiresAuth = to.matched.some(x => x.meta.requiresAuth)
    if(requiresAuth === true && auth.currentUser === null) {
        next('/')
    } else {
        next()
    }
})

export default router;
