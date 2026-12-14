/**
 * Markdown formatting toolbar for the Talk message input.
 *
 * Relies only on these Talk/@nextcloud/vue selectors; update them if Talk changes its markup.
 * The toolbar is hidden by CSS (.overrides/talk.custom.css) unless the input has focus.
 */

const EDITOR_ROOT_SELECTOR = '.new-message-form .rich-contenteditable'
const EDITOR_INPUT_SELECTOR = '.rich-contenteditable__input'
const TOOLBAR_CLASS = 'nx3-markdown-toolbar'

interface ToolbarAction {
	label: string
	title: string
	run: (input: HTMLElement) => void
}

/**
 * Replace the current selection; goes through execCommand so the editor emits a regular input event.
 */
function replaceSelection(text: string): void {
	document.execCommand('insertText', false, text)
}

function getSelectedText(): string {
	return window.getSelection()?.toString() ?? ''
}

/**
 * Place the caret inside the inserted markup when nothing was selected.
 */
function moveCaretBack(characters: number): void {
	const selection = window.getSelection()
	for (let i = 0; i < characters; i++) {
		selection?.modify('move', 'backward', 'character')
	}
}

function wrapSelection(prefix: string, suffix: string = prefix): void {
	const selected = getSelectedText()
	replaceSelection(`${prefix}${selected}${suffix}`)
	if (!selected) {
		moveCaretBack(suffix.length)
	}
}

function prefixLines(prefix: string | ((index: number) => string)): void {
	const lines = getSelectedText().split('\n')
	replaceSelection(lines.map((line, index) => (typeof prefix === 'function' ? prefix(index) : prefix) + line).join('\n'))
}

function codeBlock(language: string): void {
	const selected = getSelectedText()
	replaceSelection(`\`\`\`${language}\n${selected}\n\`\`\``)
	if (!selected) {
		moveCaretBack('\n```'.length)
	}
}

const ACTIONS: ToolbarAction[] = [
	{ label: 'B', title: 'Fett (⌘B)', run: () => wrapSelection('**') },
	{ label: 'I', title: 'Kursiv (⌘I)', run: () => wrapSelection('*') },
	{ label: 'S', title: 'Durchgestrichen', run: () => wrapSelection('~~') },
	{ label: '`', title: 'Inline-Code (⌘E)', run: () => wrapSelection('`') },
	{ label: '•', title: 'Liste', run: () => prefixLines('- ') },
	{ label: '1.', title: 'Nummerierte Liste', run: () => prefixLines((index) => `${index + 1}. `) },
	{ label: '>', title: 'Zitat', run: () => prefixLines('> ') },
	{ label: '```', title: 'Codeblock', run: () => codeBlock('') },
	{ label: 'Java', title: 'Java-Codeblock', run: () => codeBlock('java') },
	{ label: 'JS', title: 'JavaScript-Codeblock', run: () => codeBlock('js') },
	{ label: 'TS', title: 'TypeScript-Codeblock', run: () => codeBlock('ts') },
	{ label: 'MD', title: 'Markdown-Codeblock', run: () => codeBlock('markdown') },
]

const SHORTCUTS: Record<string, ToolbarAction['run']> = {
	b: () => wrapSelection('**'),
	i: () => wrapSelection('*'),
	e: () => wrapSelection('`'),
}

let tooltip: HTMLElement | null = null

// Native title tooltips are clipped by the collapsing toolbar, so a body-level tooltip is used
function showTooltip(target: HTMLElement, text: string): void {
	if (!tooltip) {
		tooltip = document.createElement('div')
		tooltip.className = `${TOOLBAR_CLASS}__tooltip`
		tooltip.setAttribute('role', 'tooltip')
		document.body.appendChild(tooltip)
	}
	tooltip.textContent = text
	tooltip.style.display = 'block'
	const rect = target.getBoundingClientRect()
	tooltip.style.left = `${rect.left + rect.width / 2}px`
	tooltip.style.top = `${rect.top - 6}px`
}

function hideTooltip(): void {
	if (tooltip) {
		tooltip.style.display = 'none'
	}
}

function createToolbar(input: HTMLElement): HTMLElement {
	const toolbar = document.createElement('div')
	toolbar.className = TOOLBAR_CLASS
	toolbar.setAttribute('role', 'toolbar')
	toolbar.setAttribute('aria-label', 'Markdown')

	// Keep focus and selection in the editor when clicking toolbar buttons
	toolbar.addEventListener('mousedown', (event) => event.preventDefault())

	for (const action of ACTIONS) {
		const button = document.createElement('button')
		button.type = 'button'
		button.className = `${TOOLBAR_CLASS}__button`
		button.textContent = action.label
		button.setAttribute('aria-label', action.title)
		button.addEventListener('mouseenter', () => showTooltip(button, action.title))
		button.addEventListener('mouseleave', hideTooltip)
		button.addEventListener('click', () => {
			input.focus()
			action.run(input)
		})
		toolbar.appendChild(button)
	}

	return toolbar
}

function enhanceEditor(root: HTMLElement): void {
	const input = root.querySelector<HTMLElement>(EDITOR_INPUT_SELECTOR)
	if (!input || root.querySelector(`:scope > .${TOOLBAR_CLASS}`)) {
		return
	}

	root.prepend(createToolbar(input))

	if (!input.dataset.nx3Shortcuts) {
		input.dataset.nx3Shortcuts = 'true'
		input.addEventListener('keydown', (event) => {
			if (!(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) {
				return
			}
			const run = SHORTCUTS[event.key.toLowerCase()]
			if (run) {
				event.preventDefault()
				run(input)
			}
		})
	}
}

export function setupMarkdownToolbar(): void {
	const enhanceAll = () => document.querySelectorAll<HTMLElement>(EDITOR_ROOT_SELECTOR).forEach(enhanceEditor)

	const observer = new MutationObserver(enhanceAll)
	observer.observe(document.body, { childList: true, subtree: true })
	enhanceAll()

	if (!document.querySelector(EDITOR_ROOT_SELECTOR)) {
		console.warn('[nx3] Markdown toolbar: message input not found yet, waiting for Talk to render it')
	}
}
