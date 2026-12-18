const POSTS_PER_BATCH = 9;
let allPosts = [];
let filteredPosts = [];
let shownCount = 0;

const postGrid = document.getElementById('postGrid');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const tagFilter = document.getElementById('tagFilter');
const emptyState = document.getElementById('emptyState');
const lazySentinel = document.getElementById('lazySentinel');
const lazyStatus = document.getElementById('lazyStatus');

fetch('./posts.json')
  .then(res => res.json())
  .then(posts => {
    allPosts = posts.sort((a, b) => new Date(b.date) - new Date(a.date));
    populateFilters(allPosts);
    render();
  })
  .catch((err) => {
    console.error(err);
    postGrid.innerHTML = '<p class="empty"><i class="fa-solid fa-triangle-exclamation"></i> Gagal membaca posts.json. Jalankan build:index terlebih dahulu.</p>';
  });

[searchInput, categoryFilter, tagFilter].forEach(el => {
  if (el) {
    el.addEventListener('input', render);
  }
});

// Lazy loading: batch berikutnya dimuat otomatis saat sentinel
// di bawah grid masuk viewport (rootMargin memberi jarak muat awal).
if (lazySentinel && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      loadMore();
    }
  }, { rootMargin: '600px 0px' });
  observer.observe(lazySentinel);
}

function populateFilters(posts){
  if (!categoryFilter || !tagFilter) return;

  const categories = [...new Set(posts.map(p => p.category).filter(Boolean))].sort();
  const tags = [...new Set(posts.flatMap(p => p.tags || []))].sort();

  categories.forEach(category => categoryFilter.append(new Option(category, category)));
  tags.forEach(tag => tagFilter.append(new Option(`#${tag}`, tag)));
}

function getFilteredPosts(){
  const keyword = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const category = categoryFilter ? categoryFilter.value : '';
  const tag = tagFilter ? tagFilter.value : '';

  return allPosts.filter(post => {
    const haystack = `${post.title} ${post.excerpt} ${post.category} ${(post.tags || []).join(' ')}`.toLowerCase();
    return (!keyword || haystack.includes(keyword)) &&
           (!category || post.category === category) &&
           (!tag || (post.tags || []).includes(tag));
  });
}

function render(){
  filteredPosts = getFilteredPosts();
  shownCount = 0;
  postGrid.innerHTML = '';

  if (emptyState) {
    emptyState.hidden = filteredPosts.length !== 0;
  }

  loadMore();
}

function loadMore(){
  if (shownCount >= filteredPosts.length) {
    updateLazyStatus();
    return;
  }

  const batch = filteredPosts.slice(shownCount, shownCount + POSTS_PER_BATCH);
  shownCount += batch.length;
  postGrid.insertAdjacentHTML('beforeend', batch.map(postCardHtml).join(''));
  updateLazyStatus();
}

function updateLazyStatus(){
  if (!lazyStatus) return;
  if (filteredPosts.length === 0) {
    lazyStatus.textContent = '';
  } else if (shownCount < filteredPosts.length) {
    lazyStatus.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Memuat artikel lainnya…';
  } else {
    lazyStatus.textContent = `Semua ${filteredPosts.length} artikel sudah ditampilkan.`;
  }
}

function postCardHtml(post){
  const tagsHtml = (post.tags || []).map(t => `<span class="tag">#${escapeHtml(t)}</span>`).join('');
  return `
      <article class="post-card">
        <div class="tags">
          <span class="tag" style="border-color: var(--primary-glow); color: var(--primary);">
            <i class="fa-solid fa-folder-open"></i> ${escapeHtml(post.category || 'General')}
          </span>
          ${tagsHtml}
        </div>
        <h2><a href="${post.slug}.html">${escapeHtml(post.title)}</a></h2>
        <p>${escapeHtml(post.excerpt || '')}</p>
        <div class="meta">
          <span><i class="fa-regular fa-calendar"></i> ${formatDate(post.date)}</span>
          <span><i class="fa-regular fa-clock"></i> ${post.readingTime || '1 min read'}</span>
        </div>
      </article>
    `;
}

function formatDate(date){
  return new Intl.DateTimeFormat('id-ID', { dateStyle:'medium' }).format(new Date(date));
}

function escapeHtml(value){
  return String(value).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
}
