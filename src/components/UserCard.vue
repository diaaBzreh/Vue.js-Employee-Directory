<script setup>
defineProps({
  name: String,
  jobtitle: String, 
  email: String,
  profilePicture: String,
  isAdmin: Boolean
});
</script>

<template>
  <div
    class="bg-white shadow-md rounded-lg p-6 flex flex-col items-center text-center gap-4 max-w-xs w-full
           transition-transform duration-300 hover:shadow-lg hover:-translate-y-1"
  >
    <img
      :src="profilePicture"
      alt="Profile Picture"
      class="w-20 h-20 rounded-full object-cover border-2 border-blue-500"
    />
    <div>
      <h2 class="text-lg font-bold text-gray-800">{{ name }}</h2>
      <p class="text-sm text-green-600">{{ jobtitle }}</p>
      <p class="text-sm text-gray-500">{{ email }}</p>
      <span
        v-if="isAdmin"
        class="inline-block mt-2 bg-red-500 text-white text-xs px-2 py-1 rounded"
      >
        Admin
      </span>
    </div>

    <div class="flex gap-4 mt-3">
      <button
        @click="$emit('edit')"
        class="text-yellow-500 hover:text-yellow-600 font-bold text-sm"
      >
        ✏️ Edit
      </button>
      <button
        @click="$emit('delete')"
        class="text-red-500 hover:text-red-700 font-bold text-sm"
      >
        ❌ Delete
      </button>
    </div>
  </div>
</template>

<style scoped>

</style>
