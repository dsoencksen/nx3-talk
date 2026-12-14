import { setupMarkdownToolbar } from './markdownToolbar.ts'

/**
 * While in a call, open conversations in a new window instead of leaving the call.
 * Clicking the active conversation toggles the chat sidebar.
 */
function setupCallConversationLinks() {
	document.addEventListener('click', (event) => {
		if (!(event.target instanceof HTMLElement) || event.metaKey || event.ctrlKey) {
			return
		}

		if (!document.querySelector('#content-vue.in-call')) {
			return
		}

		const conversation = event.target.closest('li.conversation')
		const link = event.target.closest<HTMLAnchorElement>('a')
		if (!conversation || !link || !conversation.contains(link)) {
			return
		}

		if (conversation.classList.contains('conversation--active')) {
			const chatToggle = document.querySelector<HTMLButtonElement>('.chat-button-sidebar-toggle')
			if (chatToggle) {
				event.preventDefault()
				event.stopImmediatePropagation()
				chatToggle.click()
				return
			}
		}

		event.preventDefault()
		event.stopImmediatePropagation()
		window.open(link.href, '_blank')
	}, true)
}

export function setupNx3Customizations() {
	setupMarkdownToolbar()
	setupCallConversationLinks()
}
