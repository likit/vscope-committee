<template>
<section class="section">
  <div class="container">
    <div class="columns">
      <div class="column is-one-third is-offset-4">
        <nav class="panel">
          <p class="panel-heading">
            Specimens
          </p>
          <router-link class="panel-block" v-for="sp in specimens" :key="sp.id"
                       :to="{ name: 'Videos', params: { specimensId: sp.id }}">
            <span class="panel-icon">
              <i class="fas fa-chevron-right"></i>
            </span>
            {{ sp.name }}
          </router-link>
        </nav>
      </div>
    </div>
    <div class="columns">
      <div class="column has-text-centered">
        <figure class="image is-128x128 is-inline-block">
          <img src="../assets/qrcode.jpg">
        </figure>
      </div>
    </div>
    <div class="columns">
      <div class="column has-text-centered">
        กรุณาตอบแบบประเมินคุณภาพตัวอย่างโดยการแสกน QR Code หรือ <a href="https://forms.gle/6EzrE4VuN5trahbC9">คลิกที่นี่</a>
      </div>
    </div>
    <div class="buttons is-centered">
      <b-button type="is-primary is-light" @click="logout">Log Out</b-button>
    </div>
    <b-loading :is-full-page="true" v-model="isLoading"></b-loading>
  </div>
</section>
</template>

<script>
import { db } from '../firebase'
import { auth } from '../firebase'
import { signOut } from 'firebase/auth'
import { collection, getDocs, orderBy, query } from 'firebase/firestore'

export default {
  name: "Index",
  data () {
    return {
      specimens: [],
    }
  },
  computed : {
    isLoading () {
      return this.specimens.length === 0
    }
  },
  methods: {
    logout () {
      signOut(auth)
    }
  },
  async mounted() {
    const dbRef = collection(db, 'specimens')
    const q = query(dbRef, orderBy('name'))
    const querySnapshot = await getDocs(q)
    querySnapshot.forEach((d)=>{
      let data = d.data()
      data.id = d.id
      this.specimens.push(data)
    })
  }
}
</script>

<style scoped>

</style>