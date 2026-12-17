/*
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import type { BrowserWindow } from 'electron'
import type { CustomSound } from './AppConfig.ts'

import { app, dialog } from 'electron'
import { randomUUID } from 'node:crypto'
import { copyFile, mkdir, rename, rm } from 'node:fs/promises'
import { basename, extname, join } from 'node:path'

export type SoundKind = 'chat' | 'call'

export function getCustomSoundPath(kind: SoundKind) {
	return join(app.getPath('userData'), 'sounds', kind)
}

export async function selectCustomSound(window: BrowserWindow, kind: SoundKind): Promise<CustomSound | null> {
	if (kind !== 'chat' && kind !== 'call') {
		throw new Error('Invalid sound kind')
	}

	const result = await dialog.showOpenDialog(window, {
		properties: ['openFile'],
		filters: [{ name: 'Audio', extensions: ['ogg', 'mp3', 'wav'] }],
	})
	if (result.canceled || !result.filePaths[0]) {
		return null
	}

	const source = result.filePaths[0]
	const format = extname(source).slice(1).toLowerCase()
	if (format !== 'ogg' && format !== 'mp3' && format !== 'wav') {
		throw new Error('Unsupported sound format')
	}

	const destination = getCustomSoundPath(kind)
	const version = randomUUID()
	const temporaryPath = `${destination}.${version}.tmp`
	await mkdir(join(app.getPath('userData'), 'sounds'), { recursive: true })
	try {
		await copyFile(source, temporaryPath)
		await rename(temporaryPath, destination)
	} finally {
		await rm(temporaryPath, { force: true })
	}

	return { name: basename(source), format, version }
}
