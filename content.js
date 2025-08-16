let blockedSubreddits = [];
let blockedKeywords = [];

function filterPosts() {
    if (blockedSubreddits.length === 0 && blockedKeywords.length === 0) return;

    const postContainers = document.querySelectorAll('shreddit-post, div.Post, div[data-testid="post-container"]');

    postContainers.forEach(post => {
        // --- Subreddit Filtering ---
        const subredditLink = post.querySelector('a[href^="/r/"]');
        if (subredditLink) {
            const subredditName = subredditLink.getAttribute('href').split('/')[2].toLowerCase();
            if (blockedSubreddits.includes(subredditName)) {
                if (post.style.display !== 'none') {
                    console.log(`Social Focus: Hiding post from r/${subredditName}`);
                    post.style.display = 'none';
                }
                return; // Post is already hidden, no need to check for keywords
            }
        }

        // --- Keyword Filtering ---
        if (blockedKeywords.length > 0) {
            const postTextContent = post.textContent.toLowerCase();
            for (const keyword of blockedKeywords) {
                if (postTextContent.includes(keyword)) {
                    if (post.style.display !== 'none') {
                        console.log(`Social Focus: Hiding post with keyword "${keyword}"`);
                        post.style.display = 'none';
                    }
                    return; // Hide and move to the next post
                }
            }
        }
    });
}

function loadAndFilter() {
    chrome.storage.sync.get(['blockedSubreddits', 'blockedKeywords'], (data) => {
        blockedSubreddits = (data.blockedSubreddits || []).map(s => s.toLowerCase());
        blockedKeywords = (data.blockedKeywords || []).map(k => k.toLowerCase());
        filterPosts();
    });
}

const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        if (mutation.addedNodes.length) {
            filterPosts();
            return;
        }
    }
});

observer.observe(document.body, { childList: true, subtree: true });

chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'sync') {
        loadAndFilter();
    }
});

loadAndFilter();