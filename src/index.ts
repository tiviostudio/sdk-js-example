import { createTivio } from '@tivio/sdk-js'

import App from './app'
import '../styles.css'

// Wait for DOM content to be fully loaded before initializing the app
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const app = new App()
        await app.initialize()
        console.log('App initialized successfully')
    } catch (error) {
        console.error('Failed to initialize app:', error)
        const appContent = document.getElementById('app-content')
        if (appContent) {
            appContent.innerHTML = `
                <div class="error-container">
                    <h1>Application Error</h1>
                    <p>Sorry, there was a problem initializing the application.</p>
                    <p>Please try refreshing the page or contact support if the problem persists.</p>
                </div>
            `
        }
    }
})

// Remove old initialization code
// const conf = { 
//     secret: 'MPOCmrO5p3mIJCo6WVYR', 
//     applicationId: 'micEeZCQvGG8OTDK4cJm',
//     deviceCapabilities: [],
//     currency: 'EUR',
//     customer: 'JOJ', 
// }

// const screens = [
//     { name: 'Home', id: 'screen-Lxye9UzYirbdU8gT6zIZ' },
//     { name: 'Serialy', id: 'screen-6u1OuNZpEZJ5mvFAr_kwA' },
//     { name: 'Filmy', id: 'screen-sDYvdxFDr6YuXBrJNq4Pf' },
//     { name: 'Deti', id: 'screen-vmptBEawEZaKP5VzokZeE' },
//     { name: 'Dokumenty', id: 'screen-d_xouIReAph2uSRkR70eb' },
// ];

// async function main() {
//     const tivio = await createTivio()(conf);
// }

// main();

