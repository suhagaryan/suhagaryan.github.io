# Aryan Suhag

A personal site and blog, built with Jekyll, that GitHub Pages builds by itself on every push.

**New post:** `./new-post "My title"`, edit the file it creates in `_posts/`, then:

    git add -A && git commit -m "New post" && git push

It is live a minute or two later. You can also add a file to `_posts/` on github.com, named `2026-12-24-my-title.md`.

**Tags:** put them in the top of the post, as `tags: [security, linux]`.

**Images:** put the file in `assets/` and write `![What it shows]({{ '/assets/photo.jpg' | relative_url }})`.

**Drafts:** `./new-post -d "My title"` keeps the file in `_drafts/`, which is never pushed. To publish it, move it to `_posts/` and put the date at the front of its name.

**Name, description, links:** the first lines of `_config.yml`.

**Experience, stack, courses:** the files in `_data/`.

**Home page text and projects:** `index.html`. The agent demo is `_includes/demo.html`.
