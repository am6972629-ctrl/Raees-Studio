import { initializeApp, getApps, getApp } from 'firebase/app'
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth'

const firebaseConfig = {
  apiKey: "AIzaSyCfLrN_t-V7BR2LgVtGADao-wWvinRiI2M",
  authDomain: "raees-studio.firebaseapp.com",
  projectId: "raees-studio",
  appId: "1:274216300651:web:f8c829c5fadb884aefc12e"
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig)
const auth = getAuth(app)

export async function getCurrentIdToken() {
  const user = auth.currentUser
  if (!user) throw new Error('Please log in to use AI tools.')
  return user.getIdToken()
}

export function initFirebaseAuth() {
  const home = document.getElementById('homeScreen')
  if (!home || document.getElementById('raees-auth')) return

  const panel = document.createElement('section')
  panel.id = 'raees-auth'
  panel.innerHTML = `
    <div class="ra-auth-heading">
      <strong>Raees Studio Account</strong>
      <span id="ra-auth-status">Not signed in</span>
    </div>
    <div id="ra-auth-form">
      <input id="ra-auth-email" type="email" placeholder="Email address"
        autocomplete="email" required>
      <input id="ra-auth-password" type="password" placeholder="Password (minimum 6 characters)"
        autocomplete="current-password" minlength="6" required>
      <div class="ra-auth-actions">
        <button type="button" id="ra-auth-login">Log In</button>
        <button type="button" id="ra-auth-signup">Create Account</button>
      </div>
    </div>
    <div id="ra-auth-user" hidden>
      <span id="ra-auth-welcome"></span>
      <button type="button" id="ra-auth-logout">Log Out</button>
    </div>
    <p id="ra-auth-message" role="status"></p>
  `
  const header = home.querySelector('.home-header')
  if (header) header.insertAdjacentElement('afterend', panel)
  else home.prepend(panel)

  const $ = id => panel.querySelector('#' + id)
  const message = text => { $('ra-auth-message').textContent = text }

  async function runAuth(action) {
    const email = $('ra-auth-email').value.trim()
    const password = $('ra-auth-password').value

    if (!email || !password) {
      message('Enter your email and password.')
      return
    }
    if (password.length < 6) {
      message('Password must be at least 6 characters.')
      return
    }

    $('ra-auth-login').disabled = true
    $('ra-auth-signup').disabled = true
    message('Please wait...')

    try {
      if (action === 'signup') {
        await createUserWithEmailAndPassword(auth, email, password)
      } else {
        await signInWithEmailAndPassword(auth, email, password)
      }
      message(action === 'signup' ? 'Account created successfully.' : 'Login successful.')
    } catch (error) {
      const errors = {
        'auth/email-already-in-use': 'This email already has an account. Please log in.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/weak-password': 'Choose a stronger password with at least 6 characters.',
        'auth/invalid-credential': 'Email or password is incorrect.',
        'auth/network-request-failed': 'Network error. Check your internet connection.',
        'auth/too-many-requests': 'Too many attempts. Try again later.'
      }
      message(errors[error.code] || error.message || 'Authentication failed.')
    } finally {
      $('ra-auth-login').disabled = false
      $('ra-auth-signup').disabled = false
    }
  }

  $('ra-auth-login').addEventListener('click', () => runAuth('login'))
  $('ra-auth-signup').addEventListener('click', () => runAuth('signup'))
  $('ra-auth-logout').addEventListener('click', async () => {
    try {
      await signOut(auth)
      message('You have logged out.')
    } catch (error) {
      message(error.message || 'Logout failed.')
    }
  })

  onAuthStateChanged(auth, user => {
    $('ra-auth-form').hidden = !!user
    $('ra-auth-user').hidden = !user
    $('ra-auth-status').textContent = user ? 'Signed in' : 'Not signed in'
    $('ra-auth-welcome').textContent = user ? 'Signed in as ' + user.email : ''
  })
}
