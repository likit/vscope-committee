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
        <h1 class="title has-text-centered has-text-danger">
          Pilot Project: Digital Specimens
        </h1>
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
      </div>
    </div>
    <div class="columns" v-if="isError">
      <div class="column is-one-third is-offset-4">
        <span class="notification is-danger is-light">
          ไม่สามารถลงชื่อเข้าระบบได้ กรุณาตรวจสอบรหัสผ่าน
        </span>
      </div>
    </div>
    <div class="columns">
      <div class="column is-one-third is-offset-4 box">
        <b-field label="E-mail">
          <b-input type="text" v-model="email"></b-input>
        </b-field>
        <b-field label="รหัสผ่าน">
          <b-input type="password" v-model="password"></b-input>
        </b-field>
        <div class="buttons is-centered">
          <b-button type="is-primary" @click="login" :loading="isLoading">Log In</b-button>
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
import {auth, db} from "../firebase"
import { signInWithEmailAndPassword } from "firebase/auth"
import {collection, addDoc } from "firebase/firestore";

export default {
  name: "Main",
  data () {
    return {
      email: null,
      password: null,
      isLoading: false,
      isError: false,
    }
  },
  methods: {
    login () {
      if (this.email !== null)
        this.isLoading = true
        signInWithEmailAndPassword(auth, this.email, this.password).then(async () => {
          await addDoc(collection(db, 'logs'), {email: this.email, loggedAt: new Date()})
          this.isError = false;
          this.$router.push({name: 'Index'})
        }).catch(()=>{
          this.isLoading = false;
          this.isError = true;
        })
    },
  }
}
</script>

<style scoped>

</style>