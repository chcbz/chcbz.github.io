<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { usePageData } from "@vuepress/client";
import { ArticleInfoType } from "vuepress-theme-hope/client";
import { useArticles } from "vuepress-theme-hope/blog/composables/articles.js";

const page = usePageData();
const blog = useArticles();
const posts = computed(() => blog.value.items
  .filter(({ path }) => /^\/article\/\d{4}\/.+/.test(path))
  .map(({ path, info }) => {
    const timestamp = info[ArticleInfoType.date];
    return {
      path,
      year: path.split("/")[2],
      title: info[ArticleInfoType.title],
      date: timestamp ? new Date(timestamp).toISOString().slice(0, 10) : "",
      timestamp: timestamp ?? 0,
    };
  })
  .sort((a, b) => b.timestamp - a.timestamp));
const years = computed(() => [...new Set(posts.value.map(post => post.year))].sort().reverse());
const year = ref("");
const query = ref("");
const keyword = computed(() => query.value.trim().toLowerCase());
const results = computed(() => posts.value.filter(post => keyword.value
  ? post.title.toLowerCase().includes(keyword.value)
  : !year.value || post.year === year.value));

watch(() => page.value.path, path => {
  query.value = "";
  year.value = path.split("/")[2] || "";
}, { immediate: true });

const list = ref();
// Keep the current entry visible without moving the article or its anchor.
function positionList() {
  const container = list.value;
  const link = container.querySelector('[aria-current="page"]');
  container.scrollTop = !keyword.value && link
    ? link.offsetTop - (container.clientHeight - link.offsetHeight) / 2
    : 0;
}

let observer;
onMounted(() => {
  observer = new ResizeObserver(positionList);
  observer.observe(list.value);
});
onUnmounted(() => observer.disconnect());
watch([results, () => page.value.path], positionList, { flush: "post" });
</script>

<template>
  <nav class="archive" aria-label="文章导航">
    <header>
      <a href="/article/">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M8 3v18m3-13h6m-6 4h5" />
        </svg>
        文章归档
      </a>
      <select v-if="!keyword" v-model="year" aria-label="按年份浏览">
        <option value="">全部年份</option>
        <option v-for="item in years" :key="item" :value="item">{{ item }} 年</option>
      </select>
      <small v-else>全部年份</small>
    </header>
    <label>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
      </svg>
      <input v-model="query" type="search" placeholder="搜索所有文章标题" aria-label="搜索所有文章标题" />
    </label>
    <div class="summary" role="status">{{ keyword ? "搜索结果" : "最新在前" }} · {{ results.length }} 篇</div>
    <div ref="list" class="entries">
      <a v-for="post in results" :key="post.path" :href="post.path"
        :aria-current="post.path === page.path ? 'page' : null" :title="post.title">
        <time :datetime="post.date">{{ keyword || !year ? post.date : post.date.slice(5) }}</time>
        <span>{{ post.title }}</span>
      </a>
      <p v-if="!results.length">没有找到文章，试试其他关键词。</p>
    </div>
  </nav>
</template>

<style scoped lang="scss">
.archive {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  height: 100%;
  padding: 1.25rem .75rem 0;
  font-size: .9rem;
  color: var(--text-color);

  header, header a, label {
    display: flex;
    align-items: center;
    gap: .45rem;
  }

  header {
    justify-content: space-between;
    margin: 0 .45rem .85rem;
    a { font-size: 1.05rem; font-weight: 600; }
    svg, a:hover { color: var(--theme-color); }
  }

  select, small {
    padding: .3rem;
    border: 0;
    border-radius: .4rem;
    background: var(--bg-color-secondary);
    font: inherit;
    font-size: .85rem;
    color: inherit;
  }
  select { cursor: pointer; }

  label {
    margin: 0 .4rem;
    padding: .55rem .65rem;
    border: 1px solid var(--border-color);
    border-radius: .5rem;
    &:focus-within { border-color: var(--theme-color); }
  }
  input {
    min-width: 0;
    flex: 1;
    padding: 0;
    border: none;
    outline: none;
    background: transparent;
    font: inherit;
    color: inherit;
  }
  .summary, time, label svg {
    color: var(--dark-grey);
    font-variant-numeric: tabular-nums;
    font-size: .78rem;
  }
  .summary { padding: .85rem .55rem .55rem; }

  .entries {
    position: relative;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-color: var(--border-color) transparent;
    scrollbar-width: thin;
    padding-bottom: 1rem;

    a {
      display: flex;
      gap: .65rem;
      padding: .65rem .55rem;
      margin: .15rem 0;
      border-radius: .45rem;
      line-height: 1.45rem;

      &:hover { background: var(--bg-color-secondary); }
      &:focus-visible { outline-offset: -2px; }
      &[aria-current] {
        color: var(--theme-color);
        background: color-mix(in srgb, currentColor 10%, transparent);
        box-shadow: inset 3px 0 currentColor;
        font-weight: 600;
        time { color: inherit; }
      }
    }

    time { flex-shrink: 0; min-width: 2.55rem; }
    span { overflow-wrap: anywhere; }
    p { margin: .7rem; }
  }
}
</style>
