<!--
  - SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
  -->

<script setup lang="ts">
import type { CustomSound } from '../../../../app/AppConfig.ts'
import type { SoundKind } from '../../../../app/customSounds.ts'

import { t } from '@nextcloud/l10n'
import NcButton from '@nextcloud/vue/components/NcButton'
import { Howl } from 'howler'
import { onBeforeUnmount, ref } from 'vue'
import { getSoundSource } from '../../../../shared/sounds.ts'

const sound = defineModel<CustomSound | null>({ required: true })
const props = defineProps<{ kind: SoundKind, label: string }>()
const selecting = ref(false)
const errorMessage = ref('')
let preview: Howl | undefined

async function selectSound() {
	selecting.value = true
	errorMessage.value = ''
	try {
		const selected: CustomSound | null = await window.TALK_DESKTOP.selectCustomSound(props.kind)
		if (selected) {
			preview?.unload()
			sound.value = selected
		}
	} catch (error) {
		console.error('Failed to select notification sound:', error)
		errorMessage.value = t('talk_desktop', 'Could not select the sound file.')
	} finally {
		selecting.value = false
	}
}

function previewSound() {
	errorMessage.value = ''
	preview?.unload()
	preview = new Howl({
		src: [getSoundSource(props.kind, sound.value)],
		volume: 0.5,
		onloaderror: (_id, error) => showPlaybackError(error),
		onplayerror: (_id, error) => showPlaybackError(error),
	})
	preview.play()
}

function showPlaybackError(error: unknown) {
	console.error('Failed to preview notification sound:', error)
	errorMessage.value = t('talk_desktop', 'Could not play the sound file.')
}

function resetSound() {
	preview?.unload()
	errorMessage.value = ''
	sound.value = null
}

onBeforeUnmount(() => preview?.unload())
</script>

<template>
	<div class="custom-sound">
		<strong>{{ label }}</strong>
		<span>{{ sound?.name ?? t('talk_desktop', 'Default sound') }}</span>
		<div class="custom-sound__actions">
			<NcButton :disabled="selecting" @click="selectSound">
				{{ t('talk_desktop', 'Choose sound') }}
			</NcButton>
			<NcButton :disabled="selecting" @click="previewSound">
				{{ t('talk_desktop', 'Preview sound') }}
			</NcButton>
			<NcButton :disabled="selecting || !sound" @click="resetSound">
				{{ t('talk_desktop', 'Reset') }}
			</NcButton>
		</div>
		<span v-if="errorMessage" class="custom-sound__error" role="alert">{{ errorMessage }}</span>
	</div>
</template>

<style scoped>
.custom-sound {
	display: flex;
	flex-direction: column;
	gap: calc(2 * var(--default-grid-baseline));
}

.custom-sound__actions {
	display: flex;
	flex-wrap: wrap;
	gap: calc(2 * var(--default-grid-baseline));
}

.custom-sound__error {
	color: var(--color-error);
}
</style>
