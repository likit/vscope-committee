<template>
<section class="section">
  <div class="container">
    <h1 class="has-text-centered title">
      ตัวอย่าง {{ specimensName }}
    </h1>
    <div v-for="video in videos" v-bind:key="video.name" class="columns">
      <div class="column">
        <h1 class="title is-size-4 has-text-centered">
          {{ video.title }}
        </h1>
        <video :src="video.url" controls controlsList="nodownload" width="800" oncontextmenu="return false;"></video>
      </div>
    </div>
    <div class="columns">
      <div class="column">
        <div class="buttons is-centered">
          <b-button @click="$router.push({ name: 'Index' })" class="is-light">Back</b-button>
        </div>
      </div>
    </div>
  </div>
</section>
</template>

<script>
import { storage } from "../firebase";
import { db } from "../firebase"
import { getDoc, doc } from 'firebase/firestore'
import { ref, getDownloadURL } from 'firebase/storage'

export default {
  // eslint-disable-next-line
  name: "Videos",
  data () {
    return {
      videos: [],
      specimensName: null,
    }
  },
  async mounted() {
    const specimensId = this.$route.params.specimensId
    const docRef = doc(db, 'specimens', specimensId)
    const docSnapshot = await getDoc(docRef)
    if (docSnapshot.exists()) {
      let specimens = docSnapshot.data()
      this.specimensName = specimens.name
      const videoEntries = Object.entries(specimens.videos || {}).map(([key, video]) => ({
        name: (video && video.name) || key,
        title: (video && video.title) || '',
      }))

      for (const v of videoEntries) {
        if (!v || !v.name) {
          continue
        }
        const videoRef = ref(storage, 'videos/' + v.name)
        let url = await getDownloadURL(videoRef)
        this.videos.push({
          name: v.name,
          title: v.title,
          url: url
        })
      }
    }
  }
}
</script>

<style scoped>

</style>
