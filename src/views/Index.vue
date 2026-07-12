<template>
<section class="section">
  <div class="container">
    <div class="columns">
      <div class="column is-8 is-offset-2">
        <div
          class="notification committee-status"
          :class="statusNotificationClass"
          v-if="committeeStatus !== null"
        >
          <div class="is-flex is-justify-content-space-between is-align-items-center is-flex-wrap-wrap">
            <div>
              <strong>{{ statusTitle }}</strong>
              <div>{{ statusText }}</div>
            </div>
            <div class="status-pill" :class="statusPillClass">
              {{ committeeStatusLabel }}
            </div>
          </div>
          <div v-if="userLabel" class="mt-2">
            <small>Signed in as: {{ userLabel }}</small>
          </div>
        </div>
      </div>
    </div>
    <div class="columns">
      <div class="column is-one-third is-offset-4">
        <nav class="panel">
          <p class="panel-heading">
            Specimens
          </p>
          <router-link class="panel-block" v-for="sp in specimens" v-bind:key="sp.id"
                       :to="{ name: 'Videos', params: { specimensId: sp.id }}">
            <span class="panel-icon">
              <i class="fas fa-chevron-right"></i>
            </span>
            {{ sp.name }}
          </router-link>
        </nav>
      </div>
    </div>
    <div class="buttons is-centered">
      <b-button type="is-info" @click="$router.push({ name: 'Admin' })">
        Admin Control
      </b-button>
      <b-button type="is-primary is-light" @click="logout">Log Out</b-button>
    </div>
    <b-loading :is-full-page="true" v-model="isLoading"></b-loading>
  </div>
</section>
</template>

<script>
import { auth, db } from '../firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { collection, getDocs, limit, query, where } from 'firebase/firestore'

export default {
  // eslint-disable-next-line
  name: "Index",
  data () {
    return {
      specimens: [],
      isLoading: false,
      userLabel: '',
      committeeStatus: null,
      committeeStatusLabel: '',
      statusPillClass: 'is-info',
      statusText: '',
      statusTitle: '',
      statusNotificationClass: 'is-info is-light',
      unsubscribe: null,
    }
  },
  methods: {
    async loadCommitteeStatus(user) {
      this.userLabel = user ? (user.displayName || user.email || '') : ''
      this.committeeStatus = null
      this.committeeStatusLabel = ''
      this.statusPillClass = 'is-info'
      this.statusText = ''
      this.statusTitle = ''
      this.statusNotificationClass = 'is-info is-light'

      if (!user) {
        return
      }

      const committeeQuery = query(
        collection(db, 'committee'),
        where('email', '==', user.email),
        limit(1)
      )
      const committeeSnapshot = await getDocs(committeeQuery)
      console.log('[Index] committee query result:', {
        email: user.email,
        empty: committeeSnapshot.empty,
        size: committeeSnapshot.size,
        docs: committeeSnapshot.docs.map((committeeDoc) => ({
          id: committeeDoc.id,
          data: committeeDoc.data(),
        })),
      })
      const committeeData = committeeSnapshot.empty ? null : committeeSnapshot.docs[0].data()

      this.statusTitle = 'Committee Login Status'
      if (committeeData) {
        this.committeeStatus = true
        this.committeeStatusLabel = 'AUTHORIZED'
        this.statusPillClass = 'is-success'
        this.statusNotificationClass = 'is-success is-light'
        this.statusText = 'You are signed in as an authorized committee member.'
      } else {
        this.committeeStatus = false
        this.committeeStatusLabel = 'NOT FOUND'
        this.statusPillClass = 'is-danger'
        this.statusNotificationClass = 'is-danger is-light'
        this.statusText = 'No matching committee record was found for this account.'
      }
    },
    logout () {
      signOut(auth)
    }
  },
  async mounted() {
    this.unsubscribe = onAuthStateChanged(auth, async (user) => {
      await this.loadCommitteeStatus(user)
    })

    // Specimen loading is temporarily disabled while authentication is tested.
  }
  ,
  beforeDestroy () {
    if (typeof this.unsubscribe === 'function') {
      this.unsubscribe()
    }
  }
}
</script>

<style scoped>
.committee-status {
  border-radius: 14px;
}

.status-pill {
  border-radius: 999px;
  color: #fff;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 0.35rem 0.75rem;
}

.status-pill.is-success {
  background: #23d160;
}

.status-pill.is-warning {
  background: #ffb020;
}

.status-pill.is-danger {
  background: #f14668;
}

</style>
