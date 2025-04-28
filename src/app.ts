import { Router } from './router'
import { TivioService } from './tivioService'
import { UI } from './ui'

import type { SimpleScreen } from './tivioService'

// Define types for route parameters
interface RouteParams {
    id?: string;
}

class App {
    currentScreenId: string | null = null
    screens: SimpleScreen[] = []
    
    constructor() {}

    private getContentElement(): HTMLElement {
        const element = document.getElementById('app-content')
        if (!element) {
            throw new Error('Content element not found')
        }
        return element
    }

    async initialize(): Promise<void> {
        console.log('Initializing App...')
        try {
            // Initialize Tivio SDK first
            await TivioService.initializeTivio()
            console.log('Tivio SDK Ready.')

            // Get screen list
            this.screens = TivioService.getScreens()
            if (!this.screens || this.screens.length === 0) {
                console.error('No screens found!')
                UI.clearContent()
                try {
                    this.getContentElement().textContent = 'Configuration error: No screens available.'
                } catch (error) {
                    console.error('Could not set error message:', error)
                }
                return
            }

            // Initial UI setup
            try {
                UI.renderNavMenu(this.screens, this.currentScreenId)
                
                // Check for current user and update auth links
                const currentUser = TivioService.getCurrentUser()
                UI.updateAuthLinks(!!currentUser, '') // currentUser?.email
            } catch (error) {
                console.error('Error during UI initialization:', error)
            }

            // Setup routes
            this.setupRoutes()

            // Start the router
            Router.start()
            
            // Listen for logout events
            document.addEventListener('logout-requested', async () => {
                try {
                    await TivioService.signOut()
                    UI.updateAuthLinks(false)
                    Router.navigateTo('#')
                } catch (error) {
                    console.error('Logout failed:', error)
                }
            })

        } catch (error) {
            console.error('App Initialization failed:', error)
            try {
                UI.clearContent()
                this.getContentElement().innerHTML = `
                    <div class="error-container">
                        <h1>Application Error</h1>
                        <p>Failed to initialize the application. Please check console.</p>
                    </div>
                `
            } catch (displayError) {
                console.error('Could not display error message:', displayError)
            }
        }
    }

    async loadAndRenderScreen(screenId: string): Promise<void> {
        this.currentScreenId = screenId
        try {
            UI.showLoading()
            UI.renderNavMenu(this.screens, this.currentScreenId)
            
            const screenData = await TivioService.getScreenById(screenId)
            console.log('Screen Data Received for rendering:', screenData)
            UI.renderScreen(screenData, this.loadAndRenderScreen.bind(this))
        } catch (error: any) {
            console.error(`Failed to load screen ${screenId}:`, error)
            try {
                UI.clearContent()
                this.getContentElement().innerHTML = `
                    <div class="error-container">
                        <h1>Error</h1>
                        <p>Error loading screen: ${error.message || 'Unknown error'}</p>
                    </div>
                `
            } catch (displayError) {
                console.error('Could not display error message:', displayError)
            }
        }
    }

    setupRoutes(): void {
        // Default route (e.g., home screen)
        Router.addRoute('#', () => {
            const defaultScreenId = this.screens[0]?.id
            if (defaultScreenId) {
                Router.navigateTo(`#screen/${defaultScreenId}`)
            } else {
                console.warn('No default screen to navigate to.')
                try {
                    UI.clearContent()
                    this.getContentElement().textContent = 'No screen selected.'
                } catch (error) {
                    console.error('Could not display message:', error)
                }
            }
        })

        // Route for displaying a screen
        Router.addRoute('#screen/:id', async (params?: RouteParams) => {
            if (!params?.id) {
                return
            }
            await this.loadAndRenderScreen(params.id)
        })

        // Route for video details
        Router.addRoute('#video/:id', async (params?: RouteParams) => {
            if (!params?.id) {
                return
            }
            try {
                UI.showLoading()
                const videoData = await TivioService.getVideoById(params.id)
                UI.renderVideoDetail(videoData)
            } catch (error) {
                console.error(`Failed to load video ${params.id}:`, error)
                try {
                    UI.clearContent()
                    this.getContentElement().innerHTML = `
                        <div class="error-container">
                            <h1>Error</h1>
                            <p>Error loading video details: ${error || 'Unknown error'}</p>
                        </div>
                    `
                } catch (displayError) {
                    console.error('Could not display error message:', displayError)
                }
            }
        })

        // Route for channel details
        Router.addRoute('#channel/:id', async (params?: RouteParams) => {
            if (!params?.id) {
                return
            }
            try {
                UI.showLoading()
                const channelData = await TivioService.getTvChannelById(params.id)
                UI.renderChannelDetail(channelData)
            } catch (error) {
                console.error(`Failed to load channel ${params.id}:`, error)
                try {
                    UI.clearContent()
                    this.getContentElement().innerHTML = `
                        <div class="error-container">
                            <h1>Error</h1>
                            <p>Error loading channel details: ${error || 'Unknown error'}</p>
                        </div>
                    `
                } catch (displayError) {
                    console.error('Could not display error message:', displayError)
                }
            }
        })

        // Route for login page
        Router.addRoute('#login', () => {
            UI.renderLoginForm(this.handleLoginSubmit.bind(this))
        })

        // Route for registration page
        Router.addRoute('#register', () => {
            UI.renderRegisterForm(this.handleRegisterSubmit.bind(this))
        })
    }

    async handleLoginSubmit(email: string, password: string): Promise<void> {
        console.log('Attempting login for:', email)
        try {
            const userCredential = await TivioService.signInWithEmailAndPassword(email, password)
            console.log('Login Successful:', userCredential)
            UI.updateAuthLinks(true, '') // userCredential.user.email
            Router.navigateTo('#')
        } catch (error) {
            console.error('Login failed:', error)
            throw error
        }
    }

    async handleRegisterSubmit(email: string, password: string): Promise<void> {
        console.log('Attempting registration for:', email)
        try {
            const userCredential = await TivioService.createUserWithEmailAndPassword(email, password)
            console.log('Registration Successful:', userCredential)
        } catch (error) {
            console.error('Registration failed:', error)
            throw error
        }
    }
}

export default App 