<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'

const query = ref('')
const searchInput = ref<HTMLInputElement>()
const directory = ref<HTMLElement>()
const matches = ref(0)

const normalize = (name: string) => name.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
const term = computed(() => normalize(query.value))

// The Markdown tables are the directory's single source of names and links.
watchEffect(() => {
  const sections = directory.value?.querySelectorAll<HTMLElement>('[data-review-group]')
  if (!sections) return

  let count = 0
  for (const section of sections) {
    let groupCount = 0
    for (const row of section.querySelectorAll<HTMLTableRowElement>('tbody tr')) {
      const name = row.cells[0]?.textContent || ''
      const visible = normalize(name).includes(term.value)
      row.hidden = !visible
      if (visible) groupCount++
    }
    section.hidden = groupCount === 0
    count += groupCount
  }
  matches.value = count
})

function clearSearch() {
  query.value = ''
  searchInput.value?.focus()
}
</script>

<template>
  <div class="review-directory" :class="{ filtering: term }">
    <div v-if="directory" class="review-filter" role="search" aria-label="测评目录筛选">
      <div class="review-filter-heading">
        <label for="review-provider">查找服务商</label>
        <span role="status">
          {{ term ? (matches ? `找到 ${matches} 家服务商` : '没有匹配的服务商') : `共 ${matches} 家服务商` }}
        </span>
      </div>
      <div class="review-filter-field">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </svg>
        <input
          id="review-provider"
          ref="searchInput"
          v-model="query"
          type="search"
          placeholder="输入名称，例如「快狸」"
          aria-controls="review-groups"
          autocomplete="off"
        >
        <button v-if="query" type="button" aria-label="清除服务商筛选" @click="clearSearch">清除</button>
      </div>
    </div>
    <div id="review-groups" ref="directory">
      <slot />
    </div>
  </div>
</template>

<style>
.sellvpn-reviews-page .vp-doc .review-disclosure {
  margin: 10px 0 24px;
  color: var(--sellvpn-c-muted);
  font-size: .85rem;
}

.review-filter {
  padding: 18px 20px;
  border: 1px solid var(--sellvpn-c-line);
  border-radius: 12px;
  background: var(--sellvpn-c-panel);
}

.review-filter-heading,
.review-filter-field {
  display: flex;
  gap: 10px;
  align-items: center;
}

.review-filter-heading {
  justify-content: space-between;
  margin-bottom: 10px;
  line-height: 1.5;
}

.review-filter-heading label {
  font-weight: 700;
  color: var(--sellvpn-c-ink);
}

.review-filter-heading [role="status"] {
  font-size: .82rem;
  color: var(--sellvpn-c-muted);
}

.review-filter-field {
  padding: 0 12px;
  border: 1px solid var(--vp-c-border);
  border-radius: 7px;
  background: var(--vp-c-bg);
}

.review-filter-field:focus-within {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}

.review-filter-field input {
  flex: 1;
  min-width: 0;
  min-height: 44px;
  outline: none;
  color: var(--sellvpn-c-ink);
  font: inherit;
}

.review-filter-field input::-webkit-search-cancel-button {
  appearance: none;
}

.review-filter-field svg {
  width: 19px;
  height: 19px;
  color: var(--sellvpn-c-muted);
}

.review-filter-field button {
  padding: 8px 4px;
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.review-directory .sellvpn-review-jump {
  gap: 8px;
}

.review-directory .sellvpn-review-jump a {
  display: inline-flex;
  align-items: center;
  min-height: 38px;
  padding: 4px 12px;
  border-radius: 6px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-size: .875rem;
  font-weight: 600;
  text-decoration: none;
}

.review-directory .sellvpn-review-jump a:hover {
  text-decoration: underline;
}

.review-directory.filtering .sellvpn-review-jump,
.review-directory [hidden] {
  display: none !important;
}

.sellvpn-reviews-page .review-directory table :is(th, td):first-child {
  width: 25%;
}

.sellvpn-reviews-page .review-directory table :is(th, td):last-child {
  width: 6.5rem;
}

.review-directory tbody td:first-child a {
  font-weight: 650;
}

.review-directory tbody td:last-child a {
  color: var(--sellvpn-c-muted);
  font-weight: 500;
}

@media (max-width: 600px) {
  .review-filter {
    padding: 14px;
  }

  .sellvpn-reviews-page .vp-doc-container .vp-doc .review-directory table {
    display: block;
  }

  .review-directory thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  .review-directory tbody {
    display: block;
  }

  .review-directory tbody tr {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 4px 12px;
    align-items: baseline;
    padding: 12px 14px;
  }

  .review-directory tbody tr + tr {
    border-top: 1px solid var(--sellvpn-c-line);
  }

  .sellvpn-reviews-page .vp-doc-container .vp-doc .review-directory table td {
    width: auto;
    min-width: 0;
    padding: 0;
    border: 0;
  }

  .review-directory td:nth-child(2) {
    grid-column: 1 / -1;
    grid-row: 2;
    font-size: .875rem;
    color: var(--sellvpn-c-muted);
  }

  .review-directory td:last-child {
    grid-column: 2;
    grid-row: 1;
    font-size: .8rem;
  }

  .review-directory td a {
    display: inline-block;
    padding-block: 4px;
  }
}
</style>
