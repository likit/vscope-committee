<template>
<section class="section">
  <div class="container">
    <div class="columns">
      <div class="column is-10 is-offset-1">
        <div class="box admin-videos-shell">
          <div class="level mb-5">
            <div class="level-left">
              <div>
                <p class="title is-4 mb-1">Videos Set</p>
                <p class="has-text-grey">
                  Choose a specimen document to open its videos list page.
                </p>
              </div>
            </div>
            <div class="level-right">
              <div class="buttons">
                <b-button type="is-success" @click="goToNewSet">
                  New Set
                </b-button>
                <b-button type="is-light" @click="$router.push({ name: 'Admin' })">
                  Back to Admin
                </b-button>
                <b-button type="is-primary is-light" @click="$router.push({ name: 'Index' })">
                  Dashboard
                </b-button>
              </div>
            </div>
          </div>

          <div class="notification is-info is-light" v-if="loadError">
            {{ loadError }}
          </div>

          <nav class="panel specimen-panel">
            <p class="panel-heading">All specimen documents</p>
            <div class="panel-block" v-if="isLoading">
              <b-skeleton width="100%" :animated="true"></b-skeleton>
            </div>
            <a
              v-for="specimen in specimens"
              :key="specimen.id"
              class="panel-block specimen-item"
              @click.prevent="openSpecimen(specimen)"
            >
              <span class="panel-icon">
                <i class="fas fa-vial"></i>
              </span>
              <span class="specimen-label">
                <strong>{{ specimen.name || 'Untitled specimen' }}</strong>
                <br />
                <small class="has-text-grey">
                  {{ specimen.type || 'No type set' }}
                </small>
              </span>
            </a>
            <div class="panel-block has-text-grey" v-if="!isLoading && specimens.length === 0">
              No specimens found.
            </div>
          </nav>

          <b-loading :is-full-page="false" v-model="isLoading"></b-loading>
        </div>
      </div>
    </div>
  </div>
</section>
</template>

<script>
import { db } from '../firebase'
import { collection, getDocs } from 'firebase/firestore'

export default {
  name: 'AdminVideos',
  data () {
    return {
      specimens: [],
      isLoading: false,
      loadError: '',
    }
  },
  async mounted () {
    await this.loadSpecimens()
  },
  methods: {
    async loadSpecimens () {
      this.isLoading = true
      this.loadError = ''

      try {
        const snapshot = await getDocs(collection(db, 'specimens'))
        this.specimens = snapshot.docs.map((specimenDoc) => ({
          id: specimenDoc.id,
          ...specimenDoc.data(),
        })).sort((a, b) => {
          const aName = String(a.name || a.id || '').toLowerCase()
          const bName = String(b.name || b.id || '').toLowerCase()
          return aName.localeCompare(bName)
        })
      } catch (error) {
        console.error('Failed to load specimens:', error)
        this.loadError = 'Could not load specimens from Firestore.'
      } finally {
        this.isLoading = false
      }
    },
    openSpecimen (specimen) {
      this.$router.push({
        name: 'AdminVideoDetail',
        params: { specimensId: specimen.id },
      })
    },
    goToNewSet () {
      this.$router.push({ name: 'AdminVideoNew' })
    },
  },
}
</script>

<style scoped>
.admin-videos-shell {
  border-radius: 18px;
}

.specimen-panel {
  border-radius: 14px;
  overflow: hidden;
}

.specimen-item {
  cursor: pointer;
}

.specimen-label {
  display: inline-block;
}
</style>
