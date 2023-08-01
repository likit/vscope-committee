import Vue from 'vue'
import { auth } from '../firebase'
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

router.beforeEach((to, from , next)=>{
    const requiresAuth = to.matched.some(x => x.meta.requiresAuth)
    if(requiresAuth === true && auth.currentUser === null) {
        next('/')
    } else {
        next()
    }
})

export default router;