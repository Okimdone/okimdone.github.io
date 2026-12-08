// Loads the generated post index and renders it without any framework.
(function () {
    var list = document.getElementById('blog-list');
    var status = document.getElementById('blog-status');

    if (!list || !status) {
        return;
    }

    function setStatus(message, isError) {
        status.textContent = message;
        status.classList.toggle('blog-status--error', Boolean(isError));
        status.hidden = !message;
    }

    function createPost(post) {
        var article = document.createElement('article');
        article.className = 'b-preview';

        var meta = document.createElement('div');
        meta.className = 'b-meta';

        var date = document.createElement('time');
        date.className = 'b-publishedDate';
        date.textContent = post.ctime_str || '';

        var parsedDate = post.ctime ? new Date(post.ctime) : null;
        if (parsedDate && !isNaN(parsedDate.getTime())) {
            date.dateTime = parsedDate.toISOString();
        }

        meta.appendChild(date);

        var link = document.createElement('a');
        link.href = post.href;

        var description = document.createElement('div');
        description.className = 'b-description';

        var title = document.createElement('h2');
        title.textContent = post.title || 'Untitled post';

        var intro = document.createElement('p');
        intro.textContent = post.intro || '';

        description.appendChild(title);
        description.appendChild(intro);
        link.appendChild(description);

        article.appendChild(meta);
        article.appendChild(link);

        return article;
    }

    async function loadPosts() {
        try {
            var response = await fetch('blog-list.json', { cache: 'no-cache' });

            if (!response.ok) {
                throw new Error('Request failed with status ' + response.status);
            }

            var posts = await response.json();

            if (!Array.isArray(posts) || posts.length === 0) {
                setStatus('No posts yet. Check back soon.');
                return;
            }

            var fragment = document.createDocumentFragment();
            posts.forEach(function (post) {
                fragment.appendChild(createPost(post));
            });

            list.replaceChildren(fragment);
            setStatus('');
        } catch (error) {
            console.error('Could not load the blog index:', error);
            setStatus('Sorry, the list of posts could not be loaded. Please try again later.', true);
        }
    }

    loadPosts();
}());
