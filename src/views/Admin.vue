<template>
<section class="section">
  <div class="container">
    <div class="columns">
      <div class="column is-8 is-offset-2">
        <div class="box admin-shell">
          <p class="title is-4 has-text-centered mb-2">Admin Control</p>
          <p class="has-text-centered has-text-grey mb-5">
            หน้านี้สำหรับจัดการข้อมูลของกรรมการ
          </p>

          <div class="notification is-success is-light" v-if="user">
            <strong>Logged in as:</strong> {{ user.displayName || user.email }}
            <br />
            <strong>Status:</strong> Authorized committee member
          </div>

          <div class="notification is-info is-light">
            เลือกเครื่องมือด้านล่างเพื่อจัดการข้อมูลที่เกี่ยวข้อง
          </div>

          <div class="buttons is-centered is-flex-wrap-wrap mt-5">
            <b-button type="is-link" @click="goToVideoAdmin">
              Videos Set
            </b-button>
            <b-button type="is-primary" @click="goToIndex">
              Continue to Dashboard
            </b-button>
            <b-button type="is-light" @click="logout">
              Log Out
            </b-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
</template>

<script>
import { auth } from '../firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'

export default {
  name: "AdminControl",
  data () {
    return {
      user: null,
      unsubscribe: null,
    }
  },
  mounted () {
    this.unsubscribe = onAuthStateChanged(auth, (user) => {
      this.user = user
    })
  },
  beforeDestroy () {
    if (typeof this.unsubscribe === 'function') {
      this.unsubscribe()
    }
  },
  methods: {
    goToVideoAdmin () {
      this.$router.push({ name: 'AdminVideos' })
    },
    goToIndex () {
      this.$router.push({ name: 'Index' })
    },
    logout () {
      signOut(auth)
    }
  }
}
</script>

<style scoped>
.admin-shell {
  border-radius: 18px;
}
</style>
