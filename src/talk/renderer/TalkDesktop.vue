<!--
  - SPDX-FileCopyrightText: 2024 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
  -->

<script setup lang="ts">
import { t } from '@nextcloud/l10n'
import { provide, ref } from 'vue'
import IconCloudOff from 'vue-material-design-icons/CloudOff.vue'
import AppWindow from '../../shared/components/AppWindow.vue'
import TalkWrapper from './TalkWrapper/TalkWrapper.vue'
import TitleBar from './TitleBar/TitleBar.vue'
import { useNotificationsStore } from './notifications/notifications.store.js'
import { useServerAvailability } from './useServerAvailability.ts'
import { createViewer } from './Viewer/Viewer.js'

const isTalkInitialized = ref(false)
provide('talk:isInitialized', isTalkInitialized)

useNotificationsStore()

const { isUnavailable } = useServerAvailability()

window.OCA.Viewer = createViewer()
</script>

<template>
	<AppWindow>
		<div id="skip-actions" />
		<TitleBar id="header" />
		<TalkWrapper
			:class="{ 'talk-unavailable': isUnavailable }"
			:inert="isUnavailable"
			@ready="isTalkInitialized = true" />
		<div class="availability-announcement" role="status" aria-live="polite">
			<div v-if="isUnavailable" class="availability-overlay">
				<div class="availability-message">
					<IconCloudOff :size="48" aria-hidden="true" />
					<strong>{{ t('talk_desktop', 'The Nextcloud server is currently unavailable') }}</strong>
					<span>{{ t('talk_desktop', 'Trying to reconnect automatically.') }}</span>
				</div>
			</div>
		</div>
	</AppWindow>
</template>

<style scoped>
.talk-unavailable {
	filter: grayscale(1);
	opacity: 0.5;
}

.availability-overlay {
	position: fixed;
	inset: var(--header-height) 0 0;
	z-index: 12000;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 20px;
	pointer-events: none;
}

.availability-message {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 12px;
	max-width: 100%;
	padding: 24px;
	border: 1px solid var(--color-border-dark);
	border-radius: var(--border-radius-large);
	background: var(--color-main-background);
	color: var(--color-main-text);
	text-align: center;
}
</style>
