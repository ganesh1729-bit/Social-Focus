document.addEventListener('DOMContentLoaded', () => {
    // Tab elements
    const tabs = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    // Subreddit elements
    const subredditInput = document.getElementById('subredditInput');
    const blockSubredditButton = document.getElementById('blockSubredditButton');
    const blockedSubredditsList = document.getElementById('blockedSubredditsList');

    // Keyword elements
    const keywordInput = document.getElementById('keywordInput');
    const blockKeywordButton = document.getElementById('blockKeywordButton');
    const blockedKeywordsList = document.getElementById('blockedKeywordsList');
    
    const feedbackMessage = document.getElementById('feedbackMessage');

    // --- Tab Functionality ---
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('tab-active', 'text-gray-500', 'dark:text-gray-400'));
            tab.classList.add('tab-active');
            
            tabContents.forEach(content => {
                if (content.id === `${tab.dataset.tab}Content`) {
                    content.classList.remove('hidden');
                } else {
                    content.classList.add('hidden');
                }
            });
        });
    });

    // --- Universal Functions ---
    const showFeedback = (message) => {
        feedbackMessage.textContent = message;
        feedbackMessage.classList.remove('opacity-0');
        setTimeout(() => {
            feedbackMessage.classList.add('opacity-0');
        }, 2000);
    };

    const loadList = (storageKey, listElement, placeholder) => {
        chrome.storage.sync.get({ [storageKey]: [] }, (data) => {
            listElement.innerHTML = '';
            const items = data[storageKey];

            if (items.length === 0) {
                const emptyItem = document.createElement('li');
                emptyItem.className = 'text-gray-500 dark:text-gray-400 italic px-2';
                emptyItem.textContent = placeholder;
                listElement.appendChild(emptyItem);
                return;
            }

            items.forEach(item => {
                const listItem = document.createElement('li');
                listItem.className = 'flex items-center justify-between bg-gray-100 dark:bg-gray-800 p-2 rounded-md';
                
                const itemName = document.createElement('span');
                itemName.textContent = item;
                itemName.className = 'font-medium';

                const removeButton = document.createElement('button');
                removeButton.textContent = 'Remove';
                removeButton.className = 'text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600';
                removeButton.addEventListener('click', () => removeFromBlocklist(storageKey, item, listElement, placeholder));

                listItem.appendChild(itemName);
                listItem.appendChild(removeButton);
                listElement.appendChild(listItem);
            });
        });
    };

    const addToBlocklist = (storageKey, inputElement, listElement, placeholder) => {
        const item = inputElement.value.trim().toLowerCase();
        if (!item) return;

        chrome.storage.sync.get({ [storageKey]: [] }, (data) => {
            const items = data[storageKey];
            if (!items.includes(item)) {
                items.push(item);
                chrome.storage.sync.set({ [storageKey]: items }, () => {
                    inputElement.value = '';
                    loadList(storageKey, listElement, placeholder);
                    showFeedback(`'${item}' has been blocked.`);
                });
            } else {
                inputElement.value = '';
                showFeedback(`'${item}' is already blocked.`);
            }
        });
    };

    const removeFromBlocklist = (storageKey, itemToRemove, listElement, placeholder) => {
        chrome.storage.sync.get({ [storageKey]: [] }, (data) => {
            const items = data[storageKey].filter(item => item !== itemToRemove);
            chrome.storage.sync.set({ [storageKey]: items }, () => {
                loadList(storageKey, listElement, placeholder);
                showFeedback(`'${itemToRemove}' has been unblocked.`);
            });
        });
    };
    
    // --- Initial Load ---
    loadList('blockedSubreddits', blockedSubredditsList, 'No subreddits blocked yet.');
    loadList('blockedKeywords', blockedKeywordsList, 'No keywords blocked yet.');

    // --- Event Listeners ---
    blockSubredditButton.addEventListener('click', () => addToBlocklist('blockedSubreddits', subredditInput, blockedSubredditsList, 'No subreddits blocked yet.'));
    subredditInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addToBlocklist('blockedSubreddits', subredditInput, blockedSubredditsList, 'No subreddits blocked yet.');
    });

    blockKeywordButton.addEventListener('click', () => addToBlocklist('blockedKeywords', keywordInput, blockedKeywordsList, 'No keywords blocked yet.'));
    keywordInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addToBlocklist('blockedKeywords', keywordInput, blockedKeywordsList, 'No keywords blocked yet.');
    });
});