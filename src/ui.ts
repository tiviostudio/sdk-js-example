import { Router } from './router'

import type {
    ChannelTile,
    SimpleChannel,
    SimpleRow,
    SimpleScreen,
    SimpleVideo,
    VideoTile,
} from './tivioService'


export class UI {
    private static getContentElement(): HTMLElement {
        const element = document.getElementById('app-content')
        if (!element) {
            throw new Error('Content element not found')
        }
        return element
    }

    private static getNavElement(): HTMLElement {
        const element = document.getElementById('main-nav')
        if (!element) {
            throw new Error('Navigation element not found')
        }
        return element
    }
    
    private static getAuthElement(): HTMLElement {
        const element = document.getElementById('auth-links')
        if (!element) {
            throw new Error('Auth element not found')
        }
        return element
    }

    public static clearContent(): void {
        const contentElement = this.getContentElement()
        contentElement.innerHTML = ''
    }

    public static showLoading(): void {
        this.clearContent()
        const contentElement = this.getContentElement()
        contentElement.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
                <p>Loading...</p>
            </div>
        `
    }

    public static renderNavMenu(screens: SimpleScreen[], currentScreenId: string | null): void {
        try {
            const navElement = this.getNavElement()
            let navHTML = '<ul class="nav-menu">'
            screens.forEach(screen => {
                const isActive = screen.id === currentScreenId ? 'active' : ''
                navHTML += `
                    <li class="${isActive}">
                        <a href="#screen/${screen.id}">${screen.name}</a>
                    </li>
                `
            })
            navHTML += '</ul>'
            
            navElement.innerHTML = navHTML
        } catch (error) {
            console.error('Error rendering navigation menu:', error)
        }
    }

    public static updateAuthLinks(isLoggedIn: boolean, email?: string): void {
        try {
            const authElement = this.getAuthElement()
            if (isLoggedIn && email) {
                authElement.innerHTML = `
                    <span class="user-email">${email}</span>
                    <a href="#" id="logout-link">Logout</a>
                `
                
                // Add event listener for logout
                const logoutLink = document.getElementById('logout-link')
                if (logoutLink) {
                    logoutLink.addEventListener('click', (e) => {
                        e.preventDefault()
                        document.dispatchEvent(new CustomEvent('logout-requested'))
                    })
                }
            } else {
                authElement.innerHTML = `
                    <a href="#login">Login</a>
                    <a href="#register">Register</a>
                `
            }
        } catch (error) {
            console.error('Error updating auth links:', error)
        }
    }

    public static renderScreen(screen: SimpleScreen, refetchCallback?: (screenId: string) => void): void {
        console.log('Rendering SimpleScreen:', screen)
        this.clearContent()
        const contentElement = this.getContentElement()
        
        // Create screen container
        const screenContainer = document.createElement('div')
        screenContainer.className = 'screen-container'
        
        // Add screen title
        const screenTitle = document.createElement('h1')
        screenTitle.className = 'screen-title'
        screenTitle.textContent = screen.name
        screenContainer.appendChild(screenTitle)
        
        // Helper flags
        const hasRows = screen.rows && screen.rows.length > 0
        const hasContent = hasRows && screen.rows!.some(r => r.items && r.items.length > 0)

        if (!hasContent) {
            // Still waiting for content – show spinner
            const loadingRow = document.createElement('div')
            loadingRow.className = 'loading-row'
            loadingRow.innerHTML = '<div class="spinner"></div><p>Loading content...</p>'
            screenContainer.appendChild(loadingRow)

            // Poll again for data
            if (refetchCallback && screen.id) {
                setTimeout(() => {
                    refetchCallback(screen.id)
                }, 2000)
            }
        } else {
            // Render each populated row
            screen.rows!.forEach(row => {
                screenContainer.appendChild(this.createRowElement(row))
            })
        }
        
        contentElement.appendChild(screenContainer)
    }

    private static createRowElement(row: SimpleRow): HTMLElement {
        const rowElement = document.createElement('div')
        rowElement.className = 'content-row'
        
        // Add row title
        const rowTitle = document.createElement('h2')
        rowTitle.className = 'row-title'
        rowTitle.textContent = row.title
        rowElement.appendChild(rowTitle)
        
        // Create tiles container
        const tilesContainer = document.createElement('div')
        tilesContainer.className = 'tiles-container'
        
        // Add tiles
        if (row.items && row.items.length > 0) {
            row.items.forEach(item => {
                let tileElement: HTMLElement
                
                if (item.type === 'video') {
                    tileElement = this.createVideoTileElement(item as VideoTile)
                } else {
                    tileElement = this.createChannelTileElement(item as ChannelTile)
                }
                
                tilesContainer.appendChild(tileElement)
            })
        } else {
            // No items in this row
            const emptyMessage = document.createElement('div')
            emptyMessage.className = 'empty-row-message'
            emptyMessage.textContent = 'No content available'
            tilesContainer.appendChild(emptyMessage)
        }
        
        rowElement.appendChild(tilesContainer)
        return rowElement
    }

    private static createVideoTileElement(video: VideoTile): HTMLElement {
        const tile = document.createElement('div')
        tile.className = 'tile video-tile'
        
        // Use default image if none provided
        const imageUrl = video.image || 'https://via.placeholder.com/300x200?text=Video'
        
        tile.innerHTML = `
            <div class="tile-image">
                <img src="${imageUrl}" alt="${video.title}">
                <div class="play-icon"></div>
            </div>
            <div class="tile-title">${video.title}</div>
        `
        
        // Add click event
        tile.addEventListener('click', () => {
            Router.navigateTo(`#video/${video.id}`)
        })
        
        return tile
    }

    private static createChannelTileElement(channel: ChannelTile): HTMLElement {
        const tile = document.createElement('div')
        tile.className = 'tile channel-tile'
        
        // Use default logo if none provided
        const logoUrl = channel.logo || 'https://via.placeholder.com/300x200?text=Channel'
        
        tile.innerHTML = `
            <div class="tile-image">
                <img src="${logoUrl}" alt="${channel.name}">
                <div class="live-badge">LIVE</div>
            </div>
            <div class="tile-title">${channel.name}</div>
        `
        
        // Add click event
        tile.addEventListener('click', () => {
            Router.navigateTo(`#channel/${channel.id}`)
        })
        
        return tile
    }

    public static renderVideoDetail(video: SimpleVideo): void {
        this.clearContent()
        const contentElement = this.getContentElement()
        
        const detailContainer = document.createElement('div')
        detailContainer.className = 'detail-container video-detail'
        
        const imageUrl = video.image || 'https://via.placeholder.com/800x450?text=Video'
        
        detailContainer.innerHTML = `
            <div class="detail-header">
                <a href="#" class="back-button">&larr; Back</a>
                <h1 class="detail-title">${video.title}</h1>
            </div>
            <div class="detail-content">
                <div class="video-player">
                    <img src="${imageUrl}" alt="${video.title}" class="video-poster">
                    <div class="play-button">Play</div>
                </div>
                <div class="video-info">
                    <p class="video-description">${video.description || 'No description available.'}</p>
                </div>
            </div>
        `
        
        // Add back button functionality
        const backButton = detailContainer.querySelector('.back-button')
        if (backButton) {
            backButton.addEventListener('click', (e) => {
                e.preventDefault()
                window.history.back()
            })
        }
        
        // Add play button functionality
        const playButton = detailContainer.querySelector('.play-button')
        if (playButton && video.stream) {
            playButton.addEventListener('click', () => {
                const playerContainer = detailContainer.querySelector('.video-player')
                if (playerContainer) {
                    playerContainer.innerHTML = `
                        <video controls autoplay class="video-element">
                            <source src="${video.stream}" type="video/mp4">
                            Your browser does not support the video tag.
                        </video>
                    `
                }
            })
        }
        
        contentElement.appendChild(detailContainer)
    }

    public static renderChannelDetail(channel: SimpleChannel): void {
        this.clearContent()
        const contentElement = this.getContentElement()
        
        const detailContainer = document.createElement('div')
        detailContainer.className = 'detail-container channel-detail'
        
        const logoUrl = channel.logo || 'https://via.placeholder.com/300x200?text=Channel'
        
        detailContainer.innerHTML = `
            <div class="detail-header">
                <a href="#" class="back-button">&larr; Back</a>
                <h1 class="detail-title">${channel.name}</h1>
            </div>
            <div class="detail-content">
                <div class="channel-player">
                    <div class="channel-logo">
                        <img src="${logoUrl}" alt="${channel.name}">
                        <div class="live-badge">LIVE</div>
                    </div>
                    <div class="watch-button">Watch Live</div>
                </div>
                <div class="channel-schedule">
                    <h2>Current Program</h2>
                    <p>Information not available</p>
                </div>
            </div>
        `
        
        // Add back button functionality
        const backButton = detailContainer.querySelector('.back-button')
        if (backButton) {
            backButton.addEventListener('click', (e) => {
                e.preventDefault()
                window.history.back()
            })
        }
        
        // Add watch button functionality
        const watchButton = detailContainer.querySelector('.watch-button')
        if (watchButton && channel.stream) {
            watchButton.addEventListener('click', () => {
                const playerContainer = detailContainer.querySelector('.channel-player')
                if (playerContainer) {
                    playerContainer.innerHTML = `
                        <video controls autoplay class="video-element">
                            <source src="${channel.stream}" type="video/mp4">
                            Your browser does not support the video tag.
                        </video>
                    `
                }
            })
        }
        
        contentElement.appendChild(detailContainer)
    }

    public static renderLoginForm(submitHandler: (email: string, password: string) => Promise<void>): void {
        this.clearContent()
        const contentElement = this.getContentElement()
        
        const formContainer = document.createElement('div')
        formContainer.className = 'auth-container login-container'
        
        formContainer.innerHTML = `
            <h1>Login</h1>
            <form id="login-form" class="auth-form">
                <div class="form-group">
                    <label for="email">Email</label>
                    <input type="email" id="email" name="email" required>
                </div>
                <div class="form-group">
                    <label for="password">Password</label>
                    <input type="password" id="password" name="password" required>
                </div>
                <div class="form-error" id="login-error"></div>
                <div class="form-actions">
                    <button type="submit" class="btn-primary">Login</button>
                </div>
                <div class="form-footer">
                    <p>Don't have an account? <a href="#register">Register</a></p>
                </div>
            </form>
        `
        
        contentElement.appendChild(formContainer)
        
        // Set up form submission
        const form = document.getElementById('login-form') as HTMLFormElement
        const errorDisplay = document.getElementById('login-error')
        
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault()
                
                const email = (form.elements.namedItem('email') as HTMLInputElement).value
                const password = (form.elements.namedItem('password') as HTMLInputElement).value
                const submitButton = form.querySelector('button[type="submit"]') as HTMLButtonElement
                
                // Clear previous errors
                if (errorDisplay) {
                    errorDisplay.textContent = ''
                }
                
                try {
                    if (submitButton) {
                        submitButton.textContent = 'Logging in...'
                        submitButton.setAttribute('disabled', 'true')
                    }
                    
                    await submitHandler(email, password)
                    
                } catch (error: any) {
                    // Display error
                    if (errorDisplay) {
                        errorDisplay.textContent = error.message || 'Failed to login'
                    }
                    
                    // Reset button
                    if (submitButton) {
                        submitButton.textContent = 'Login'
                        submitButton.removeAttribute('disabled')
                    }
                }
            })
        }
    }

    public static renderRegisterForm(submitHandler: (email: string, password: string) => Promise<void>): void {
        this.clearContent()
        const contentElement = this.getContentElement()
        
        const formContainer = document.createElement('div')
        formContainer.className = 'auth-container register-container'
        
        formContainer.innerHTML = `
            <h1>Register</h1>
            <form id="register-form" class="auth-form">
                <div class="form-group">
                    <label for="email">Email</label>
                    <input type="email" id="email" name="email" required>
                </div>
                <div class="form-group">
                    <label for="password">Password</label>
                    <input type="password" id="password" name="password" required minlength="6">
                </div>
                <div class="form-group">
                    <label for="confirm-password">Confirm Password</label>
                    <input type="password" id="confirm-password" name="confirmPassword" required minlength="6">
                </div>
                <div class="form-error" id="register-error"></div>
                <div class="form-actions">
                    <button type="submit" class="btn-primary">Register</button>
                </div>
                <div class="form-footer">
                    <p>Already have an account? <a href="#login">Login</a></p>
                </div>
            </form>
        `
        
        contentElement.appendChild(formContainer)
        
        // Set up form submission
        const form = document.getElementById('register-form') as HTMLFormElement
        const errorDisplay = document.getElementById('register-error')
        
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault()
                
                const email = (form.elements.namedItem('email') as HTMLInputElement).value
                const password = (form.elements.namedItem('password') as HTMLInputElement).value
                const confirmPassword = (form.elements.namedItem('confirmPassword') as HTMLInputElement).value
                const submitButton = form.querySelector('button[type="submit"]') as HTMLButtonElement
                
                // Clear previous errors
                if (errorDisplay) {
                    errorDisplay.textContent = ''
                }
                
                // Validate passwords match
                if (password !== confirmPassword) {
                    if (errorDisplay) {
                        errorDisplay.textContent = 'Passwords do not match'
                    }
                    return
                }
                
                try {
                    if (submitButton) {
                        submitButton.textContent = 'Registering...'
                        submitButton.setAttribute('disabled', 'true')
                    }
                    
                    await submitHandler(email, password)
                    
                    // Show success message
                    form.innerHTML = `
                        <div class="success-message">
                            <h2>Registration Successful!</h2>
                            <p>You can now <a href="#login">login</a> with your credentials.</p>
                        </div>
                    `
                    
                } catch (error: any) {
                    // Display error
                    if (errorDisplay) {
                        errorDisplay.textContent = error.message || 'Failed to register'
                    }
                    
                    // Reset button
                    if (submitButton) {
                        submitButton.textContent = 'Register'
                        submitButton.removeAttribute('disabled')
                    }
                }
            })
        }
    }
} 