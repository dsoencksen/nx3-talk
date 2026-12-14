import { app } from 'electron'

/**
 * Quit the app on termination signals during development.
 */
export function setupDevSignalHandlers() {
	if (process.env.NODE_ENV !== 'development') {
		return
	}
	for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) {
		process.on(signal, () => app.quit())
	}
}
