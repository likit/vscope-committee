<template>
<section class="section">
  <div class="container">
    <div class="columns">
      <div class="column is-one-third is-offset-4">
        <nav class="panel">
          <p class="panel-heading">
            Specimens
          </p>
          <a class="panel-block" v-for="sp in specimens" :key="sp.id">
            <span class="panel-icon">
              <i class="fas fa-chevron-right"></i>
            </span>
            {{ sp.name }}
          </a>
        </nav>
      </div>
    </div>
  </div>
</section>
</template>

<script>
import { db } from '../firebase'
import { collection, getDocs } from 'firebase/firestore'

export default {
  name: "Index",
  data () {
    return {
      specimens: [],
    }
  },
  async mounted() {
    const dbRef = collection(db, 'specimens')
    const querySnapshot = await getDocs(dbRef)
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