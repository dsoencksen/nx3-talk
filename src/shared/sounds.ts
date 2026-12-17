/*
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import type { CustomSound } from '../app/AppConfig.ts'
import type { SoundKind } from '../app/customSounds.ts'

import { generateFilePath } from '@nextcloud/router'

export function getSoundSource(kind: SoundKind, sound: CustomSound | null) {
	if (!sound) {
		return generateFilePath('notifications', 'img', kind === 'chat' ? 'notification.ogg' : 'talk.ogg')
	}

	return `${window.location.origin}/talk_desktop__sounds/${kind}.${sound.format}?v=${encodeURIComponent(sound.version)}`
}
