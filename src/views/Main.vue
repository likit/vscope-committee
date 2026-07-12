<template>
<div>
<section class="section">
  <div class="container">
    <div class="columns">
      <div class="column">
        <img src="../assets/MU_Color.png" width="100">
      </div>
    </div>
    <div class="columns">
      <div class="column">
        <h1 class="title has-text-centered has-text-info is-size-4">
          โครงการประกันคุณภาพห้องปฏิบัติการทางปรสิตวิทยาโดยองค์กรภายนอก (EQAP)
        </h1>
        <h1 class="subtitle has-text-centered has-text-info">
          คณะเทคนิคการแพทย์ มหาวิทยาลัยมหิดล
        </h1>
        <p class="has-text-centered has-text-grey mb-4">
          สำหรับกรรมการเท่านั้น
        </p>
      </div>
    </div>
    <div class="columns" v-if="isError">
      <div class="column is-one-third is-offset-4">
        <span class="notification is-danger is-light">
          ไม่สามารถลงชื่อเข้าใช้งานด้วย Google ได้ กรุณาลองใหม่อีกครั้ง
        </span>
      </div>
    </div>
    <div class="columns">
      <div class="column is-one-third is-offset-4 box has-text-centered">
        <div
          class="notification committee-status mb-4"
          :class="statusNotificationClass"
          v-if="authResolved"
        >
          <strong>{{ statusTitle }}</strong>
          <div>{{ statusText }}</div>
          <div class="status-pill mt-2" :class="statusPillClass" v-if="committeeStatusLabel">
            {{ committeeStatusLabel }}
          </div>
          <div v-if="userLabel" class="mt-2">
            <small>Signed in as: {{ userLabel }}</small>
          </div>
        </div>
        <p class="mb-4" v-if="!isAuthenticated">
          ลงชื่อเข้าใช้งานด้วย Google Account
        </p>
        <p class="mb-4" v-else>
          เข้าสู่ระบบเรียบร้อยแล้ว
        </p>
        <div class="buttons is-centered" v-if="!isAuthenticated">
          <b-button
            class="google-signin-button"
            @click="loginWithGoogle"
            :loading="isLoading"
          >
            <span class="google-signin-content">
              <svg class="google-signin-icon" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.1-.4-3.5z"/>
                <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.4 4 24 4c-7.8 0-14.6 4.4-17.7 10.7z"/>
                <path fill="#4CAF50" d="M24 44c5.3 0 10.1-2 13.7-5.2l-6.3-5.2C29.5 35.4 26.9 36 24 36c-5.2 0-9.7-3.1-11.7-7.6l-6.5 5C8.8 39.9 15.8 44 24 44z"/>
                <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1 2.8-3 5.1-5.9 6.7l.1-.1 6.3 5.2C40.1 36.9 44 30.9 44 24c0-1.3-.1-2.1-.4-3.5z"/>
              </svg>
              <span>Sign in with Google</span>
            </span>
          </b-button>
        </div>
        <div class="buttons is-centered" v-else>
          <b-button
            class="admin-link-button"
            @click="$router.push({ name: 'Admin' })"
          >
            Go to Admin Control
          </b-button>
        </div>
      </div>
    </div>
  </div>
</section>
<section class="section">
  <footer class="footer">
    <div class="container">
        <p>
          <small>version.1.0.4</small>
        </p>
        <p>
          <small>Last update: 5, Jan 2022.</small>
        </p>
    </div>
  </footer>
</section>
</div>
</template>

<script>
import { auth, authPersistenceReady, db } from "../firebase"
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup } from "firebase/auth"
import { collection, doc, getDoc, getDocs, limit, query, where } from "firebase/firestore"

export default {
  // eslint-disable-next-line
  name: "Main",
  data () {
    return {
      isLoading: false,
      isError: false,
      isAuthenticated: false,
      authResolved: false,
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
  mounted () {
    console.log('[Main] Firebase authentication listener started')
    this.unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log('[Main] Firebase authentication state changed:', user ? {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
      } : null)
      this.isAuthenticated = !!user
      this.authResolved = true
      if (user) {
        this.isLoading = false
        this.userLabel = user.displayName || user.email || ''
        this.committeeStatus = true
        this.committeeStatusLabel = 'SIGNED IN'
        this.statusPillClass = 'is-success'
        this.statusNotificationClass = 'is-success is-light'
        this.statusTitle = 'Login Status'
        this.statusText = 'You are signed in.'
      } else {
        this.userLabel = ''
        this.committeeStatus = false
        this.committeeStatusLabel = 'SIGNED OUT'
        this.statusPillClass = 'is-warning'
        this.statusNotificationClass = 'is-warning is-light'
        this.statusTitle = 'Login Status'
        this.statusText = 'You are not signed in.'
      }
      this.loadCommitteeStatus(user)
    })
  },
  beforeDestroy () {
    if (typeof this.unsubscribe === 'function') {
      this.unsubscribe()
    }
  },
  methods: {
    normalizeEmail(value) {
      return String(value || '').trim().toLowerCase()
    },
    async getCommitteeData(user) {
      const userEmail = this.normalizeEmail(user?.email)
      if (!userEmail) {
        return null
      }

      const committeeDocId = sessionStorage.getItem('committee_member_doc_id')
      if (committeeDocId) {
        const committeeDocRef = doc(db, 'committee', committeeDocId)
        const committeeDocSnapshot = await getDoc(committeeDocRef)
        if (committeeDocSnapshot.exists()) {
          const committeeData = committeeDocSnapshot.data()
          if (this.normalizeEmail(committeeData?.email) === userEmail) {
            return committeeData
          }
        }
      }

      const committeeQuery = query(
        collection(db, 'committee'),
        where('email', '==', user.email),
        limit(1)
      )
      const committeeSnapshot = await getDocs(committeeQuery)
      console.log('[Main] committee query result:', {
        email: user.email,
        empty: committeeSnapshot.empty,
        size: committeeSnapshot.size,
        docs: committeeSnapshot.docs.map((committeeDoc) => ({
          id: committeeDoc.id,
          data: committeeDoc.data(),
        })),
      })
      return committeeSnapshot.empty ? null : committeeSnapshot.docs[0].data()
    },
    async loadCommitteeStatus(user) {
      if (!user || !user.email) {
        return
      }

      this.userLabel = user.displayName || user.email || ''

      try {
        const committeeData = await this.getCommitteeData(user)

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
          this.statusText = 'Signed in, but no matching committee record was found.'
        }
      } catch (error) {
        console.error('Failed to load committee login status:', error)
        this.statusTitle = 'Login Status'
        this.committeeStatusLabel = 'STATUS UNAVAILABLE'
        this.statusPillClass = 'is-danger'
        this.statusNotificationClass = 'is-danger is-light'
        this.statusText = 'You are signed in, but committee status could not be loaded.'
      }
    },
    async loginWithGoogle () {
      this.isLoading = true
      this.isError = false

      const provider = new GoogleAuthProvider()

      try {
        console.log('[Main] Google sign-in requested')
        await authPersistenceReady
        console.log('[Main] Firebase authentication persistence is ready')
        sessionStorage.setItem('google_signin_pending', '1')
        const result = await signInWithPopup(auth, provider)
        console.log('[Main] Google sign-in completed:', {
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName,
        })
      } catch (error) {
        sessionStorage.removeItem('google_signin_pending')
        console.error('[Main] Google sign-in failed:', {
          code: error.code,
          message: error.message,
          error,
        })
        this.isLoading = false
        this.isError = true
      }
    },
  }
}
</script>

<style scoped>
.google-signin-button {
  background: #fff;
  border: 1px solid #dadce0;
  border-radius: 999px;
  box-shadow: none;
  color: #3c4043;
  font-size: 14px;
  font-weight: 500;
  height: 40px;
  min-width: 240px;
  padding: 0 16px;
  transition: background-color 0.2s ease, box-shadow 0.2s ease,
    border-color 0.2s ease;
}

.google-signin-button:hover,
.google-signin-button:focus {
  background: #f8f9fa;
  border-color: #c6cacc;
  box-shadow: 0 1px 2px rgba(60, 64, 67, 0.15), 0 1px 3px rgba(60, 64, 67, 0.3);
  color: #202124;
}

.admin-link-button {
  background: #1f6feb;
  border: 1px solid #1f6feb;
  border-radius: 999px;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  height: 40px;
  min-width: 240px;
  padding: 0 16px;
}

.admin-link-button:hover,
.admin-link-button:focus {
  background: #1756b3;
  border-color: #1756b3;
  color: #fff;
}

.google-signin-content {
  align-items: center;
  display: inline-flex;
  gap: 12px;
  justify-content: center;
}

.google-signin-icon {
  flex: 0 0 auto;
  height: 18px;
  width: 18px;
}

.committee-status {
  border-radius: 14px;
  text-align: left;
}

.status-pill {
  border-radius: 999px;
  color: #fff;
  display: inline-block;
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
