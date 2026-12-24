<script setup>
import { usePageData } from "@vuepress/client";
import ThemeSidebar from "vuepress-theme-hope/sidebar/components/Sidebar.js";
import ArticleNav from "./ArticleNav.vue";

const page = usePageData();
</script>

<template>
  <ThemeSidebar v-if="page.path.startsWith('/article/')">
    <ArticleNav />
  </ThemeSidebar>
  <ThemeSidebar v-else>
    <template v-for="(_, name) in $slots" #[name]><slot :name="name" /></template>
  </ThemeSidebar>
</template>
