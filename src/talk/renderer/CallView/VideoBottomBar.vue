<!--
  - SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
  -->

<script>
import { t } from '@nextcloud/l10n'
import VideoBottomBar from '@nextcloud/talk/src/components/CallView/shared/VideoBottomBar.vue'

const VideoBottomBarWithAudioStatus = {
	...VideoBottomBar,
	computed: {
		...VideoBottomBar.computed,
		isAudioButtonHidden() {
			return this.model.attributes.audioAvailable !== true
				&& this.model.attributes.audioAvailable !== false
		},
		showVideoIndicator() {
			return false
		},
		audioButtonTitle() {
			if (this.model.attributes.audioAvailable && !this.canFullModerate) {
				return `${t('spreed', 'Microphone')}: ${t('spreed', 'Enabled')}`
			}
			return VideoBottomBar.computed.audioButtonTitle.call(this)
		},
	},
}

export default {
	name: 'DesktopVideoBottomBar',
	components: { VideoBottomBarWithAudioStatus },
	inheritAttrs: false,
	props: VideoBottomBar.props,
	emits: VideoBottomBar.emits,
}
</script>

<template>
	<div
		class="desktop-video-bottom-bar"
		:class="{ 'desktop-video-bottom-bar--overlay-hidden': !showVideoOverlay && !isScreen }">
		<VideoBottomBarWithAudioStatus
			v-bind="$props"
			:showVideoOverlay="isScreen ? showVideoOverlay : true"
			@bottomBarHover="$emit('bottomBarHover', $event)" />
	</div>
</template>

<style scoped>
.desktop-video-bottom-bar {
	display: contents;
}

.desktop-video-bottom-bar--overlay-hidden :deep(.videoIndicator),
.desktop-video-bottom-bar--overlay-hidden :deep(.screenSharingIndicator),
.desktop-video-bottom-bar--overlay-hidden :deep(.iceFailedIndicator) {
	display: none !important;
}
</style>
