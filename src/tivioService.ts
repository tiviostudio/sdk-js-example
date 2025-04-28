import { createTivio } from '@tivio/sdk-js'

import type { RemoteBundleState } from '@tivio/sdk-js'

// Define types for the application (our simplified versions)
export interface SimpleScreen {
    id: string;
    name: string;
    rows?: SimpleRow[];
}

export interface SimpleRow {
    id: string;
    title: string;
    type: string;
    items: (VideoTile | ChannelTile)[];
}

export interface VideoTile {
    id: string;
    title: string;
    image?: string;
    type: 'video';
}

export interface ChannelTile {
    id: string;
    name: string;
    logo?: string;
    type: 'channel';
}

export interface SimpleVideo {
    id: string;
    title: string;
    description?: string;
    image?: string;
    stream?: string;
}

export interface SimpleChannel {
    id: string;
    name: string;
    logo?: string;
    stream?: string;
}

export class TivioService {
    private static tivio: RemoteBundleState
    private static screens: SimpleScreen[] = [
        { name: 'Home', id: 'screen-Lxye9UzYirbdU8gT6zIZ' },
        { name: 'Serialy', id: 'screen-6u1OuNZpEZJ5mvFAr_kwA' },
        { name: 'Filmy', id: 'screen-sDYvdxFDr6YuXBrJNq4Pf' },
        { name: 'Deti', id: 'screen-vmptBEawEZaKP5VzokZeE' },
        { name: 'Dokumenty', id: 'screen-d_xouIReAph2uSRkR70eb' },
    ]

    public static async initializeTivio(): Promise<void> {
        const conf = { 
            secret: 'tPOaIkY5dZ4zKtABOgGi', 
            applicationId: 'micEeZCQvGG8OTDK4cJm',
            deviceCapabilities: [],
            currency: 'EUR',
            customer: 'JOJ', 
        }

        try {
            this.tivio = await createTivio()(conf)
            console.log('Tivio SDK initialized')
        } catch (error) {
            console.error('Failed to initialize Tivio SDK:', error)
            throw error
        }
    }

    public static getScreens(): SimpleScreen[] {
        return this.screens
    }

    public static getScreenById(screenId: string, maxRetries = 5, retryDelayMs = 500): Promise<SimpleScreen> {
        return new Promise((resolve) => {
            const fetchOnce = (attempt: number) => {
                // Create a base screen object
                let simpleScreen: SimpleScreen = {
                    id: screenId,
                    name: this.screens.find(s => s.id === screenId)?.name || 'Unknown',
                }

                // Call the SDK's getScreenById with a callback
                this.tivio.getScreenById?.(screenId, (error, screenData) => {
                    if (error) {
                        console.error('Error fetching screen:', error)
                        resolve(simpleScreen)
                        return
                    }

                    try {
                        if (screenData) {
                            const rows: SimpleRow[] = []
                            if (screenData.rows && screenData.rows.items) {

                                screenData.rows.items.forEach((row) => {
                                    const items: (VideoTile | ChannelTile)[] = []
                                     
                                    if (row.tiles && row.tiles.items.length > 0) {
                                        
                                        row.tiles.items.forEach((tile) => {
                                            if (tile.itemType === 'TV_CHANNEL') {
                                                items.push({
                                                    id: tile.id || '',
                                                    name: tile.name || '',
                                                    logo: tile.logo || '',
                                                    type: 'channel',
                                                })
                                            } else {
                                                items.push({
                                                    id: tile.id || '',
                                                    title: tile.name || '',
                                                    image: tile?.image || tile?.cover || '',
                                                    type: 'video',
                                                })
                                            }
                                            // other handler eg. Video, Tag...
                                        })
                                    }
                                    rows.push({
                                        id: row.rowId || row.id || '',
                                        title: row.name || '',
                                        type: row.type || 'default',
                                        items: items,
                                    })
                                })
                            }

                            simpleScreen = {
                                ...simpleScreen,
                                name: screenData?.name || simpleScreen.name,
                                rows,
                            }
                        }
                    } catch (processingError) {
                        console.error('Error processing screen data:', processingError)
                    }

                    // If we have rows, or we've exhausted retries, resolve; otherwise retry
                    if (simpleScreen.rows && simpleScreen.rows.length > 0 || attempt >= maxRetries) {
                        resolve(simpleScreen)
                    } else {
                        setTimeout(() => fetchOnce(attempt + 1), retryDelayMs)
                    }
                })
            }

            fetchOnce(0)
        })
    }

    public static async getVideoById(videoId: string): Promise<SimpleVideo> {
        const videoData = await this.tivio.getVideoById?.(videoId)

        if (!videoData) {
            throw new Error('Video not found')
        }

        const simpleVideo = {
            id: videoData.id || '',
            title: videoData.name,
            description: videoData.description || '',
            image: videoData.image || '',
            stream: '',
        }

        return simpleVideo
    }

    public static async getTvChannelById(channelId: string): Promise<SimpleChannel> {
        const channelData = await this.tivio.getTvChannelById?.(channelId)

        if (!channelData) {
            throw new Error('Channel not found')
        }

        const channel: SimpleChannel = {
            id: channelData.id || '',
            name: channelData.name || '',
            logo: channelData.logo || '',
            stream: '',
        }

        return channel
    }

    public static async signInWithEmailAndPassword(email: string, password: string): Promise<void> {
        try {
            await this.tivio.signInWithEmailAndPassword?.(email, password)
        } catch (error) {
            console.error('Login error:', error)
            throw error
        }
    }

    public static async createUserWithEmailAndPassword(email: string, password: string): Promise<void> {
        try {
            await this.tivio.createUserWithEmailAndPassword?.(email, password)
        } catch (error) {
            console.error('Registration error:', error)
            throw error
        }
    }

    public static async signOut(): Promise<void> {
        try {
            // await this.tivio.signOut()
        } catch (error) {
            console.error('Sign out error:', error)
            throw error
        }
    }

    public static getCurrentUser(): unknown {
        return (this.tivio as any)?.currentUser
    }
} 