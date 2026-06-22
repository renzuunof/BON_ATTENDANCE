<template>
  <router-view />
</template>

<script setup>
import { ref, onMounted } from "vue";
import { supabase } from "../utils/supabase";

const chapters = ref([]);

async function getChapters() {
  const { data, error } = await supabase.from("chapters").select("id, name");

  if (error) {
    console.error(error.message);
    return;
  }

  chapters.value = data || [];
}

onMounted(() => {
  getChapters();
});
</script>
