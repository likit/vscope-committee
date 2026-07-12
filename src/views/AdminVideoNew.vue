<template>
<section class="section">
  <div class="container">
    <div class="columns">
      <div class="column is-8 is-offset-2">
        <div class="box admin-video-new-shell">
          <div class="level mb-5">
            <div class="level-left">
              <div>
                <p class="title is-4 mb-1">Create New Set</p>
                <p class="has-text-grey">
                  Create a specimen document with an empty videos map.
                </p>
              </div>
            </div>
            <div class="level-right">
              <div class="buttons">
                <b-button type="is-light" @click="$router.push({ name: 'AdminVideos' })">
                  Back to Videos Set
                </b-button>
              </div>
            </div>
          </div>

          <div class="notification is-danger is-light" v-if="loadError">
            {{ loadError }}
          </div>

          <b-field label="Name">
            <b-input v-model="form.name" placeholder="Specimen name" />
          </b-field>

          <b-field label="Type">
            <b-input v-model="form.type" placeholder="Specimen type" />
          </b-field>

          <div class="buttons is-right mt-5">
            <b-button type="is-light" @click="$router.push({ name: 'AdminVideos' })">
              Cancel
            </b-button>
            <b-button type="is-primary" :loading="isSaving" @click="createSet">
              Create Set
            </b-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
</template>

<script>
import { db } from '../firebase'
import { addDoc, collection } from 'firebase/firestore'

export default {
  name: 'AdminVideoNew',
  data () {
    return {
      form: {
        name: '',
        type: '',
      },
      isSaving: false,
      loadError: '',
    }
  },
  methods: {
    async createSet () {
      const name = String(this.form.name || '').trim()
      const type = String(this.form.type || '').trim()

      if (!name) {
        this.loadError = 'Name is required.'
        return
      }

      this.isSaving = true
      this.loadError = ''

      try {
        const docRef = await addDoc(collection(db, 'specimens'), {
          name,
          type,
          videos: {},
        })

        this.$buefy.toast.open({
          message: 'New set created.',
          type: 'is-success',
        })

        this.$router.push({
          name: 'AdminVideoDetail',
          params: { specimensId: docRef.id },
        })
      } catch (error) {
        console.error('Failed to create specimen set:', error)
        this.loadError = 'Could not create the new set.'
        this.$buefy.toast.open({
          message: this.loadError,
          type: 'is-danger',
        })
      } finally {
        this.isSaving = false
      }
    },
  },
}
</script>

<style scoped>
.admin-video-new-shell {
  border-radius: 18px;
}
</style>
