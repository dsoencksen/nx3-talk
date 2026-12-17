/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import axios, { isAxiosError } from '@nextcloud/axios'
import { onMounted, onUnmounted, ref } from 'vue'
import { appData } from '../../app/AppData.js'

export function useServerAvailability() {
	const isUnavailable = ref(false)
	const controller = new AbortController()
	let checking = false
	let interval: number

	async function checkAvailability() {
		if (checking || !appData.serverUrl) {
			return
		}

		checking = true
		try {
			const baseUrl = appData.serverUrl.endsWith('/') ? appData.serverUrl : `${appData.serverUrl}/`
			const response = await axios.get(new URL('status.php', baseUrl).href, {
				params: { _: Date.now() },
				signal: controller.signal,
				timeout: 8000,
				validateStatus: () => true,
			})

			if (response.status >= 500) {
				isUnavailable.value = true
			} else if (response.status === 200
				&& typeof response.data?.installed === 'boolean'
				&& typeof response.data?.maintenance === 'boolean') {
				isUnavailable.value = !response.data.installed || response.data.maintenance
			} else {
				console.warn('Could not determine Nextcloud server availability:', response.status)
			}
		} catch (error) {
			if (!controller.signal.aborted) {
				if (isAxiosError(error) && error.request && !error.response) {
					console.warn('Could not reach the Nextcloud server:', error.code)
					isUnavailable.value = true
				} else {
					console.error('Could not check Nextcloud server availability')
				}
			}
		} finally {
			checking = false
		}
	}

	onMounted(() => {
		if (!appData.serverUrl) {
			console.error('Cannot check server availability without a server URL')
			return
		}
		void checkAvailability()
		interval = window.setInterval(checkAvailability, 15000)
		window.addEventListener('online', checkAvailability)
	})

	onUnmounted(() => {
		controller.abort()
		window.clearInterval(interval)
		window.removeEventListener('online', checkAvailability)
	})

	return { isUnavailable }
}
