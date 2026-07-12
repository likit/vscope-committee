<template>
<section class="section">
  <div class="container">
    <div class="columns">
      <div class="column is-10 is-offset-1">
        <div class="box admin-video-detail-shell">
          <div class="level mb-5">
            <div class="level-left">
              <div>
                <p class="title is-4 mb-1">
                  {{ specimensName || 'Videos List' }}
                </p>
                <p class="has-text-grey">
                  Videos related to the selected specimen document.
                </p>
              </div>
            </div>
            <div class="level-right">
              <div class="buttons">
                <b-button type="is-success" @click="goToNewVideo">
                  New Video
                </b-button>
                <b-button type="is-light" @click="$router.push({ name: 'AdminVideos' })">
                  Back to Videos Set
                </b-button>
                <b-button type="is-primary is-light" @click="$router.push({ name: 'Admin' })">
                  Admin
                </b-button>
              </div>
            </div>
          </div>

          <div class="notification is-info is-light" v-if="loadError">
            {{ loadError }}
          </div>

          <div v-if="isLoading" class="py-6">
            <b-skeleton height="80px" :animated="true"></b-skeleton>
          </div>

          <div v-else>
            <div class="notification is-light" v-if="videos.length === 0">
              No videos are attached to this specimen yet.
            </div>

            <div v-for="video in videos" :key="video.name" class="box video-card">
              <div class="is-flex is-justify-content-space-between is-align-items-start is-flex-wrap-wrap">
                <div>
                  <p class="title is-5 mb-2">{{ video.title || video.name }}</p>
                  <p class="has-text-grey">
                    File name: {{ video.name }}
                  </p>
                </div>
                <div class="buttons video-actions">
                  <b-button
                    type="is-link is-light"
                    size="is-small"
                    icon-left="pen"
                    @click="editVideo(video)"
                  >
                    Edit
                  </b-button>
                  <b-button
                    type="is-danger is-light"
                    size="is-small"
                    icon-left="trash"
                    @click="deleteVideo(video)"
                  >
                    Delete
                  </b-button>
                </div>
              </div>
              <video
                class="video-player mt-4"
                :src="video.url"
                controls
                controlsList="nodownload"
                oncontextmenu="return false;"
              ></video>
            </div>
          </div>

        </div>
      </div>
    </div>
  </div>
</section>
</template>

<script>
import { storage, db } from '../firebase'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { deleteObject, ref, getDownloadURL } from 'firebase/storage'

export default {
  name: 'AdminVideoDetail',
  data () {
    return {
      videos: [],
      specimensName: null,
      isLoading: false,
      loadError: '',
    }
  },
  async mounted () {
    await this.loadVideos()
  },
  methods: {
    goToNewVideo () {
      this.$router.push({
        name: 'AdminVideoForm',
        params: { specimensId: this.$route.params.specimensId },
      })
    },
    editVideo (video) {
      this.$router.push({
        name: 'AdminVideoForm',
        params: { specimensId: this.$route.params.specimensId },
        query: { videoName: video.name },
      })
    },
    confirmDeleteVideo (video) {
      return new Promise((resolve) => {
        this.$buefy.dialog.confirm({
          title: 'Delete Video',
          message: `Delete video "${video.name}"? This will remove the file from Storage and the record from this specimen.`,
          confirmText: 'Delete',
          cancelText: 'Cancel',
          type: 'is-danger',
          hasIcon: true,
          onConfirm: () => resolve(true),
          onCancel: () => resolve(false),
        })
      })
    },
    async deleteVideo (video) {
      const confirmed = await this.confirmDeleteVideo(video)
      if (!confirmed) {
        return
      }

      try {
        const specimensId = this.$route.params.specimensId
        const specimenRef = doc(db, 'specimens', specimensId)
        const docSnapshot = await getDoc(specimenRef)
        if (!docSnapshot.exists()) {
          throw new Error('Specimen not found.')
        }

        const specimen = docSnapshot.data()
        const nextVideos = { ...(specimen.videos || {}) }
        delete nextVideos[video.name]

        await updateDoc(specimenRef, {
          videos: nextVideos,
        })

        await deleteObject(ref(storage, 'videos/' + video.name)).catch((error) => {
          console.warn('Storage delete skipped or failed:', error)
        })

        this.videos = this.videos.filter((item) => item.name !== video.name)

        this.$buefy.toast.open({
          message: 'Video deleted.',
          type: 'is-success',
        })
      } catch (error) {
        console.error('Failed to delete video:', error)
        this.$buefy.toast.open({
          message: 'Could not delete the video.',
          type: 'is-danger',
        })
      }
    },
    normalizeVideos (videos) {
      if (!videos) {
        return []
      }

      if (typeof videos === 'object') {
        return Object.entries(videos)
          .map(([key, video]) => ({
            name: (video && video.name) || key,
            title: (video && video.title) || '',
          }))
          .filter((video) => video.name)
      }

      return []
    },
    async loadVideos () {
      this.isLoading = true
      this.loadError = ''
      this.videos = []

      try {
        const specimensId = this.$route.params.specimensId
        const docRef = doc(db, 'specimens', specimensId)
        const docSnapshot = await getDoc(docRef)

        if (!docSnapshot.exists()) {
          this.loadError = 'Specimen not found.'
          return
        }

        const specimen = docSnapshot.data()
        this.specimensName = specimen.name
        const videoEntries = this.normalizeVideos(specimen.videos)

        for (const video of videoEntries) {
          const videoRef = ref(storage, 'videos/' + video.name)
          const url = await getDownloadURL(videoRef)
          this.videos.push({
            name: video.name,
            title: video.title || '',
            url,
          })
        }
      } catch (error) {
        console.error('Failed to load specimen videos:', error)
        this.loadError = 'Could not load videos for this specimen.'
      } finally {
        this.isLoading = false
      }
    },
  },
}
</script>

<style scoped>
.admin-video-detail-shell {
  border-radius: 18px;
}

.video-card {
  border-radius: 14px;
}

.video-player {
  width: 100%;
  max-width: 960px;
}

.video-actions {
  margin-left: auto;
}
</style>
