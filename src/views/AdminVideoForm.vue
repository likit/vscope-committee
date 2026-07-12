<template>
<section class="section">
  <div class="container">
    <div class="columns">
      <div class="column is-8 is-offset-2">
        <div class="box admin-video-form-shell">
          <div class="level mb-5">
            <div class="level-left">
              <div>
                <p class="title is-4 mb-1">{{ pageTitle }}</p>
                <p class="has-text-grey">{{ pageDescription }}</p>
              </div>
            </div>
            <div class="level-right">
              <div class="buttons">
                <b-button type="is-light" @click="goBack">
                  Back to Videos List
                </b-button>
              </div>
            </div>
          </div>

          <div class="notification is-info is-light" v-if="specimenName">
            Specimen: <strong>{{ specimenName }}</strong>
          </div>

          <div class="notification is-danger is-light" v-if="loadError">
            {{ loadError }}
          </div>

          <div class="notification is-warning is-light" v-if="isEditing">
            <strong>Warning:</strong>
            The filename is taken from the file you choose and cannot be edited directly.
            To change the filename, select a different file.
            Uploading a new file will replace the current video for this record.
          </div>

          <div class="field">
            <label class="label">Video file</label>
            <div class="buttons">
              <b-button type="is-link" @click="openFilePicker">
                {{ selectedFile ? 'Replace File' : 'Choose File' }}
              </b-button>
              <span class="selected-file" v-if="selectedFile">
                {{ selectedFile.name }}
              </span>
              <span class="selected-file" v-else-if="form.name">
                Current file: {{ form.name }}
              </span>
            </div>
            <input
              ref="fileInput"
              class="is-hidden"
              type="file"
              accept="video/*"
              @change="onFileChange"
            />
          </div>

          <b-field label="File name in storage">
            <b-input v-model="form.name" placeholder="example.mp4" readonly />
          </b-field>

          <b-field label="Title">
            <b-input v-model="form.title" placeholder="Video title" />
          </b-field>

          <div class="field" v-if="isSaving">
            <label class="label">Upload progress</label>
            <progress class="progress is-primary" :value="uploadProgress" max="100">
              {{ uploadProgress }}%
            </progress>
            <p class="help">{{ uploadProgress }}%</p>
          </div>

          <div class="buttons is-right mt-5">
            <b-button type="is-light" @click="goBack">Cancel</b-button>
            <b-button type="is-primary" :loading="isSaving" :disabled="isSaving" @click="saveVideo">
              Save Video
            </b-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
</template>

<script>
import { db, storage } from '../firebase'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { deleteObject, ref, uploadBytesResumable } from 'firebase/storage'

export default {
  name: 'AdminVideoForm',
  data () {
    return {
      specimenName: '',
      pageTitle: 'New Video',
      pageDescription: 'Add a new video record to this specimen document.',
      isEditing: false,
      originalVideoName: '',
      selectedFile: null,
      form: {
        name: '',
        title: '',
      },
      isSaving: false,
      uploadProgress: 0,
      loadError: '',
    }
  },
  async mounted () {
    await this.loadSpecimen()
    await this.loadExistingVideo()
  },
  methods: {
    openFilePicker () {
      this.$refs.fileInput && this.$refs.fileInput.click()
    },
    onFileChange (event) {
      const file = event.target.files && event.target.files[0] ? event.target.files[0] : null
      this.selectedFile = file
      this.form.name = file ? file.name : ''
      this.loadError = ''
      this.uploadProgress = 0
    },
    goBack () {
      this.$router.push({
        name: 'AdminVideoDetail',
        params: { specimensId: this.$route.params.specimensId },
      })
    },
    async loadSpecimen () {
      try {
        const specimensId = this.$route.params.specimensId
        const docRef = doc(db, 'specimens', specimensId)
        const docSnapshot = await getDoc(docRef)

        if (!docSnapshot.exists()) {
          this.loadError = 'Specimen not found.'
          return
        }

        const specimen = docSnapshot.data()
        this.specimenName = specimen.name || ''
      } catch (error) {
        console.error('Failed to load specimen for new video form:', error)
        this.loadError = 'Could not load specimen details.'
      }
    },
    async loadExistingVideo () {
      const videoName = String(this.$route.query.videoName || '').trim()
      if (!videoName) {
        return
      }

      try {
        const specimensId = this.$route.params.specimensId
        const docRef = doc(db, 'specimens', specimensId)
        const docSnapshot = await getDoc(docRef)

        if (!docSnapshot.exists()) {
          return
        }

        const specimen = docSnapshot.data()
        const existingVideo = specimen.videos ? specimen.videos[videoName] : null
        if (!existingVideo) {
          return
        }

        this.isEditing = true
        this.originalVideoName = videoName
        this.pageTitle = 'Edit Video'
        this.pageDescription = 'Update the title or replace the stored file.'
        this.form.name = existingVideo.name || videoName
        this.form.title = existingVideo.title || ''
      } catch (error) {
        console.error('Failed to load existing video for editing:', error)
      }
    },
    async saveVideo () {
      const name = String(this.form.name || '').trim()
      const title = String(this.form.title || '').trim()

      if (!this.selectedFile && !this.isEditing) {
        this.loadError = 'Please choose a video file.'
        return
      }

      if (!name) {
        this.loadError = 'File name is required.'
        return
      }

      this.isSaving = true
      this.uploadProgress = 0
      this.loadError = ''

      try {
        const specimensId = this.$route.params.specimensId
        const specimenRef = doc(db, 'specimens', specimensId)
        const docSnapshot = await getDoc(specimenRef)

        if (!docSnapshot.exists()) {
          throw new Error('Specimen not found.')
        }

        const specimen = docSnapshot.data()
        const nextVideos = { ...(specimen.videos || {}) }
        const nextName = name || this.originalVideoName

        if (!nextName) {
          throw new Error('File name is required.')
        }

        if (this.selectedFile) {
          const videoRef = ref(storage, 'videos/' + nextName)

          await new Promise((resolve, reject) => {
            const uploadTask = uploadBytesResumable(videoRef, this.selectedFile)

            uploadTask.on('state_changed', (snapshot) => {
              if (snapshot.totalBytes > 0) {
                this.uploadProgress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
              }
            }, reject, resolve)
          })

          this.uploadProgress = 100
        }

        if (this.isEditing && this.originalVideoName && this.originalVideoName !== nextName) {
          delete nextVideos[this.originalVideoName]
          await deleteObject(ref(storage, 'videos/' + this.originalVideoName)).catch((error) => {
            console.warn('Previous storage file delete skipped or failed:', error)
          })
        }

        nextVideos[nextName] = {
          name: nextName,
          title,
        }

        await updateDoc(specimenRef, {
          videos: nextVideos,
        })

        this.$buefy.toast.open({
          message: this.isEditing ? 'Video updated.' : 'Video saved.',
          type: 'is-success',
        })

        this.$router.push({
          name: 'AdminVideoDetail',
          params: { specimensId },
        })
      } catch (error) {
        console.error('Failed to save specimen video:', error)
        this.loadError = 'Could not save the video.'
        this.$buefy.toast.open({
          message: this.loadError,
          type: 'is-danger',
        })
      } finally {
        this.isSaving = false
        if (this.uploadProgress < 100) {
          this.uploadProgress = 0
        }
      }
    },
  },
}
</script>

<style scoped>
.admin-video-form-shell {
  border-radius: 18px;
}

.selected-file {
  align-self: center;
  color: #4a4a4a;
  font-size: 0.95rem;
}
</style>
