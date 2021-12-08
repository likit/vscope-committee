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
        },
        component: () => import('../views/Index')
    }
]

const router = new VueRouter({
    mode: 'history',
    base: process.env.BASE_URL,
    routes
})

router.beforeEach((to, from , next)=>{
    const requiresAuth = to.matched.some(x => x.meta.requiresAuth)
    if(requiresAuth === true && auth.currentUser.email === null) {
        next('/')
    } else {
        next()
    }
})

export default router;